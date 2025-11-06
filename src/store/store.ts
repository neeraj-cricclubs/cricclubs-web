import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { useSelector } from "react-redux";
import { createLogger } from "redux-logger";
import { shouldUseReduxForScoring } from "../utils/constants";
import selectiveForceUpdateReducer from "../utils/perf-improvement/forceUpdate/selectiveForceUpdateSlice";
import { default as actionsReducer } from "./slices/actionsSlice";
import addRemovePlayersSlice from "./slices/addRemovePlayersSlice";
import analyticsSliceReducer from "./slices/analyticsSlice";
import assessmentReducer from "./slices/assessmentsSlice";
import bluetoothReducer from "./slices/bluetoothSlice";
import blutoothErrorReducer from "./slices/blutoothErrorSlice";
import chatReducer from "./slices/chatSlice";
import commentReducer from "./slices/commentSlice";
import continueScoringReducer from "./slices/continueScoringSlice";
import createMatchReducer from "./slices/createMatchSlice";
import deeplinkingReducer from "./slices/deeplinkingSlice";
import errorReducer from "./slices/errorSlice";
import filterReducer from "./slices/filterSlice";
import fixtureCardAnimationReducer from "./slices/fixtureCardAnimationSlice";
import homeReducer from "./slices/homeSlice";
import leagueControlPanelReducer from "./slices/leagueControlPanelSlice";
import leagueSeriesSliceReducer from "./slices/leagueSeriesSlice";
import leaguesReducer from "./slices/leaguesSlice";
import leagueTeamReducer from "./slices/leagueTeamSlice";
import liveScroingSelectedTabReducer from "./slices/liveScoringSelectedTabSlice";
import liveScoringReducer from "./slices/liveScoringSlice";
import streamingReducer from "./slices/liveStreamingSlice";
import loaderReducer from "./slices/loaderSlice";
import localStorageReducer from "./slices/localStorageSlice";
import loginReducer from "./slices/LoginSlice";
import manageFixtureReducer from "./slices/manageFixtureSlice";
import multiSportSupportReducer from "./slices/multiSportSupportSlice";
import MyMatchesReducerReducer from "./slices/myMatchesSlice";
import mySchedulesReducer from "./slices/mySchedulesSlice";
import myTeamsReducer from "./slices/myTeamsSlice";
import netInfoReducer from "./slices/netInfoSlice";
import noInternetReducer from "./slices/noInternetSlice";
import notificationReducer from "./slices/notificationSlice";
import parScoreReducer from "./slices/parScoreSlice";
import playerAnalyticsSliceReducer from "./slices/playerAnalyticsSlice";
import playerStatisticsSliceReducer from "./slices/playerStatisticsSlice";
import scoreCardReducer from "./slices/scoreCardSlice";
import seachScreenReducer from "./slices/searchScreenSlice";
import streamBalanceReducer from "./slices/streamingBalanceSlice";
import userProfileReducer from "./slices/userProfileSlice";
import appReducer from "./slices/AppSlice";

const reduxLogger = createLogger({
  level: {
    prevState: () => false,
    action: (obj) => console.log(obj),
    nextState: () => false,
    error: () => true,
  },
});
const reducer = combineReducers({
  app: appReducer,
  login: loginReducer,
  error: errorReducer,
  loader: loaderReducer,
  netInfo: netInfoReducer,
  comment: commentReducer,
  parScore: parScoreReducer,
  streaming: streamingReducer,
  createMatch: createMatchReducer,
  streamBalance: streamBalanceReducer,
  ...(shouldUseReduxForScoring() && {
    actions: actionsReducer,
    liveScoring: liveScoringReducer,
    continueScoring: continueScoringReducer,
  }),
  forceUpdate: selectiveForceUpdateReducer, // glRedux to force update a set of components
  addRemovePlayers: addRemovePlayersSlice,
  liveScoringSelectedTab: liveScroingSelectedTabReducer,
  noInternetSlice: noInternetReducer,
  myMatches: MyMatchesReducerReducer,
  scoreCardSlice: scoreCardReducer,
  fixtureCardAnimation: fixtureCardAnimationReducer,
  analytics: analyticsSliceReducer,
  league: leaguesReducer,
  mySchedules: mySchedulesReducer,
  leagueTeam: leagueTeamReducer,
  userProfile: userProfileReducer,
  leagueSeries: leagueSeriesSliceReducer,
  playerAnalyticsSlice: playerAnalyticsSliceReducer,
  playerStatisticsSlice: playerStatisticsSliceReducer,
  leagueControlPanel: leagueControlPanelReducer,
  chat: chatReducer,
  manageFixture: manageFixtureReducer,
  serachScreen: seachScreenReducer,
  home: homeReducer,
  myTeams: myTeamsReducer,
  notification: notificationReducer,
  multiSportSupport: multiSportSupportReducer,
  localStorage: localStorageReducer,
  assessment: assessmentReducer,
  blutoothError: blutoothErrorReducer,
  bluetooth: bluetoothReducer,
  filter: filterReducer,
  deeplink: deeplinkingReducer,
});

const rootReducer = (state: any, action: any) => {
  if (action.type === "RESET") {
    state = {};
  }
  return reducer(state, action);
};

const store = configureStore({
  reducer: rootReducer,

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }),
  // .concat(reduxLogger),
});

export default store;

export const dispatch = store.dispatch;

export type ReducerState = ReturnType<typeof reducer>;

export type AppDispatch = typeof store.dispatch;

export const getReduxData = (key: keyof ReducerState) => {
  return useSelector((state: ReducerState) => state[key]);
};

// glRedux utilities: inject dispatch, getState onto 'global'

global._glRedux.reduxStore = store;

console.log("store", "global._glRedux", {
  store: global._glRedux.reduxStore,
  dispatch: global._glRedux.reduxStore.dispatch,
  getState: global._glRedux.reduxStore.getState,
});
