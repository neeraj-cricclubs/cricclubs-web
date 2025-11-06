import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { IdValue } from "../interfaces/ScoringInterface";
import { getLiveMatchDetails } from "../store/selector";
import {
  setBallsPerOver,
  setCurrentOverMaxBalls,
} from "../store/slices/continueScoringSlice";
import { dispatch } from "../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { getNumbersData } from "../utils/commentUtils";
import { rememberActionsHandler } from "../utils/common";
import { ConditionalRender } from "./ConditionalRender";
import { SelectModalComponent } from "./SelectModalComponent";
import { glDispatch, useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

export const BallsPerOverComponent = forwardRef(({}, ref) => {
  const navigation = useNavigation();
  const matchData = useGlSelector(getLiveMatchDetails);
  const [openBallsPerOverModal, setOpenBallsPerOverModal] = useState(false);

  const ballsPerOverComponentCloseHandler = useCallback(() => {
    setOpenBallsPerOverModal(false);
  }, []);

  const onChangeBallsPerOverConfirmHandler = useCallback(
    async (value: IdValue) => {
      addActionsBeforeBallSave(
        ACTION_LOGS.SAVE_BALLS_PER_OVER(Number(value?.value))
      );
      ballsPerOverComponentCloseHandler();
      rememberActionsHandler({
        key: "ballsPerOver",
        value: value?.value,
        matchId: matchData?.matchId,
      });
      glDispatch(setCurrentOverMaxBalls(Number(value?.value)));
      glDispatch(setBallsPerOver(Number(value?.value)));
      navigation.goBack();
    },
    []
  );

  useImperativeHandle(
    ref,
    () => {
      return {
        openModal: () => {
          setOpenBallsPerOverModal(true);
        },
      };
    },
    []
  );

  return (
    <ConditionalRender
      condition={openBallsPerOverModal}
      ifTrue={
        <SelectModalComponent
          data={getNumbersData(10)}
          showModal={openBallsPerOverModal}
          onClickCancel={() => {
            addActionsBeforeBallSave(ACTION_LOGS.CANCEL_BALLS_PER_OVER);
            ballsPerOverComponentCloseHandler();
          }}
          headerTitle={t("BALLS_PER_OVER")}
          onClickOk={onChangeBallsPerOverConfirmHandler}
          value={undefined}
          onClose={ballsPerOverComponentCloseHandler}
          showFooterDivider={true}
          contentStyle={{ width: "70%", maxHeight: "45%" }}
        />
      }
      ifFalse={<></>}
    />
  );
});
