import {
  NavigationProp,
  StackActions,
  useNavigation,
} from "@react-navigation/native";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { AppStackParamList } from "../routes/AppStack";
import { getSelectedFixtureDetails } from "../store/selector";
import { setIsEndMatchClicked } from "../store/slices/actionsSlice";
import { setSelectedLeague } from "../store/slices/leaguesSlice";
import { setSelectedMatch } from "../store/slices/myMatchesSlice";
import { dispatch } from "../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { SCORE_CARD_SCREEN, SCORING_SCREEN_V1 } from "../utils/strings";
import { ConditionalRender } from "./ConditionalRender";
import { SelectModalComponent } from "./SelectModalComponent";
import { glDispatch, useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

const data = [
  { id: "publish", value: "Publish Scores" },
  { id: "update", value: "Update Match Summary" },
];

export const EndMatchActionComponent = forwardRef(({}, ref) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
  const [openEndMatchModal, setOpenEndMatchModal] = useState(false);

  const endMatchModalCloseHandler = useCallback(() => {
    setOpenEndMatchModal(false);
  }, []);

  useImperativeHandle(
    ref,
    () => {
      return {
        openModal: () => {
          setOpenEndMatchModal(true);
        },
      };
    },
    []
  );

  const onEndMatchHandler = useCallback((value) => {
    if (value === "publish") {
      addActionsBeforeBallSave(ACTION_LOGS.SAVE_END_MATCH_REGULAR);
      navigation.navigate(SCORING_SCREEN_V1);
      glDispatch(setIsEndMatchClicked(true));
    } else {
      addActionsBeforeBallSave(ACTION_LOGS.SAVE_END_MATCH_SUMMARY);
      setOpenEndMatchModal(false);
      dispatch(
        setSelectedLeague({ clubId: selectedFixtureDetails?.clubId } as any)
      );
      navigation.navigate("UpdateMatchSummaryScreen", {
        matchId: selectedFixtureDetails?.matchId,
        fixtureId: selectedFixtureDetails?.fixtureId,
        type: "scoring",
        onSuccess: (isComplete) => {
          dispatch(setSelectedMatch({ ...selectedFixtureDetails, isComplete }));
          navigation.dispatch(StackActions.pop(2));
          navigation.replace(SCORE_CARD_SCREEN);
        },
      });
    }
  }, []);

  return (
    <ConditionalRender
      condition={openEndMatchModal}
      ifTrue={
        <SelectModalComponent
          data={data}
          showModal={openEndMatchModal}
          onClickCancel={endMatchModalCloseHandler}
          headerTitle={`End Match`}
          onClickOk={(data) => onEndMatchHandler(data?.id)}
          value={{ id: "update", value: "Update Match Summary" }}
          onClose={endMatchModalCloseHandler}
          contentStyle={{ width: "70%" }}
        />
      }
      ifFalse={<></>}
    />
  );
});
