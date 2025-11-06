import { Pressable, Text } from "@gluestack-ui/themed";
import React from "react";
import Undo from "../../../assets/svgs/undo.svg";
import { CricketController } from "../../controllers/CricketController";
import {
  getActionsData,
  getBallsPerOver,
  getCurrentInningBalls,
  getCurrentInningNumber,
  getIsSuperOverClicked,
  getIsUndoClicked,
  getLiveMatchDetails,
} from "../../store/selector";
import { setShowBowlerRunup } from "../../store/slices/actionsSlice";
import {
  setCurrentOverMaxBalls,
  setIsUndoClicked,
} from "../../store/slices/continueScoringSlice";
import { ReducerState } from "../../store/store";
import { glDispatch, useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { useSelectiveForceUpdate } from "../../utils/perf-improvement/useSelectiveForceUpdate";
import { rcc } from "../../utils/perf-improvement/useRenderCounter";

export const UndoButton = () => {
  useSelectiveForceUpdate(rcc.scoring.undoButton)
  const cricketController = new CricketController();
  const isUndoClicked = useGlSelector(getIsUndoClicked);

  const isLoading = useGlSelector(
    (state: ReducerState) => state.continueScoring.meta.isLoading
  );
  const currentInningBalls = useGlSelector(getCurrentInningBalls);
  const currentInningNumber = useGlSelector(getCurrentInningNumber);
  const isSuperOverClicked = useGlSelector(getIsSuperOverClicked);
  const currentOverMaxBalls = useGlSelector(
    (state: ReducerState) => state.continueScoring.currentOverMaxBalls
  );
  const ballsPerOver = useGlSelector(getBallsPerOver);
  const matchData = useGlSelector(getLiveMatchDetails);
  const actionsData = useGlSelector(getActionsData);

  const onClickUndoHandler = async () => {
    actionsData?.enableCaptureBallRunup && glDispatch(setShowBowlerRunup(true));

    const ballToDelete = currentInningBalls?.[currentInningBalls?.length - 1];

    if (
      currentInningNumber === 1 &&
      !isSuperOverClicked &&
      // currentInningBalls?.length <= 3 &&
      ballToDelete.ballType == 'Auto Comment Ball' && ballToDelete.bowler != 0 && ballToDelete.batsman == 0 && ballToDelete.runner == 0 &&
      matchData?.seriesType !== "PairCricket"
    ) {
    } else {
      glDispatch(setIsUndoClicked(true));
      if (currentOverMaxBalls > ballsPerOver) {
        glDispatch(setCurrentOverMaxBalls(currentOverMaxBalls - 1));
      }
      await cricketController.deleteBall();
      glDispatch(setIsUndoClicked(false));
    }
  };

  return (
    <Pressable
      disabled={isUndoClicked || isLoading || currentInningBalls?.length === 0}
      opacity={
        isUndoClicked || isLoading || currentInningBalls?.length === 0 ? 0.5 : 1
      }
      onPress={onClickUndoHandler}
      flex={1}
      justifyContent="center"
      alignItems="center"
      h={"100%"}
      w={"100%"}
    >
      <Undo />
      <Text variant="cardText1">Undo</Text>
    </Pressable>
  );
};
