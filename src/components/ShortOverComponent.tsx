import { Text } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { CricketController } from "../controllers/CricketController";
import {
  getBowlerData,
  getNonStrikerData,
  getStrikerData,
} from "../store/selector";
import { ReducerState } from "../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { ConditionalRender } from "./ConditionalRender";
import ModalComponent from "./ModalComponent";
import { useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";
import { triggerForceUpdateForCreateBall } from "../utils/perf-improvement/forceUpdate/triggerForceUpdate";

interface ShortOverComponentProps {
  setIsLoaded: (data: boolean) => void;
}

export const ShortOverComponent = forwardRef(
  ({ setIsLoaded }: ShortOverComponentProps, ref) => {
    const navigation = useNavigation();
    const cricketController = new CricketController();
    const batsman = useGlSelector(getStrikerData);
    const runner = useGlSelector(getNonStrikerData);
    const bowler = useGlSelector(getBowlerData);
    const [openShortOverCautionModal, setOpenShortOverCautionModal] =
      useState(false);

    const currentOver = useGlSelector(
      (state: ReducerState) => state.continueScoring.currentRunningOver
    );

    const shortOverModalCloseHandler = useCallback(() => {
      setOpenShortOverCautionModal(false);
    }, []);

    const onClickEndOverConfirmHandler = useCallback(async () => {
      setOpenShortOverCautionModal(false);
      addActionsBeforeBallSave(ACTION_LOGS.SAVE_SHORT_OVER);

      const currentOverWithOutBowlerRunupBalls = currentOver?.filter(
        (ball) =>
          !["Bowler Run-up Start", "Bowler Run-up Stop"]?.includes(
            ball?.ballType
          )
      );

      // If the current over is not complete and has less than 6 balls, we can end it
      // This is to handle the case where the bowler run-up balls are not counted in the over

      if (
        !(currentOverWithOutBowlerRunupBalls?.length >= 6) &&
        !!batsman?.id &&
        !!runner?.id &&
        !!bowler?.id
      ) {
        setIsLoaded(true);

        await cricketController.endOver();

        setIsLoaded(false);
      }
      navigation.goBack();
      triggerForceUpdateForCreateBall();
    }, []);

    useImperativeHandle(
      ref,
      () => {
        return {
          openModal: () => {
            setOpenShortOverCautionModal(true);
          },
        };
      },
      []
    );

    return (
      <ConditionalRender
        condition={openShortOverCautionModal}
        ifTrue={
          <ModalComponent
            showModal={openShortOverCautionModal}
            onClickCancel={() => {
              addActionsBeforeBallSave(ACTION_LOGS.CANCEL_SHORT_OVER);

              shortOverModalCloseHandler();
            }}
            onClose={shortOverModalCloseHandler}
            contentStyle={{ width: "70%" }}
            leftButtonTitle="No"
            rightButtonTitle="Yes"
            onClickOk={onClickEndOverConfirmHandler}
            headerTitle="End Over"
          >
            <Text variant="textSmallGray">{`Caution! The current over is not complete yet. The over would still be counted in the Bowler’s and team account. Please click yes to end this over and continue scoring the next over.`}</Text>
          </ModalComponent>
        }
        ifFalse={<></>}
      />
    );
  }
);
