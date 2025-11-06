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
import { getBallsPerOver, getLiveMatchDetails } from "../store/selector";
import { setMaxBallsPerOver } from "../store/slices/continueScoringSlice";
import { dispatch } from "../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { getNumbersStartWith } from "../utils/commentUtils";
import { rememberActionsHandler } from "../utils/common";
import { ConditionalRender } from "./ConditionalRender";
import { SelectModalComponent } from "./SelectModalComponent";
import { glDispatch, useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

export const MaxBallsPerOverComponent = forwardRef(({}, ref) => {
  const navigation = useNavigation();
  const matchData = useGlSelector(getLiveMatchDetails);
  const [openMaxBallsPerOverModal, setOpenMaxBallsPerOverModal] =
    useState(false);
  const ballsPerOver = useGlSelector(getBallsPerOver);

  const maxballsPerOverComponentCloseHandler = useCallback(() => {
    setOpenMaxBallsPerOverModal(false);
  }, []);

  const onChangeMaxBallsPerOverConfirmHandler = useCallback(
    async (value: IdValue) => {
      addActionsBeforeBallSave(
        ACTION_LOGS.SAVE_MAX_BALLS_PER_OVER(Number(value?.value))
      );
      rememberActionsHandler({
        key: "maxBallsPerOver",
        value: value?.value,
        matchId: matchData?.matchId,
      });
      glDispatch(setMaxBallsPerOver(value?.value));
      navigation.goBack();
    },
    []
  );

  useImperativeHandle(
    ref,
    () => {
      return {
        openModal: () => {
          setOpenMaxBallsPerOverModal(true);
        },
      };
    },
    []
  );

  return (
    <ConditionalRender
      condition={openMaxBallsPerOverModal}
      ifTrue={
        <SelectModalComponent
          data={getNumbersStartWith({ startWith: ballsPerOver, length: 20 })}
          showModal={openMaxBallsPerOverModal}
          onClickCancel={() => {
            addActionsBeforeBallSave(ACTION_LOGS.CANCEL_MAX_BALLS_PER_OVER);
            maxballsPerOverComponentCloseHandler();
          }}
          headerTitle={t("MAXIMUM_BALLS_PER_OVER")}
          onClickOk={onChangeMaxBallsPerOverConfirmHandler}
          value={undefined}
          onClose={maxballsPerOverComponentCloseHandler}
          showFooterDivider={true}
          contentStyle={{ width: "70%", maxHeight: "45%" }}
        />
      }
      ifFalse={<></>}
    />
  );
});
