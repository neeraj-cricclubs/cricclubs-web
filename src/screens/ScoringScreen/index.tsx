import { View } from "@gluestack-ui/themed";
import _ from "lodash";
import React, { useEffect, useState } from "react";
import { Platform } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import {
  continueScoringInitialValues,
  getBallsThunk,
  getLiveMatchInfoThunk,
} from "../../api/thunks/continueScoringThunk";
import { saveLiveMatchInfoThunk } from "../../api/thunks/TossThunk";
import { BattingStats } from "../../components/BattingStats";
import { BluetoothDevicesComponent } from "../../components/BluetoothDevicesComponent";
import { BluetoothErrorModal } from "../../components/BlutoothErrorModal";
import { BowlingStats } from "../../components/BowlingStats";
import { ConditionalRender } from "../../components/ConditionalRender";
import { LastBallDescription } from "../../components/LastBallDescription";
import LoaderComponent from "../../components/LoaderComponent";
import { ScoringCard } from "../../components/ScoringCard";
import { ScoringPanel } from "../../components/ScoringPanel";
import { UnSavedBallsModalComponent } from "../../components/UnSavedBallsModalComponent";
import { CricketController } from "../../controllers/CricketController";
import { ScoreCardController } from "../../controllers/ScoreCardController";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { BallObject } from "../../interfaces/ScoringInterface";
import {
  getChangeTossState,
  getDeleteBallIds,
  getLiveMatchDetails,
  getNetInfoSlice,
  getSelectedFixtureDetails,
} from "../../store/selector";
import {
  clearDataContinueScoringData,
  setClearData,
  setMaxBallsAndBallsPerOver,
} from "../../store/slices/continueScoringSlice";
import { setSelectedMatch } from "../../store/slices/myMatchesSlice";
import { AppDispatch, ReducerState } from "../../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";
import { customEvent } from "../../utils/analytics/analytics";
import { liveScoringSuccessful } from "../../utils/analytics/analyticsEvents";
import { connectAndSendToHC05 } from "../../utils/common";
import { VERSION_NO } from "../../utils/constants";
import { getBallsPerOverSeriesType } from "../../utils/cricketUtils";
import { getStoredValueForKey } from "../../utils/LocalStorage";
import {
  glUnwrapResult,
  useGlDispatch,
  useGlSelector,
} from "../../utils/perf-improvement/gl-redux/gl-redux";
import { rcc } from "../../utils/perf-improvement/useRenderCounter";
import { useSelectiveForceUpdate } from "../../utils/perf-improvement/useSelectiveForceUpdate";
import { scale } from "../../utils/scale";
import { SCORE_CARD_SCREEN } from "../../utils/strings";
import { TossScreen } from "../TossScreen";

export const ScoringScreen = ({
  navigation,
}: StackParamsList<"ScoringScreen">) => {
  useSelectiveForceUpdate(rcc.scoringScreen);

  const [isLoading, setIsLoading] = useState(true);

  const netInfo = useSelector(getNetInfoSlice);

  const cricketController = new CricketController();
  const scoreCardController = new ScoreCardController();

  const dispatch = useDispatch<AppDispatch>();
  const glDispatch = useGlDispatch<AppDispatch>();

  const matchData = useGlSelector(getLiveMatchDetails);
  const changeTossState = useGlSelector(getChangeTossState);
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
  const selectedFixture = useGlSelector(
    (state: ReducerState) => state?.continueScoring?.selectedFixture
  );
  const deleteBallIds = useGlSelector(getDeleteBallIds);

  const fetchData = async () => {
    setIsLoading(true);

    let data = await glDispatch(
      getLiveMatchInfoThunk({
        clubId: selectedFixtureDetails?.clubId ?? 0,
        matchId: selectedFixtureDetails?.matchId ?? 0,
      })
    );

    // TODO glRedux qn what's this check for? "data" contains the actual data
    const status = data?.data?.status;

    if (status !== "live") {
      await glDispatch(
        saveLiveMatchInfoThunk({
          clubId: selectedFixtureDetails?.clubId as number,
          matchId: selectedFixtureDetails?.matchId as number,
          data: {
            matchID: selectedFixtureDetails?.matchId,
            status: "live",
          },
        })
      );
      data = await glDispatch(
        getLiveMatchInfoThunk({
          clubId: selectedFixtureDetails?.clubId ?? 0,
          matchId: selectedFixtureDetails?.matchId ?? 0,
        })
      );
    }

    const response = await glUnwrapResult(
      await glDispatch(
        getBallsThunk({
          clubId: selectedFixtureDetails?.clubId ?? 0,
          matchId: selectedFixtureDetails?.matchId ?? 0,
        })
      )
    );

    if (data?.responseState) {
      glDispatch(
        setMaxBallsAndBallsPerOver({
          ballsPerOver: getBallsPerOverSeriesType({
            seriesType: data?.data?.seriesType ?? "",
          }),
          currentOverMaxBalls: getBallsPerOverSeriesType({
            seriesType: data?.data?.seriesType ?? "",
          }),
        })
      );
    }

    if (response?.responseState) {
      cricketController.calculateCurrentInningsData();
      cricketController.getClientIdFromBallsData();

      if (data?.data?.seriesType === "PairCricket") {
        let hasAddPenalties;

        if (response?.data?.inning1Balls?.length > 0) {
          hasAddPenalties = response?.data?.inning1Balls.some(
            (ball: BallObject) => ball.ballType === "Add Penalties"
          );
        }

        if (!hasAddPenalties) {
          await cricketController.createBall({
            ball: 0,
            over: 0,
            ballType: "Add Penalties",
            ballRequestFrom: "ScoringApp",
            inningsNumber: 1,
            runs: Number(data?.data?.startingScore),
            isSaved: false,
          });
        }
      }
    }

    setIsLoading(false);
  };

  useEffect(() => {
    // startRCCounter(rcc.scoringScreen);
    const isConnectToScoreboardEnabled = getStoredValueForKey(
      "connectToScoreboard"
    );

    if (isConnectToScoreboardEnabled && Platform.OS === "android") {
      connectAndSendToHC05({
        matchId: selectedFixtureDetails?.matchId,
        showDevicesModal: false,
      });
    }

    customEvent({
      event: "live_scoring_successful",
      payload: { ...liveScoringSuccessful },
    });

    /** Clear continue scoring slice */

    /** API call */
    fetchData();

    return () => {
      // resetRCCounter(rcc.scoringScreen);
    };
  }, []);

  useEffect(() => {
    return () => {
      glDispatch(clearDataContinueScoringData({}));
      glDispatch(setClearData(continueScoringInitialValues));
    };
  }, []);

  // useEffect(() => {
  //   !!actionsData &&
  //     glDispatch(
  //       setMaxBallsAndBallsPerOver({
  //         ballsPerOver: getBallsPerOverSeriesType({
  //           seriesType: data?.seriesType ?? "",
  //         }),
  //         currentOverMaxBalls: getBallsPerOverSeriesType({
  //           seriesType: data?.seriesType ?? "",
  //         }),
  //       })
  //     );
  // }, [actionsData]);

  console.log({ selectedFixtureDetails });

  useEffect(() => {
    addActionsBeforeBallSave(
      `${ACTION_LOGS.APP_INIT(VERSION_NO)} - Platform: ${Platform.OS}`
    );

    if ((deleteBallIds?.length ?? 0) > 0 && netInfo)
      cricketController.deleteBall(undefined, undefined, deleteBallIds);
  }, []);

  return (
    <ConditionalRender
      condition={isLoading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <ConditionalRender
          condition={
            (_.isObject(matchData) && !matchData?.tossWon) || changeTossState
          }
          ifTrue={<TossScreen navigation={navigation} />}
          ifFalse={
            <View flex={1}>
              {/* Offline Handling Switch */}

              {/* <Switch
                value={netInfo}
                onValueChange={(value) => {
                  dispatch(setNetInfo(value));
                }}
              /> */}
              <BluetoothErrorModal />
              <BluetoothDevicesComponent />
              <UnSavedBallsModalComponent />
              <View px={13} py={scale(9)} flex={1} gap={5}>
                <ScoringCard
                  onClickScorecard={() => {
                    if (selectedFixture) {
                      // glDispatch(clearScorecardData({}));

                      //TODO GlRedux See if we need to move my matches slice as well under the glRedux
                      dispatch(
                        setSelectedMatch({ ...selectedFixture, ...matchData })
                      );
                      navigation.navigate(SCORE_CARD_SCREEN, {
                        enableShare: true,
                        showReload: true,
                        onPressRefresh: () => {
                          scoreCardController.refreshScorecard();
                        },
                      });
                    }
                  }}
                />
                <LastBallDescription />
                <BattingStats />
                <BowlingStats />
              </View>
              <ScoringPanel setIsLoading={setIsLoading} />
            </View>
          }
        />
      }
    />
  );
};
