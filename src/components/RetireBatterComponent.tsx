import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import _ from "lodash";
import React, { forwardRef, useImperativeHandle, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CricketController } from "../controllers/CricketController";
import { IdValue } from "../interfaces/ScoringInterface";
import {
  getCurrentInningBalls,
  getCurrentInningNumber,
  getCurrentMatchBalls,
  getNonStrikerData,
  getStrikerData,
} from "../store/selector";
import {
  setBallsData,
  setNonStriker,
  setStriker,
} from "../store/slices/continueScoringSlice";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { ConditionalRender } from "./ConditionalRender";
import { SelectModalComponent } from "./SelectModalComponent";
import {
  useGlDispatch,
  useGlSelector,
} from "../utils/perf-improvement/gl-redux/gl-redux";
import { triggerForceUpdateForCreateBall } from "../utils/perf-improvement/forceUpdate/triggerForceUpdate";

interface RetireBatterComponentProps {
  setIsLoaded: (data: boolean) => void;
}

export const RetireBatterComponent = forwardRef(
  ({ setIsLoaded }: RetireBatterComponentProps, ref) => {
    const cricketController = new CricketController();
    const glDispatch = useGlDispatch();

    const navigation = useNavigation();

    const strikerDetails = useGlSelector(getStrikerData);
    const nonStrikerDetails = useGlSelector(getNonStrikerData);
    const currentInningBalls = useGlSelector(getCurrentInningBalls);
    const currentInningNumber = useGlSelector(getCurrentInningNumber);
    const ballsData = useGlSelector(getCurrentMatchBalls);

    const [isRetireBatterModalOpen, setIsRetireBatterModalOpen] =
      useState(false);
    const [retireBatter, setRetireBatter] = useState<IdValue>();

    useImperativeHandle(
      ref,
      () => {
        return {
          openModal: () => {
            setIsRetireBatterModalOpen(true);
          },
        };
      },
      []
    );

    return (
      <ConditionalRender
        condition={isRetireBatterModalOpen}
        ifTrue={
          <SelectModalComponent
            data={[
              {
                id: String(strikerDetails?.id) ?? "",
                value: strikerDetails?.name ?? "",
              },
              {
                id: String(nonStrikerDetails?.id) ?? "",
                value: nonStrikerDetails?.name ?? "",
              },
            ]}
            showModal={isRetireBatterModalOpen}
            onClose={() => setIsRetireBatterModalOpen(false)}
            onClickCancel={() => {
              addActionsBeforeBallSave(ACTION_LOGS.CANCEL_RETIRE_BATTER);
              setIsRetireBatterModalOpen(false);
            }}
            onClickOk={async (data) => {
              setIsLoaded(true);

              setRetireBatter(data);

              if (currentInningBalls?.length > 0 && !_.isEmpty(data)) {
                const lastBallObject = {
                  ...currentInningBalls[currentInningBalls?.length - 1],
                };

                lastBallObject.isSaved = false;
                lastBallObject.outMethod = "rt";
                lastBallObject.outPerson = Number(data?.id) ?? 0;
                lastBallObject.actionsBeforeBall = [
                  ACTION_LOGS.SAVE_RETIRE_BATTER(String(data?.id) ?? ""),
                ];

                const currentInningBallsAfterDeletingLastBall =
                  currentInningBalls.slice(0, -1);

                currentInningBallsAfterDeletingLastBall.push(lastBallObject);

                /** Store each ball in respective innings */

                if (currentInningNumber === 1) {
                  glDispatch(
                    setBallsData({
                      ...ballsData,
                      inning1Balls: currentInningBallsAfterDeletingLastBall,
                    })
                  );
                } else if (currentInningNumber === 2) {
                  glDispatch(
                    setBallsData({
                      ...ballsData,
                      inning2Balls: currentInningBallsAfterDeletingLastBall,
                    })
                  );
                } else if (currentInningNumber === 3) {
                  glDispatch(
                    setBallsData({
                      ...ballsData,

                      inning3Balls: currentInningBallsAfterDeletingLastBall,
                    })
                  );
                } else if (currentInningNumber === 4) {
                  glDispatch(
                    setBallsData({
                      ...ballsData,
                      inning4Balls: currentInningBallsAfterDeletingLastBall,
                    })
                  );
                }

                await cricketController.saveBallsInSever([lastBallObject]);

                if (strikerDetails?.id === Number(data?.id)) {
                  glDispatch(
                    setStriker({
                      id: null,
                      name: "",
                      balls: 0,
                      runs: 0,
                      "4s": 0,
                      "6s": 0,
                      sr: 0.0,
                    })
                  );
                } else if (nonStrikerDetails?.id === Number(data?.id)) {
                  glDispatch(
                    setNonStriker({
                      id: null,
                      name: "",
                      balls: 0,
                      runs: 0,
                      "4s": 0,
                      "6s": 0,
                      sr: 0.0,
                    })
                  );
                }
              }

              navigation.goBack();

              triggerForceUpdateForCreateBall();

              setIsLoaded(false);
            }}
            headerTitle={t("RETIRE_BATTER")}
            value={retireBatter}
            contentStyle={{ width: "66%" }}
          />
        }
        ifFalse={<></>}
      />
    );
  }
);
