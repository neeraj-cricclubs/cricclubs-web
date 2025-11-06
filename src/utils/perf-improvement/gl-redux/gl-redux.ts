import { forEach, get, mapValues, set, values } from "lodash";
import { glRLog, shouldUseReduxForScoring } from "../../constants";
import { getStoredValueForKey } from "../../LocalStorage";
import { AUTH } from "../../strings";
// import store, { dispatch } from "../../../store/store";
import { createAsyncThunk, createSlice, unwrapResult } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
// import store, { AppDispatch, dispatch } from "../store/store";

global.reduxState = {};
global.reduxState.actions = {};
global.reduxState.continueScoring = {};
global.reduxState.liveScoring = {};
global.reduxState.allReducerActions = {};

const getAllGlReducerActions = () => {
  return global.reduxState.allReducerActions;
};

export const getGlReduxState = () => {
  return !shouldUseReduxForScoring()
    ? global.reduxState
    : global._glRedux.reduxStore.getState();
};

const mergeGlReducerActions = (reducerActionsDict, sliceName) => {
  /*
    Each reducer action can be implemented by multiple reducers, so store them all unique by slice
    Example:
    {
    "getLiveMatchInfo.fulfilled": {
      "continueScoringSlice": () => void,
      "liveScoringSlice": () => void
    }
  } */
  forEach(reducerActionsDict, (reducerActionFn, actionType) => {
    set(
      getGlReduxState(),
      `allReducerActions.${actionType}.${sliceName}`,
      reducerActionFn
    );
  });
};

/**
 * Each reducer action can be implemented by multiple reducers, so
 * get all the actions stored as values of slices.
 */
const getGlReducerActions = (actionType) => {
  return values(get(getAllGlReducerActions(), actionType));
};

const int_createGlSlice = ({
  name,
  initialState,
  reducers: inputReducerActions,
  extraReducers: extraReducersFn, //TODO Handle this (builder -> addCase)
}) => {
  getGlReduxState()[name] = initialState;

  glRLog("createGlSlice", name, {
    initialStateAfterSetting: JSON.stringify(getGlReduxState()[name]),
  });
  // Add 'reducers'
  const reducerActions = inputReducerActions;

  const getState = () => getGlReduxState()[name];

  const actionCreator = (reducerActionFn, actionKey) => {
    return (payload) => {
      // Prepare action with type & payload and execute dispatch.
      reducerActionFn(getState(), { type: actionKey, payload });
    };
  };

  // Begin: Add extra reducers actions
  const builder = {
    addCase: (reduxAction, reducerActionFn) => {
      reducerActions[reduxAction.type] = reducerActionFn;

      return builder;
    },
  };

  // Inject builder to augment reducerActions with extra reducer actions
  extraReducersFn?.(builder);
  // End: Add extra reducers actions

  //   const individualActionReducer = ()
  const actions = mapValues(reducerActions, (reducerActionFn, actionKey) => {
    return actionCreator(reducerActionFn, actionKey);
  });

  // Merge the reducer action creators in to another global for thunk processing (i.e. .pending, .fulfilled & .rejected actions)
  mergeGlReducerActions(actions, name);

  return {
    actions,
    reducer: {},
  };
};

const int_createGlAsyncThunk = (thunkType, thunkFunc) => {
  let thunkRequestPayload = {};
  let UIUpdater = () => {}; // Keep dummy UI updater as the forceUpdate default
  let sendFullResponseInFulfilledAction = false;

  const thunkAPI = {
    getState: () => {
      // Only `.login` is used for getState, so we should have redux store exposed.

      // const totalState = store.getState();
      return getGlReduxState();
    },
  };

  const thunkContents = {
    typePrefix: thunkType,
    executor: async () => {
      // Execute all the "pending" actions registered. Multiple actions possible as we're aggregating across reducers
      const pendingLifecycleActions = getGlReducerActions(
        thunkType + ".pending"
      );
      forEach(pendingLifecycleActions, (pendingLifecycleAction) => {
        pendingLifecycleAction?.(thunkRequestPayload);
      });

      glRLog(
        "createGlAsyncThunk Dispatched ",
        `${thunkType}.pending actions: `,
        {
          thunkType,
          actionCount: pendingLifecycleActions?.length || 0,
          pendingLifecycleActions,
          thunkRequestPayload,
          thunkFunc,
        }
      );

      // Optionally update UI
      // UIUpdater?.();

      try {
        // Execute the main thunk async code and dispatch the result as payload
        glRLog("createGlAsyncThunk", thunkType, "Thunk execution started ");
        const asyncRequestResponse = await thunkFunc(
          // { data: thunkRequestPayload }, // Inject payload into "data" key
          thunkRequestPayload, // Inject payload into "data" key
          thunkAPI
        );
        glRLog("createGlAsyncThunk", thunkType, "Thunk execution ended ");

        // setTimeout(() => {
        const fulfilledLifecycleActions = getGlReducerActions(
          thunkType + ".fulfilled"
        );

        const fulfilledActionData = sendFullResponseInFulfilledAction
          ? asyncRequestResponse
          : { data: asyncRequestResponse?.data };
        // Execute all the "fulfilled" actions registered. Multiple actions possible as we're aggregating across reducers
        forEach(fulfilledLifecycleActions, (fulfilledLifecycleAction) => {
          // Pass-on the response.data onto the thunk
          fulfilledLifecycleAction?.(fulfilledActionData);
        });

        glRLog(
          "createGlAsyncThunk Dispatched",
          `${thunkType}.fulfilled action: `,
          {
            actionCount: fulfilledLifecycleActions?.length || 0,
            fulfilledLifecycleActions,
            asyncRequestResponse,
          }
        );
        // }, 100);

        // Optionally update UI
        // UIUpdater?.();

        glRLog("createGlAsyncThunk", thunkType, "returning response");
        return asyncRequestResponse;
      } catch (err) {
        console.error("createGlAsyncThunk", thunkType, "Thrown error: ", {
          err,
          message: err?.message,
        });
        const rejectedLifecycleActions = getGlReducerActions(
          thunkType + ".rejected"
        );
        // Execute all the "pending" actions registered. Multiple actions possible as we're aggregating across reducers
        forEach(rejectedLifecycleActions, (rejectedLifecycleAction) => {
          rejectedLifecycleAction?.({ error: err });
        });

        glRLog(
          "createGlAsyncThunk Dispatched",
          `${thunkType}.rejected action: `,
          {
            actionCount: rejectedLifecycleActions?.length || 0,
            rejectedLifecycleActions,
            err,
          }
        );
        // Optionally update UI
        // UIUpdater?.();

        // TODO glRedux remove it after testing
        throw err;
      }
    },
  };

  const returnFn = (
    payload,
    {
      updateUI,
      sendFullResponseInFulfilledAction: inputSendFullResponse = false,
    } = {}
  ) => {
    thunkRequestPayload = payload;
    UIUpdater = updateUI;
    sendFullResponseInFulfilledAction = inputSendFullResponse;

    return thunkContents;
  };

  returnFn.pending = { type: thunkType + ".pending" };
  returnFn.fulfilled = { type: thunkType + ".fulfilled" };
  returnFn.rejected = { type: thunkType + ".rejected" };

  return returnFn;
};

/**
 * We don't need to do anything extra here. glRedux by-default returns the thunk output.
 * @param actionExecutorOutcome
 * @returns
 */
const int_glUnwrapResult = (actionExecutorOutcome) => {
  return actionExecutorOutcome;
};

const int_glDispatch = (action) => {
  const dispatchThunk = (thunkAction) => {
    // Run the executor
    return thunkAction.executor();
  };

  if (action?.typePrefix) {
    return dispatchThunk(action);
  } else {
    // Do nothing since the action executor finished by now as part of short-circuiting.
  }
};

const int_useGlDispatch = () => {
  return glDispatch;
};

const int_useGlSelector = (selectorFn) => {
  // glRLog('useGlSelector', { glReduxState: getGlReduxState() });
  return selectorFn?.(getGlReduxState());
};

export const createGlSlice = !shouldUseReduxForScoring()
  ? int_createGlSlice
  : createSlice;
export const createGlAsyncThunk = !shouldUseReduxForScoring()
  ? int_createGlAsyncThunk
  : createAsyncThunk;
export const glUnwrapResult = !shouldUseReduxForScoring()
  ? int_glUnwrapResult
  : unwrapResult;
export const glDispatch = (args) => {
  const glDispatchOut = !shouldUseReduxForScoring()
    ? int_glDispatch
    : global._glRedux.reduxStore.dispatch;
  return glDispatchOut(args);
}; // By now, store.js should've updated dispatch & getState in the global namespace.
export const useGlDispatch = !shouldUseReduxForScoring()
  ? int_useGlDispatch
  : useDispatch;
export const useGlSelector = !shouldUseReduxForScoring()
  ? int_useGlSelector
  : useSelector;

// ************** Integration ************** //
export const setGlReduxUser = async () => {
  const localUser = await getStoredValueForKey(AUTH);
  set(getGlReduxState(), "login.user", localUser);

  glRLog("setGlReduxUser", { latestState: getGlReduxState() });
};

export const glReduxMeta = {
  selector: () => useGlSelector,
  dispatch: () => glDispatch,
  unwrapResult: () => glUnwrapResult,
};

setGlReduxUser();
