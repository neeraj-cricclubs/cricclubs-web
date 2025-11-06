import { Text, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import React, { forwardRef, useImperativeHandle, useState } from "react";
import { useSelector } from "react-redux";
import { updateRevisedDlDetailsThunk } from "../api/thunks/actionsThunk";
import { getLiveMatchInfoThunk } from "../api/thunks/continueScoringThunk";
import { CricketController } from "../controllers/CricketController";
import {
  getCurrentInningBalls,
  getSelectedFixtureDetails,
} from "../store/selector";
import { setError, setIsErrorModalOpen } from "../store/slices/errorSlice";
import { dispatch } from "../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { FloatingInput } from "./FloatingInput";
import ModalComponent from "./ModalComponent";
import { glDispatch, useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";
import { shouldUseReduxForScoring } from "../utils/constants";

interface ChangeTargetRunsProps {
  setIsLoaded: (data: boolean) => void;
}

export const ChangeTargetRuns = forwardRef(
  ({ setIsLoaded }: ChangeTargetRunsProps, ref) => {
    const cricketController = new CricketController();

    const navigation = useNavigation();

    const [isChangeTargetRunsModalOpen, setIsChangeTargetRunsModalOpen] =
      useState(false);
    const [showError, setShowError] = useState(false);
    const [targetRuns, setTargetRuns] = useState<string | null>(null);
    const [targetOvers, setTargetOvers] = useState<string | null>(null);

    const selectedMatch = useGlSelector(getSelectedFixtureDetails);
    const inningBalls = useGlSelector(getCurrentInningBalls);

    useImperativeHandle(
      ref,
      () => {
        return {
          openModal: () => {
            setIsChangeTargetRunsModalOpen(true);
          },
        };
      },
      []
    );

    return (
      <ModalComponent
        showModal={isChangeTargetRunsModalOpen}
        onClose={() => {
          setTargetOvers(null);
          setTargetRuns(null);
          setShowError(false);
          setIsChangeTargetRunsModalOpen(false);
        }}
        onClickCancel={() => {
          addActionsBeforeBallSave(ACTION_LOGS.CANCEL_TARGET_RUNS);
          setIsChangeTargetRunsModalOpen(false);
          setTargetOvers(null);
          setTargetRuns(null);
          setShowError(false);
        }}
        onClickOk={async () => {
          if (!targetOvers || !targetRuns) setShowError(true);
          else if (targetRuns && targetOvers) {
            addActionsBeforeBallSave(
              ACTION_LOGS.SAVE_TARGET_RUNS(
                Number(targetRuns ?? 0),
                Number(targetOvers ?? 0)
              )
            );
            setIsLoaded(true);

            setIsChangeTargetRunsModalOpen(false);
            setTargetOvers(null);
            setTargetRuns(null);
            setShowError(false);

            const res = await glDispatch(
              updateRevisedDlDetailsThunk({
                clubId: selectedMatch?.clubId,
                matchId: selectedMatch?.matchId,
                revisedOvers: Number(targetOvers),
                revisedTarget: Number(targetRuns),
              })
            );

            const responseState = shouldUseReduxForScoring() ? res?.payload?.responseState: res?.responseState;
            const payload = shouldUseReduxForScoring() ? res?.responseState: res;
            if (responseState) {
              await glDispatch(
                getLiveMatchInfoThunk({
                  clubId: selectedMatch?.clubId,
                  matchId: selectedMatch?.matchId,
                })
              );

              if (inningBalls?.length > 0) {
                const lastBallObject = {
                  ...inningBalls[inningBalls?.length - 1],
                };

                lastBallObject.comment = `"<b>Interruption occurred - ${targetOvers} overs reduced and revised target is ${targetRuns}</b>"`;
                lastBallObject.isSaved = false;

                // const currentInningBallsAfterDeletingLastBall =
                //   inningBalls.slice(0, -1);

                // currentInningBallsAfterDeletingLastBall.push(lastBallObject);

                // dispatch(
                //   setCurrentInningsBalls(
                //     currentInningBallsAfterDeletingLastBall,
                //   ),
                // );

                await cricketController.saveBallsInSever([lastBallObject]);
              }
            } else {
              dispatch(setError(payload?.errorMessage));
              dispatch(setIsErrorModalOpen(true));
            }

            navigation.goBack();

            setIsLoaded(false);
          }
        }}
        contentStyle={{ width: "66%" }}
        headerTitle="Change Target"
      >
        <VStack gap={10}>
          <FloatingInput
            label={"Overs"}
            required={true}
            value={targetOvers}
            showEditIcon={false}
            keyboardType="numeric"
            onChange={(value) => {
              if (value?.[value?.length - 1] !== "-") setTargetOvers(value);
            }}
          />

          <FloatingInput
            label={"Runs"}
            required={true}
            value={targetRuns}
            showEditIcon={false}
            keyboardType="numeric"
            onChange={(value) => {
              if (value?.[value?.length - 1] !== "-") setTargetRuns(value);
            }}
          />

          {showError && (
            <Text color="red" variant="mediumText10Black">
              Please enter Target Overs and Target Runs
            </Text>
          )}
        </VStack>
      </ModalComponent>
    );
  }
);
