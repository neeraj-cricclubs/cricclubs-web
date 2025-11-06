import {
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React, {
  MutableRefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  getLiveMatchInfoThunk,
  getPlayerStatsThunk,
} from "../../api/thunks/continueScoringThunk";
import { saveLiveMatchInfoThunk } from "../../api/thunks/TossThunk";
import { CricketController } from "../../controllers/CricketController";
import { OfflineController } from "../../controllers/OfflineController";
import { BallObject, IdValue } from "../../interfaces/ScoringInterface";
import { AppStackParamList } from "../../routes/AppStack";
import {
  getActionsData,
  getAllInningsData,
  getBallsPerOver,
  getBattingTeamPlayers,
  getBowlerData,
  getBowlingTeamPlayers,
  getCurrentInningBalls,
  getCurrentInningNumber,
  getCurrentMatchBalls,
  getIsEndMatchClicked,
  getIsFourthInningsClicked,
  getIsSecondInningsClicked,
  getIsSuperOverClicked,
  getIsThirdInningsClicked,
  getLiveMatchDetails,
  getNonStrikerData,
  getOutPlayersList,
  getPlayersBattingOrder,
  getSelectedFixtureDetails,
  getStrikerData,
} from "../../store/selector";
import {
  setIsEndMatchClicked,
  setIsSecondInningsClicked,
  setShowBowlerRunup,
} from "../../store/slices/actionsSlice";
import {
  PlayerStats,
  setBowler,
  setCurrentOverMaxBalls,
  setCurrentRunningOver,
  setIsBowlerRetired,
  setIsPlusOneBallClicked,
  setIsSuperOverClicked,
  setIsSuperOverClickedAgain,
  setNonStriker,
  setPrevBowler,
  setShowMaxOversPopup,
  setStateAfterBowlerSelection,
  setStriker,
} from "../../store/slices/continueScoringSlice";
import { ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";
import { customRound } from "../../utils/common";
import {
  battingAverage,
  calculateRemainingOvers,
  checkIsGoodBallsPresent,
  checkIsSuperOverBallsPresent,
  excuteFunction,
  getAvailableBattingTeamPlayers,
  getAvailableBowlingTeamPlayers,
  removePlayerFromTeam,
} from "../../utils/cricketUtils";
import { triggerForceUpdateForCreateBall } from "../../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import {
  glDispatch,
  glUnwrapResult,
  useGlSelector,
} from "../../utils/perf-improvement/gl-redux/gl-redux";
import { rcc } from "../../utils/perf-improvement/useRenderCounter";
import { useSelectiveForceUpdate } from "../../utils/perf-improvement/useSelectiveForceUpdate";
import { verticalScale } from "../../utils/scale";
import {
  PLAYER_OF_THE_MATCH,
  SELECT_BATTER,
  SELECT_BOWLER,
  SELECT_RUNNER,
  SPLIT_POINTS,
} from "../../utils/strings";
import { ConditionalRender } from "../ConditionalRender";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import InningsComponent from "../InningsComponent";
import ModalComponent from "../ModalComponent";
import { SelectModalComponent } from "../SelectModalComponent";
import { SelectPlayerModal } from "../SelectPlayerModal";
import { SuperOver } from "../SuperOver";
import { BallTypesPanel } from "./BallTypesPanel";
import { ContinueFirstInningsPanel } from "./ContinueFirstInningsPanel";
import { ContinueSecondInningsPanel } from "./ContinueSecondInningsPanel";
import { EndMatchPanel } from "./EndMatchPanel";
import { bottomTabs, getPlayerRole } from "./ScoringPanel.helpers";
import { ScoringPanelSideBar } from "./ScoringPanelSideBar";
import { SelectPlayerPanel } from "./SelectPlayerPanel";
import { StartSecondInningsIn2XSeries } from "./StartSecondInningsIn2XSeries";

export const ScoringPanel = ({
  setIsLoading,
}: {
  setIsLoading: (data: boolean) => void;
}) => {
  useSelectiveForceUpdate(rcc.scoring.scoringPanel);
  const { t } = useTranslation();

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const cricketController = new CricketController();
  const offlineController = new OfflineController();

  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [isOnStrikeModalOpen, setIsOnStrikeModalOpen] = useState(false);
  const [isOverComplete, setIsOverComplete] = useState(false);
  const [endScoringModal, setEndScoringModal] = useState(false);
  const [endScoringData, setEndScoringData] = useState(null);
  const [isSelctWinnerModalOpen, setIsSelectWinnerModalOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<IdValue | undefined>(
    undefined
  );
  const [cannotEndMatchPopup, setCannotEndMatchPopup] = useState(false);

  const playerTypeRef = useRef<string>(null) as MutableRefObject<string | null>;
  const selectedPlayerRef = useRef<IdValue>({
    id: null,
    value: "",
  });

  const matchData = useGlSelector(getLiveMatchDetails);
  const strikerDetails = useGlSelector(getStrikerData);
  const nonStrikerDetails = useGlSelector(getNonStrikerData);
  const bowlerDetails = useGlSelector(getBowlerData);
  const battingTeamPlayers = useGlSelector(getBattingTeamPlayers);
  const bowlingTeamPlayers = useGlSelector(getBowlingTeamPlayers);
  const outPlayersList = useGlSelector(getOutPlayersList);
  const ballsPerOver = useGlSelector(getBallsPerOver);
  const playersBattingOrder = useGlSelector(getPlayersBattingOrder);
  const allInningsData = useGlSelector(getAllInningsData);
  const currentInningNumber = useGlSelector(getCurrentInningNumber);
  const isEndMatchClicked = useGlSelector(getIsEndMatchClicked);
  const isSecondInningsClicked = useGlSelector(getIsSecondInningsClicked);
  const isThirdInningsClicked = useGlSelector(getIsThirdInningsClicked);
  const isFourthInningsClicked = useGlSelector(getIsFourthInningsClicked);
  const currentOverMaxBalls = useGlSelector(
    (state: ReducerState) => state.continueScoring.currentOverMaxBalls
  );
  const currentRunningOver = useGlSelector(
    (state: ReducerState) => state.continueScoring.currentRunningOver
  );
  const isUndoClicked = useGlSelector(
    (state: ReducerState) => state.continueScoring.isUndoClicked
  );
  const showMaxOversPopup = useGlSelector(
    (state: ReducerState) => state.continueScoring.showMaxOversPopup
  );
  const isLoading = useGlSelector(
    (state: ReducerState) => state.continueScoring.meta.isLoading
  );
  const isBowlerRetired = useGlSelector(
    (state: ReducerState) => state.continueScoring.isBowlerRetired
  );

  const actionsData = useGlSelector(getActionsData);
  const currentInningBalls = useGlSelector(getCurrentInningBalls);
  const selectedClubData = useGlSelector(getSelectedFixtureDetails);
  const isPlusOneBallClicked = useGlSelector(
    (state: ReducerState) => state.continueScoring.isPlusOneBallClicked
  );
  const isSuperOverClicked = useGlSelector(getIsSuperOverClicked);
  const ballsData = useGlSelector(getCurrentMatchBalls);
  const isConnected = useSelector(
    (state: ReducerState) => state.netInfo.isConnected
  );

  const getSelectPlayer = () => {
    if (!strikerDetails?.id) return SELECT_BATTER;
    else if (!nonStrikerDetails?.id) return SELECT_RUNNER;
    else if (!bowlerDetails?.id || isOverComplete) return SELECT_BOWLER;
  };

  const onClickHandleSave = async (data: IdValue) => {
    // Update the UI to show loader
    // triggerForceUpdateForCreateBall();

    const firstInningSuperOverBalls = checkIsSuperOverBallsPresent({
      data: ballsData?.inning1Balls,
    });

    const secondInningSuperOverBalls = checkIsSuperOverBallsPresent({
      data: ballsData?.inning2Balls,
    });

    const lastBallObject = isSuperOverClicked
      ? currentInningNumber === 1
        ? firstInningSuperOverBalls?.[firstInningSuperOverBalls?.length - 1]
        : currentInningNumber === 2
        ? secondInningSuperOverBalls?.[secondInningSuperOverBalls?.length - 1]
        : null
      : currentInningBalls?.[currentInningBalls?.length - 1];

    let playerStats;

    if (isConnected) {
      const statsResponse = await glDispatch(
        getPlayerStatsThunk({
          playerId: Number(data?.id),
          seriesType: matchData?.seriesType ?? "",
        })
      );

      playerStats = statsResponse?.payload?.data;
    }

    if (getSelectPlayer() === SELECT_BOWLER) {
      const response = cricketController.checkBowlerMaxOvers({
        bowlerId: Number(data?.id),
      });

      if (
        !(response && matchData?.seriesType !== "Test" && !isSuperOverClicked)
      ) {
        const strikeChangeCondition =
          currentInningBalls?.length > 0 &&
          currentInningBalls?.filter((item) =>
            cricketController.goodBallsArr.includes(item?.ballType)
          )?.length > 0;

        let overNumber;

        if (isSuperOverClicked) {
          overNumber = lastBallObject?.over;
        } else {
          if (currentInningBalls?.filter((item) => item?.bowler)?.length == 0) {
            overNumber = 0;
          } else if (isBowlerRetired) {
            overNumber = lastBallObject?.over;
          } else {
            overNumber = (lastBallObject?.over ?? 0) + 1; //TODO performance bugfix
          }
        }

        glDispatch(
          setStateAfterBowlerSelection({
            bowler: cricketController.getSelectedBowlerData({
              id: Number(data?.id),
            }),
            isBolwerMaxOvers: response,
            strikeChangeCondition,
          })
        );

        await cricketController.createBall({
          ballType: "Auto Comment Ball",
          ballRequestFrom: "PlayerDetailsApp",
          bowler: Number(data?.id),
          comment: `<b>${data?.value}</b>, comes into the attack.`,
          ball: isSuperOverClicked
            ? 1
            : isBowlerRetired
            ? lastBallObject?.ball
            : 0,
          over: overNumber,
          isSelectPlayer: true,
        });

        // await Promise.all([
        //   glDispatch(setIsPlusOneBallClicked(false)),
        //   glDispatch(setCurrentRunningOver([])),
        //   glDispatch(setPrevBowler({ ...bowlerDetails })),
        //   glDispatch(setCurrentOverMaxBalls(ballsPerOver)),

        //   glDispatch(
        //     setBowler(
        // cricketController.getSelectedBowlerData({
        //   id: Number(data?.id),
        // })
        //     )
        //   ),
        //   glDispatch(setIsBowlerRetired(false)),
        // ]);

        playerTypeRef.current = null;

        if (strikeChangeCondition) {
          actionsData?.enableOnStrikePopup && setIsOnStrikeModalOpen(true);
        }
      } else {
        glDispatch(setShowMaxOversPopup(true));
      }
    } else {
      if (actionsData?.enableOnStrikePopup) {
        if (
          Number(allInningsData?.firstInningsData?.overs) > 0 &&
          currentRunningOver?.length != 0
        ) {
          setIsOnStrikeModalOpen(true);
        } else if (playerTypeRef.current === SELECT_BATTER) {
          await addNewStriker({ playerStats });
        } else if (playerTypeRef.current === SELECT_RUNNER) {
          await addNewNonStriker({ playerStats });
        }
      }

      if (
        !actionsData?.enableOnStrikePopup &&
        playerTypeRef.current === SELECT_BATTER
      ) {
        await addNewStriker({ playerStats });
      } else if (
        !actionsData?.enableOnStrikePopup &&
        playerTypeRef.current === SELECT_RUNNER
      ) {
        await addNewNonStriker({ playerStats });
      }
    }

    triggerForceUpdateForCreateBall();
  };

  const addNewStriker = async ({
    playerStats,
  }: {
    playerStats: PlayerStats;
  }) => {
    await Promise.all([
      glDispatch(
        setStriker({
          id: Number(selectedPlayerRef.current?.id),
          name: selectedPlayerRef.current?.value,
          balls: 0,
          runs: 0,
          "4s": 0,
          "6s": 0,
          sr: 0.0,
        })
      ),
      cricketController.createBall({
        ballType: "Auto Comment Ball",
        ballRequestFrom: "PlayerDetailsApp",
        batsman: Number(selectedPlayerRef.current?.id),
        comment:
          playerStats && (playerStats?.battingStats?.length ?? 0) > 0
            ? `<b>${
                selectedPlayerRef.current?.value
              }</b>, comes to the crease. </br> MAT:${
                playerStats.battingStats?.[0]?.matches
              } | RUNS:${
                playerStats?.battingStats?.[0]?.runsScored
              } | AVG:${battingAverage({
                runsScored: playerStats?.battingStats?.[0]?.runsScored ?? 0,
                innings: playerStats?.battingStats?.[0]?.innings ?? 0,
                notOuts: playerStats?.battingStats?.[0]?.notOuts ?? 0,
              })} | HR:${playerStats?.battingStats?.[0]?.highestScore}`
            : `<b>${selectedPlayerRef.current?.value}</b>, comes to the crease.`,
        ball: checkIsGoodBallsPresent({
          data: currentInningBalls,
          goodBallsArr: cricketController.goodBallsArr,
        })
          ? 1
          : 0,
        isSelectPlayer: true,
      }),
    ]);
    triggerForceUpdateForCreateBall();
  };

  const addNewNonStriker = async ({
    playerStats,
  }: {
    playerStats: PlayerStats;
  }) => {
    await Promise.all([
      glDispatch(
        setNonStriker({
          id: Number(selectedPlayerRef.current?.id),
          name: selectedPlayerRef.current?.value,
          balls: 0,
          runs: 0,
          "4s": 0,
          "6s": 0,
          sr: 0.0,
        })
      ),
      cricketController.createBall({
        ballType: "Auto Comment Ball",
        ballRequestFrom: "PlayerDetailsApp",
        runner: Number(selectedPlayerRef.current?.id),
        comment:
          playerStats && (playerStats?.battingStats?.length ?? 0) > 0
            ? `<b>${
                selectedPlayerRef.current?.value
              }</b>, comes to the crease. </br> MAT:${
                playerStats?.battingStats?.[0]?.matches
              } | RUNS:${
                playerStats?.battingStats?.[0]?.runsScored
              } | AVG:${battingAverage({
                runsScored: playerStats?.battingStats?.[0]?.runsScored ?? 0,
                innings: playerStats?.battingStats?.[0]?.innings ?? 0,
                notOuts: playerStats?.battingStats?.[0]?.notOuts ?? 0,
              })} | HR:${playerStats?.battingStats?.[0]?.highestScore}`
            : `<b>${selectedPlayerRef.current?.value}</b>, comes to the crease.`,
        ball: checkIsGoodBallsPresent({
          data: currentInningBalls,
          goodBallsArr: cricketController.goodBallsArr,
        })
          ? 1
          : 0,
        isSelectPlayer: true,
      }),
    ]);
    triggerForceUpdateForCreateBall();
  };

  const onClickPlayerOk = async () => {
    setIsOnStrikeModalOpen(false);

    const lastBallObject = currentInningBalls[currentInningBalls?.length - 1];

    if (
      (lastBallObject?.outMethod && lastBallObject?.outPerson) ||
      lastBallObject?.ballType === "No Count Ball" ||
      ((lastBallObject?.ballType === "Auto Comment Ball" ||
        lastBallObject?.ballType === "Add Penalties") &&
        matchData?.seriesType === "PairCricket" &&
        (playerTypeRef.current === SELECT_BATTER ||
          playerTypeRef.current === SELECT_RUNNER))
    ) {
      let response;

      if (isConnected) {
        response = glUnwrapResult(
          await glDispatch(
            getPlayerStatsThunk({
              playerId: Number(selectedPlayerRef.current?.id),
              seriesType: matchData?.seriesType ?? "",
            })
          )
        );
      }

      if (playerTypeRef.current === SELECT_BATTER) {
        await addNewStriker({ playerStats: response?.data });
      } else if (playerTypeRef.current === SELECT_RUNNER) {
        await addNewNonStriker({ playerStats: response?.data });
      }
    }
  };

  const onClickPlayerCancel = async () => {
    setIsOnStrikeModalOpen(false);

    const lastBallObject = currentInningBalls[currentInningBalls?.length - 1];

    if (lastBallObject?.outMethod && lastBallObject?.outPerson) {
      let response;
      if (isConnected) {
        response = glUnwrapResult(
          await glDispatch(
            getPlayerStatsThunk({
              playerId: Number(selectedPlayerRef.current?.id),
              seriesType: matchData?.seriesType ?? "",
            })
          )
        );
      }

      if (playerTypeRef.current === SELECT_BATTER) {
        await cricketController.createBall({
          ballType: "Auto Comment Ball",
          ballRequestFrom: "PlayerDetailsApp",
          batsman: nonStrikerDetails?.id,
          runner: Number(selectedPlayerRef.current?.id),
          comment:
            response?.data?.battingStats?.length > 0
              ? `<b>${
                  selectedPlayerRef.current?.value
                }</b>, comes to the crease. </br> MAT:${
                  response?.data?.battingStats?.[0]?.matches
                } | RUNS:${
                  response?.data?.battingStats?.[0]?.runsScored
                } | AVG:${battingAverage({
                  runsScored: response?.data?.battingStats?.[0]?.runsScored,
                  innings: response?.data?.battingStats?.[0]?.innings,
                  notOuts: response?.data?.battingStats?.[0]?.notOuts,
                })} | HR:${response?.data?.battingStats?.[0]?.highestScore}`
              : `<b>${selectedPlayerRef.current?.value}</b>, comes to the crease.`,
        });

        let temp = { ...nonStrikerDetails };

        glDispatch(
          setNonStriker({
            id: Number(selectedPlayerRef.current?.id),
            name: selectedPlayerRef.current?.value,
            balls: 0,
            runs: 0,
            "4s": 0,
            "6s": 0,
            sr: 0.0,
          })
        );

        glDispatch(setStriker(temp));
      } else if (playerTypeRef.current === SELECT_RUNNER) {
        const temp = { ...strikerDetails };

        glDispatch(
          setStriker({
            id: Number(selectedPlayerRef.current?.id),
            name: selectedPlayerRef.current?.value,
            balls: 0,
            runs: 0,
            "4s": 0,
            "6s": 0,
            sr: 0.0,
          })
        );

        glDispatch(setNonStriker(temp));

        await cricketController.createBall({
          ballType: "Auto Comment Ball",
          ballRequestFrom: "PlayerDetailsApp",
          batsman: Number(selectedPlayerRef.current?.id),
          runner: strikerDetails?.id,
          comment:
            response?.data?.battingStats?.length > 0
              ? `<b>${
                  selectedPlayerRef.current?.value
                }</b>, comes to the crease. </br> MAT:${
                  response?.data?.battingStats?.[0]?.matches
                } | RUNS:${
                  response?.data?.battingStats?.[0]?.runsScored
                } | AVG:${battingAverage({
                  runsScored: response?.data?.battingStats?.[0]?.runsScored,
                  innings: response?.data?.battingStats?.[0]?.innings,
                  notOuts: response?.data?.battingStats?.[0]?.notOuts,
                })} | HR:${response?.data?.battingStats?.[0]?.highestScore}`
              : `<b>${selectedPlayerRef.current?.value}</b>, comes to the crease.`,
        });
      }
    } else {
      cricketController.swapPlayers();
    }

    // TODO glRedux Should only limit the UI update to BattingStats
    triggerForceUpdateForCreateBall();
  };

  const onClickMaxOversPopupOk = async () => {
    const lastBallObject = currentInningBalls?.[currentInningBalls?.length - 1];
    cricketController.swapPlayers();
    glDispatch(setIsPlusOneBallClicked(false));
    glDispatch(setCurrentOverMaxBalls(ballsPerOver));
    cricketController.calculateOverNumber({ data: currentInningBalls });
    glDispatch(setShowMaxOversPopup(false));
    await cricketController.createBall({
      ballType: "Auto Comment Ball",
      ballRequestFrom: "PlayerDetailsApp",
      bowler: Number(selectedPlayerRef.current?.id),
      comment: `<b>${selectedPlayerRef.current?.value}</b>, comes into the attack.`,
      // ball: currentRunningOver?.length == 0 && 0,
      ball: isBowlerRetired ? lastBallObject?.ball : 0,
      over:
        currentInningBalls?.filter((item) => item?.bowler)?.length == 0
          ? 0
          : isBowlerRetired
          ? lastBallObject?.over
          : (lastBallObject?.over ?? 0) + 1, //TODO performance bugfix
    });
    playerTypeRef.current = null;
    glDispatch(setIsBowlerRetired(false));
    glDispatch(setCurrentRunningOver([]));
    glDispatch(setPrevBowler({ ...bowlerDetails }));
    glDispatch(
      setBowler(
        cricketController.getSelectedBowlerData({
          id: Number(selectedPlayerRef.current?.id),
        })
      )
    );
    actionsData?.enableOnStrikePopup && setIsOnStrikeModalOpen(true);
    triggerForceUpdateForCreateBall();
  };

  const onClickEndMatch = async () => {
    const unSavedBalls = await offlineController.getUnSavedBalls();
    const message =
      (unSavedBalls?.length ?? 0) > 0
        ? t("CANNOT_END_MATCH_DUO_TO_UNSAVED_BALLS")
        : t("CANNOT_END_MATCH_DUE_TO_NO_NETWORK");

    glDispatch(setIsSuperOverClicked(false));
    glDispatch(setIsSuperOverClickedAgain(false));

    excuteFunction({
      callback: async () => {
        setIsLoading(true);
        const response = glUnwrapResult(
          await glDispatch(
            saveLiveMatchInfoThunk({
              clubId: selectedClubData?.clubId ?? 0,
              matchId: selectedClubData?.matchId ?? 0,
              data: { isComplete: 1, matchID: selectedClubData?.matchId },
            })
          )
        );
        if (response?.responseState) {
          navigation.navigate(PLAYER_OF_THE_MATCH);
        }
      },
      noInternetInfo: { title: t("END_MATCH"), message },
    });
  };

  const onClickSelectWinner = async (data: IdValue) => {
    setIsSelectWinnerModalOpen(false);

    excuteFunction({
      callback: async () => {
        setIsLoading(true);

        const [response, _] = await Promise.all([
          glUnwrapResult(
            await glDispatch(
              saveLiveMatchInfoThunk({
                clubId: selectedClubData?.clubId ?? 0,
                matchId: selectedClubData?.matchId ?? 0,
                data: {
                  abandoneType: "",
                  isComplete: 1,
                  matchID: selectedClubData?.matchId,
                  winner: Number(data?.id),
                },
              })
            )
          ),

          glDispatch(
            getLiveMatchInfoThunk({
              clubId: selectedClubData?.clubId ?? 0,
              matchId: selectedClubData?.matchId ?? 0,
            })
          ),
        ]);

        setIsLoading(false);

        if (response?.responseState) {
          navigation.navigate(PLAYER_OF_THE_MATCH);
        }
      },
    });
  };

  useEffect(() => {
    return () => {
      glDispatch(setIsEndMatchClicked(false));
      glDispatch(setIsSecondInningsClicked(false));
    };
  }, []);

  const checkIsOverComplete = () => {
    let lastBallObject: BallObject;
    let ballsInCurrentOver;

    if (isSuperOverClicked) {
      const superOverBalls = checkIsSuperOverBallsPresent({
        data: currentInningBalls,
      });

      lastBallObject = superOverBalls?.[superOverBalls?.length - 1];

      ballsInCurrentOver = currentInningBalls?.filter(
        (item) =>
          item?.over == lastBallObject?.over &&
          item?.isSuperOver === 1 &&
          cricketController.goodBallsArr.includes(item?.ballType)
      ).length;
    } else {
      lastBallObject = currentInningBalls[currentInningBalls.length - 1];

      ballsInCurrentOver = currentInningBalls?.filter(
        (item) =>
          item?.over == lastBallObject?.over &&
          cricketController.goodBallsArr.includes(item?.ballType)
      ).length;
    }

    if (
      currentInningBalls?.length > 0 &&
      ballsInCurrentOver >= ballsPerOver &&
      !isPlusOneBallClicked
    ) {
      return true;
    }
    return false;
  };

  const checkTestMatchResults = () => {
    if (currentInningNumber == 4) {
      let team1TotalI4: number;
      let team2TotalI4: number;
      if (matchData?.isFollowon == 1) {
        team1TotalI4 =
          (allInningsData?.firstInningsData?.score ?? 0) +
          (allInningsData?.fourthInningsData?.score ?? 0);
        team2TotalI4 =
          (allInningsData?.secondInningsData?.score ?? 0) +
          (allInningsData?.thirdInningsData?.score ?? 0);
        if (
          outPlayersList?.length ==
            Object.keys(battingTeamPlayers)?.length - 1 ||
          team1TotalI4 > team2TotalI4
        ) {
          return true;
        }
      } else {
        team1TotalI4 =
          (allInningsData?.firstInningsData?.score ?? 0) +
          (allInningsData?.thirdInningsData?.score ?? 0);
        team2TotalI4 =
          (allInningsData?.secondInningsData?.score ?? 0) +
          (allInningsData?.fourthInningsData?.score ?? 0);
        if (
          outPlayersList?.length ==
            Object.keys(battingTeamPlayers)?.length - 1 ||
          team2TotalI4 > team1TotalI4
        ) {
          return true;
        }
      }
    } else if (currentInningNumber == 3) {
      let team1TotalI3;
      let team2TotalI3;

      if (matchData?.isFollowon == 1) {
        team1TotalI3 = allInningsData?.firstInningsData?.score;
        team2TotalI3 =
          (allInningsData?.secondInningsData?.score ?? 0) +
          (allInningsData?.thirdInningsData?.score ?? 0);
        if (
          outPlayersList?.length ==
          Object.keys(battingTeamPlayers).length - 1
        ) {
          if (team1TotalI3 && team1TotalI3 > team2TotalI3) {
            return true;
          }
        }
      } else {
        team1TotalI3 =
          (allInningsData?.firstInningsData?.score ?? 0) +
          (allInningsData?.thirdInningsData?.score ?? 0);
        team2TotalI3 = allInningsData?.secondInningsData?.score;
        if (
          outPlayersList.length ==
          Object.keys(battingTeamPlayers).length - 1
        ) {
          if (team2TotalI3 && team2TotalI3 > team1TotalI3) {
            return true;
          }
        }
      }
    }
  };

  const showEndMatch = () => {
    const remainingBallsInRevisedOvers = calculateRemainingOvers({
      totalOvers:
        matchData?.seriesType === "100b"
          ? customRound(matchData?.t2RevisedOvers)
          : matchData?.t2RevisedOvers ?? 0,
      totalBallsBowled:
        ballsData?.inning2Balls?.filter((item) =>
          cricketController.goodBallsArr.includes(item?.ballType)
        )?.length ?? 0,
      seriesType: matchData?.seriesType ?? "",
    });

    let totalBallsBowled;

    if (isSuperOverClicked) {
      const firstInningSuperOverBalls = checkIsSuperOverBallsPresent({
        data: ballsData?.inning1Balls,
      });
      const secondInningSuperOverBalls = checkIsSuperOverBallsPresent({
        data: ballsData?.inning2Balls,
      });

      const firstInningLastBallObject =
        firstInningSuperOverBalls?.[firstInningSuperOverBalls?.length - 1];

      const secondInningLastBallObject =
        secondInningSuperOverBalls?.[secondInningSuperOverBalls?.length - 1];

      if (
        firstInningLastBallObject?.over === secondInningLastBallObject?.over
      ) {
        const secondInningSuperOverLatestOverGoodBalls =
          secondInningSuperOverBalls?.filter(
            (item) =>
              item?.isSuperOver === 1 &&
              secondInningLastBallObject?.over === item?.over &&
              cricketController.goodBallsArr.includes(item?.ballType)
          );

        totalBallsBowled = secondInningSuperOverLatestOverGoodBalls?.length;
      }
    } else {
      totalBallsBowled = ballsData?.inning2Balls?.filter((item) =>
        cricketController.goodBallsArr.includes(item?.ballType)
      )?.length;
    }
    const inning2GoodBalls = ballsData?.inning2Balls?.filter((item) =>
      cricketController.goodBallsArr.includes(item?.ballType)
    );

    const remainingBallsInActualOvers = calculateRemainingOvers({
      totalOvers: isSuperOverClicked ? 1 : matchData?.overs ?? 0,
      totalBallsBowled: totalBallsBowled ?? 0,
      seriesType: matchData?.seriesType ?? "",
    });

    if (matchData?.seriesType == "Test") {
      return checkTestMatchResults();
    } else {
      if (currentInningNumber == 2) {
        if (!!matchData?.t2RevisedOvers && !!matchData?.t2Target) {
          if (
            Number(allInningsData?.secondInningsData?.score) >=
            matchData?.t2Target
          ) {
            return true;
          } else if (
            Number(allInningsData?.secondInningsData?.score) <
              matchData?.t2Target &&
            outPlayersList?.length == Object.keys(battingTeamPlayers).length - 1
          ) {
            return true;
          } else if (remainingBallsInRevisedOvers?.remainingBalls == 0) {
            return true;
          }
        } else {
          if (matchData?.seriesType === "2X") {
            const inning1Wickets = cricketController.calculateOutPlayers({
              data: ballsData?.inning1Balls,
            });

            const inning1LastBallObject =
              ballsData?.inning1Balls?.[ballsData?.inning1Balls?.length - 1];

            const inning2LastBallObject =
              ballsData?.inning2Balls?.[ballsData?.inning2Balls?.length - 1];

            const ballsPerOver = actionsData.ballsPerOver;

            if (
              (inning1Wickets?.length ===
                Object.keys(matchData?.players1)?.length - 1 ||
                (Number(inning1LastBallObject?.over) + 1 === matchData?.overs &&
                  inning1LastBallObject?.ball === ballsPerOver &&
                  !["Bowler Run-up Start", "Bowler Run-up Stop"].includes(
                    inning1LastBallObject?.ballType
                  ))) &&
              Number(allInningsData?.secondInningsData?.score) >=
                Number(allInningsData?.firstInningsData?.score) + 1
            ) {
              return true;
            } else if (
              (inning1Wickets?.length ===
                Object.keys(matchData?.players1)?.length - 1 ||
                (Number(inning1LastBallObject?.over) + 1 === matchData?.overs &&
                  inning1LastBallObject?.ball === ballsPerOver &&
                  !["Bowler Run-up Start", "Bowler Run-up Stop"].includes(
                    inning1LastBallObject?.ballType
                  ))) &&
              Number(allInningsData?.secondInningsData?.score) <
                Number(allInningsData?.firstInningsData?.score) &&
              (outPlayersList?.length ==
                Object.keys(battingTeamPlayers).length - 1 ||
                remainingBallsInActualOvers?.remainingBalls == 0)
            ) {
              return true;
            } else if (
              /**
               * Check if match should end because both innings have completed their full quota of overs
               * Conditions for both innings: */
              Number(inning1LastBallObject?.over) + 1 === matchData?.overs &&
              inning1LastBallObject?.ball === ballsPerOver &&
              !["Bowler Run-up Start", "Bowler Run-up Stop"].includes(
                inning1LastBallObject?.ballType
              ) &&
              Number(inning2LastBallObject?.over) + 1 === matchData?.overs &&
              inning2LastBallObject?.ball === ballsPerOver &&
              !["Bowler Run-up Start", "Bowler Run-up Stop"].includes(
                inning2LastBallObject?.ballType
              )
            ) {
              return true;
            } else if (
              /**
               * Check if second innings should end early due to match completion after halfway point
               * Conditions:
               * 1. Second innings has crossed halfway mark (prevents premature ending in early overs)
               * 2. Batting team has achieved the target (scored more than first innings total)
               * 3. Batting team is all out (10 out of 11 players dismissed)
               *
               * This handles two match-ending scenarios:
               * - Target achieved: Chasing team wins by wickets remaining
               * - All out while chasing: Bowling team wins by runs difference
               */
              inning2GoodBalls &&
              inning2GoodBalls?.length >
                (matchData?.overs * actionsData.ballsPerOver) / 2 &&
              (Number(allInningsData?.secondInningsData?.score) >
                Number(allInningsData?.firstInningsData?.score) ||
                outPlayersList?.length ==
                  Object.keys(battingTeamPlayers).length - 1)
            ) {
              return true;
            } else if (
              /**
               * Check if match should end when second innings reaches exactly halfway point
               * and first innings team was all out
               */
              inning2GoodBalls &&
              inning2GoodBalls.length ==
                (matchData?.overs * actionsData.ballsPerOver) / 2 &&
              inning1Wickets?.length ===
                Object.keys(matchData?.players1)?.length - 1
            ) {
              return true;
            } else if (
              /**
               * Check if match should end when both teams are all out
               * Conditions:
               * 1. Current batting team (second innings) is all out - 10 out of 11 players dismissed
               * 2. First innings team was also all out - 10 out of 11 players dismissed
               *
               * This handles the scenario where both teams have been completely dismissed,
               * ending the match regardless of overs remaining
               */
              outPlayersList?.length ==
                Object.keys(battingTeamPlayers).length - 1 &&
              inning1Wickets?.length ===
                Object.keys(matchData?.players1)?.length - 1
            ) {
              return true;
            }
          } else if (matchData?.seriesType === "PairCricket") {
            const lastBallObject =
              currentInningBalls?.[currentInningBalls?.length - 1];

            const currentOverNumber = lastBallObject?.over;

            const totalValidPairs = Math.floor(
              Object?.keys(battingTeamPlayers ?? {})?.length / 2
            );
            const requiredOvers =
              (totalValidPairs ?? 0) * Number(matchData?.oversPerPair);

            if (
              ((Number(currentOverNumber) + 1) %
                Number(matchData?.oversPerPair) ==
                0 &&
                Number(currentOverNumber) + 1 >= requiredOvers &&
                (Number(currentOverNumber) + 1) /
                  Number(matchData?.oversPerPair) >=
                  totalValidPairs &&
                lastBallObject?.ball == ballsPerOver &&
                !cricketController.balltypes.includes(
                  lastBallObject?.ballType
                )) ||
              (Number(matchData?.overs) == Number(currentOverNumber) + 1 &&
                lastBallObject?.ball == ballsPerOver &&
                !["Bowler Run-up Start", "Bowler Run-up Stop"].includes(
                  lastBallObject?.ballType
                ))
            ) {
              return true;
            } else return false;
          } else {
            const lastBallObject =
              currentRunningOver[currentRunningOver.length - 1];

            if (
              Number(allInningsData?.secondInningsData?.score) >=
              Number(allInningsData?.firstInningsData?.score) + 1
            ) {
              return true;
            } else if (
              isSuperOverClicked &&
              Number(allInningsData?.secondInningsData?.score) <
                Number(allInningsData?.firstInningsData?.score) &&
              remainingBallsInActualOvers?.remainingBalls <= 0 &&
              lastBallObject?.ball === ballsPerOver &&
              cricketController.goodBallsArr.includes(lastBallObject?.ballType)
            ) {
              return true;
            } else if (
              Number(allInningsData?.secondInningsData?.score) <
                Number(allInningsData?.firstInningsData?.score) &&
              (outPlayersList?.length ==
                Object.keys(battingTeamPlayers).length - 1 ||
                (remainingBallsInActualOvers?.remainingBalls <= 0 &&
                  lastBallObject?.ball === ballsPerOver &&
                  lastBallObject?.over === matchData?.overs - 1 &&
                  cricketController.goodBallsArr.includes(
                    lastBallObject?.ballType
                  )))
            ) {
              return true;
            }
          }
          // else if (remainingBallsInActualOvers?.remainingBalls == 0) {
          //   return true;
          // }
        }
      }
    }

    return false;
  };

  const checkIsInningCompleted = () => {
    if (matchData?.seriesType == "Test") {
      if (
        outPlayersList?.length === Object.keys(battingTeamPlayers).length - 1 ||
        isSecondInningsClicked ||
        isThirdInningsClicked ||
        isFourthInningsClicked
      )
        return true;
    } else {
      const lastBallObject =
        currentInningBalls?.[currentInningBalls?.length - 1];
      const ballsPerOverUtils = matchData?.seriesType == "100b" ? 5 : 6;

      const latestOver = currentInningBalls?.filter(
        (item) =>
          cricketController.goodBallsArr.includes(item?.ballType) &&
          item?.over == lastBallObject?.over
      );

      const currentOverNumber = lastBallObject?.over;
      const ballsInCurrentOver =
        latestOver?.length == 0
          ? 0
          : latestOver
              ?.slice()
              .reverse()
              .find((ball) =>
                cricketController.goodBallsArr.includes(ball.ballType)
              )?.ball;

      const totalValidPairs = Math.floor(
        Object?.keys(battingTeamPlayers ?? {})?.length / 2
      );
      const requiredOvers =
        (totalValidPairs ?? 0) * Number(matchData?.oversPerPair ?? 0);

      if (
        isSuperOverClicked &&
        currentInningNumber === 1 &&
        Number(currentInningNumber) !== 2
      ) {
        return checkInningsCompletedInSuperOver();
      } else if (isSecondInningsClicked) {
        return true;
      } else if (
        ((ballsInCurrentOver ?? 0) >= (ballsPerOver ?? ballsPerOverUtils) &&
          currentInningNumber == 1 &&
          Number((currentOverNumber ?? 0) + 1) == Number(matchData?.overs)) ||
        (matchData?.isDls &&
          currentInningNumber == 1 &&
          Number((currentOverNumber ?? 0) + 1) > Number(matchData?.overs))
      ) {
        return true;
      } else if (
        currentInningNumber == 1 &&
        outPlayersList?.length > 0 &&
        outPlayersList?.length >=
          Object.keys(battingTeamPlayers ?? {})?.length - 1
      ) {
        if (matchData?.seriesType === "PairCricket") {
          if (
            ((Number(currentOverNumber) + 1) %
              Number(matchData?.oversPerPair) ==
              0 &&
              Number(currentOverNumber) + 1 >= requiredOvers &&
              (Number(currentOverNumber) + 1) /
                Number(matchData?.oversPerPair) >=
                totalValidPairs &&
              lastBallObject?.ball == ballsPerOver &&
              lastBallObject?.ballType !== "Auto Comment Ball" &&
              cricketController.goodBallsArr.includes(
                lastBallObject?.ballType
              )) ||
            (Number(matchData?.overs) == Number(currentOverNumber) + 1 &&
              lastBallObject?.ball == ballsPerOver &&
              cricketController.goodBallsArr.includes(lastBallObject?.ballType))
          ) {
            return true;
          } else return false;
        } else if (matchData?.seriesType !== "2X") {
          return true;
        } else if (matchData?.seriesType === "2X") {
          // if the first inning persons are all out, then start the second innings.

          const inning2GoodBalls = ballsData?.inning2Balls?.filter((item) =>
            cricketController.goodBallsArr.includes(item?.ballType)
          );

          const noOfBalls = matchData?.overs * ballsPerOver;

          const halfBalls = Math.floor(noOfBalls / 2);

          if (
            currentInningNumber === 1 &&
            ballsData?.inning2Balls?.length > 0 &&
            inning2GoodBalls?.length < halfBalls
          ) {
            cricketController.onClickStartNextInnings({
              inningsNumber: 2,
            });
          } else if (
            currentInningNumber === 1 &&
            inning2GoodBalls?.length === halfBalls
          ) {
            cricketController.onPressContinueSecondInnings();
          }
        }
      }
    }

    return false;
  };

  const checkInningsCompletedInSuperOver = () => {
    const firstInningSuperOverBalls = ballsData?.inning1Balls?.filter(
      (item) => item?.isSuperOver === 1
    );
    const secondInningSuperOverBalls = ballsData?.inning2Balls?.filter(
      (item) => item?.isSuperOver === 1
    );

    const firstInningLastBallObject =
      firstInningSuperOverBalls?.[firstInningSuperOverBalls?.length - 1];

    const firstInningSuperOverLatestOverGoodBalls =
      firstInningSuperOverBalls?.filter(
        (item) =>
          firstInningLastBallObject?.over === item?.over &&
          cricketController.goodBallsArr.includes(item?.ballType)
      );

    const firstInningSuperOverAllGoodBalls = firstInningSuperOverBalls?.filter(
      (item) => cricketController.goodBallsArr.includes(item?.ballType)
    );

    const secondInningSuperOverAllGoodBalls =
      secondInningSuperOverBalls?.filter((item) =>
        cricketController.goodBallsArr.includes(item?.ballType)
      );

    const firstInningLatestOverWickets =
      firstInningSuperOverLatestOverGoodBalls?.filter(
        (item) => !!item?.outMethod
      );

    const isHundredBall = matchData?.seriesType === "100b";

    const superOverBalls = firstInningSuperOverLatestOverGoodBalls?.length || 0;
    const overWickets = firstInningLatestOverWickets?.length || 0;

    if (
      firstInningSuperOverAllGoodBalls?.length ===
      secondInningSuperOverAllGoodBalls?.length
    )
      return false;

    if (!isHundredBall) {
      return superOverBalls === 6 || overWickets === 2;
    } else {
      return superOverBalls === 5 || overWickets === 2;
    }
  };

  const onPressPlusOneBall = useCallback(() => {
    addActionsBeforeBallSave(ACTION_LOGS.ADD_ONE_BALL);
    glDispatch(setCurrentOverMaxBalls(currentOverMaxBalls + 1));
    glDispatch(setIsPlusOneBallClicked(true));
    cricketController.calculateOverNumber({
      data: currentInningBalls,
    });

    triggerForceUpdateForCreateBall();
  }, [currentOverMaxBalls, currentInningBalls]);

  const showSidebarPanel =
    cricketController.checkIsSuperOver() ||
    !!(showEndMatch() || isEndMatchClicked) ||
    (matchData?.seriesType === "2X" &&
      cricketController.showContinueFirstInningsButton()) ||
    (matchData?.seriesType === "2X" &&
      cricketController.showContinueSecondInningsButton()) ||
    cricketController.startSecondInningsIn2XSeries() ||
    getSelectPlayer() === SELECT_BATTER ||
    getSelectPlayer() === SELECT_RUNNER ||
    !!(getSelectPlayer() === SELECT_BOWLER || isBowlerRetired) ||
    checkIsOverComplete() ||
    checkIsInningCompleted();

  return (
    <>
      {/* <Text variant="mediumText12Black" py={scale(7)} px={15}>
        Scoring panel
      </Text> */}
      <View flex={verticalScale(0.45)} mt={7}>
        <VStack flex={1}>
          <HStack flex={1} bg={newDesignColors.white}>
            <ConditionalRender
              condition={cricketController.checkIsSuperOver()}
              ifTrue={<SuperOver setIsLoading={setIsLoading} />}
              ifFalse={
                <ConditionalRender
                  condition={!!(showEndMatch() || isEndMatchClicked)}
                  ifTrue={
                    <EndMatchPanel
                      setIsLoading={setIsLoading}
                      onClickEndMatch={onClickEndMatch}
                    />
                  }
                  ifFalse={
                    <ConditionalRender
                      condition={
                        matchData?.seriesType === "2X" &&
                        cricketController.showContinueFirstInningsButton()
                      }
                      ifTrue={<ContinueFirstInningsPanel />}
                      ifFalse={
                        <ConditionalRender
                          condition={
                            matchData?.seriesType === "2X" &&
                            cricketController.showContinueSecondInningsButton()
                          }
                          ifTrue={<ContinueSecondInningsPanel />}
                          ifFalse={
                            <ConditionalRender
                              condition={cricketController.startSecondInningsIn2XSeries()}
                              ifTrue={<StartSecondInningsIn2XSeries />}
                              ifFalse={
                                <ConditionalRender
                                  condition={checkIsInningCompleted()}
                                  ifTrue={
                                    <InningsComponent
                                      setIsLoading={setIsLoading}
                                      matchData={matchData ?? {}}
                                      allInningsData={allInningsData}
                                      selectedClubData={selectedClubData}
                                      setEndScoringData={setEndScoringData}
                                      setEndScoringModal={setEndScoringModal}
                                      currentInningNumber={currentInningNumber}
                                    />
                                  }
                                  ifFalse={
                                    <ConditionalRender
                                      condition={
                                        getSelectPlayer() === SELECT_BATTER
                                      }
                                      ifTrue={
                                        <SelectPlayerPanel
                                          title={t("SELECT_BATTER")}
                                          onPress={() => {
                                            addActionsBeforeBallSave(
                                              ACTION_LOGS.SELECT_BATSMAN
                                            );
                                            playerTypeRef.current =
                                              SELECT_BATTER;
                                            setIsPlayerModalOpen(true);
                                          }}
                                        />
                                      }
                                      ifFalse={
                                        <ConditionalRender
                                          condition={
                                            getSelectPlayer() === SELECT_RUNNER
                                          }
                                          ifTrue={
                                            <SelectPlayerPanel
                                              title={t("SELECT_RUNNER")}
                                              onPress={() => {
                                                addActionsBeforeBallSave(
                                                  ACTION_LOGS.SELECT_RUNNER
                                                );
                                                playerTypeRef.current =
                                                  SELECT_RUNNER;
                                                setIsPlayerModalOpen(true);
                                              }}
                                            />
                                          }
                                          ifFalse={
                                            <ConditionalRender
                                              condition={
                                                !!(
                                                  getSelectPlayer() ===
                                                    SELECT_BOWLER ||
                                                  isBowlerRetired
                                                )
                                                // !!(
                                                //   (getSelectPlayer() ===
                                                //     SELECT_BOWLER &&
                                                //     !currentInningBalls?.[
                                                //       currentInningBalls?.length -
                                                //         1
                                                //     ]?.bowler) ||
                                                //   isBowlerRetired
                                                // )
                                              }
                                              ifTrue={
                                                <SelectPlayerPanel
                                                  title={t("SELECT_BOWLER")}
                                                  disabled={isPlayerModalOpen} // Added isPlayerModalOpen to disable select player panel
                                                  onPress={() => {
                                                    addActionsBeforeBallSave(
                                                      ACTION_LOGS.SELECT_BOWLER
                                                    );
                                                    playerTypeRef.current =
                                                      SELECT_BOWLER;
                                                    setIsPlayerModalOpen(true);
                                                  }}
                                                />
                                              }
                                              ifFalse={
                                                <ConditionalRender
                                                  condition={checkIsOverComplete()}
                                                  ifTrue={
                                                    <View flex={1}>
                                                      <SelectPlayerPanel
                                                        title={t(
                                                          "SELECT_BOWLER"
                                                        )}
                                                        disabled={
                                                          showMaxOversPopup
                                                        } // Added showMaxOversPopup to disable select player panel
                                                        onPress={() => {
                                                          if (
                                                            checkIsOverComplete()
                                                          ) {
                                                            addActionsBeforeBallSave(
                                                              ACTION_LOGS.SELECT_BOWLER
                                                            );
                                                            setIsPlayerModalOpen(
                                                              true
                                                            );
                                                            setIsOverComplete(
                                                              true
                                                            );
                                                          }
                                                        }}
                                                      />
                                                      <Pressable
                                                        alignItems="center"
                                                        justifyContent="center"
                                                        onPress={
                                                          onPressPlusOneBall
                                                        }
                                                        flex={1}
                                                        borderTopWidth={1}
                                                        borderColor={
                                                          newDesignColors.borderColor
                                                        }
                                                        borderRightWidth={1}
                                                        disabled={
                                                          isUndoClicked ||
                                                          isLoading ||
                                                          showMaxOversPopup // Added showMaxOversPopup to disable plus one ball
                                                        }
                                                        opacity={
                                                          isUndoClicked ||
                                                          isLoading ||
                                                          showMaxOversPopup
                                                            ? 0.5
                                                            : 1
                                                        }
                                                      >
                                                        <Text variant="cardText">
                                                          {t("PLUS_ONE_BALL")}
                                                        </Text>
                                                      </Pressable>
                                                    </View>
                                                  }
                                                  ifFalse={<BallTypesPanel />}
                                                />
                                              }
                                            />
                                          }
                                        />
                                      }
                                    />
                                  }
                                />
                              }
                            />
                          }
                        />
                      }
                    />
                  }
                />
              }
            />
            {showSidebarPanel && <ScoringPanelSideBar />}
          </HStack>

          {isPlayerModalOpen && (
            <SelectPlayerModal
              data={
                getSelectPlayer() === SELECT_BOWLER
                  ? isBowlerRetired
                    ? getAvailableBowlingTeamPlayers({
                        players: removePlayerFromTeam({
                          teamPlayers: bowlingTeamPlayers,
                          removerId:
                            currentInningBalls?.[currentInningBalls?.length - 1]
                              ?.bowler,
                        }),
                        bowlerId:
                          matchData?.seriesType == "100b"
                            ? undefined
                            : bowlerDetails?.id,
                        jerseyNumbers: matchData?.playersLatestJerseyNumbers,
                      })
                    : getAvailableBowlingTeamPlayers({
                        players: bowlingTeamPlayers,
                        bowlerId:
                          matchData?.seriesType == "100b"
                            ? undefined
                            : bowlerDetails?.id,
                        jerseyNumbers: matchData?.playersLatestJerseyNumbers,
                      })
                  : getAvailableBattingTeamPlayers({
                      playersBattingOrder: playersBattingOrder ?? [],
                      outPlayersList,
                      strikerId: strikerDetails?.id,
                      nonStrikerId: nonStrikerDetails?.id,
                      jerseyNumbers: matchData?.playersLatestJerseyNumbers,
                    })
              }
              showModal={isPlayerModalOpen}
              onClickCancel={() => {
                addActionsBeforeBallSave(
                  ACTION_LOGS.SELECT_PLAYER_CANCEL(
                    getPlayerRole(playerTypeRef.current ?? "") ?? ""
                  )
                );
                setIsOverComplete(false);
                setIsPlayerModalOpen(false);
              }}
              onClose={() => {
                setIsOverComplete(false);
                setIsPlayerModalOpen(false);
              }}
              onClickSave={({ selectedPlayer }) => {
                setIsOverComplete(false);
                actionsData?.enableCaptureBallRunup &&
                  glDispatch(setShowBowlerRunup(true));

                addActionsBeforeBallSave(
                  ACTION_LOGS.SELECT_PLAYER_SAVE(
                    getPlayerRole(playerTypeRef.current ?? "") ?? ""
                  )
                );
                if (selectedPlayer) {
                  selectedPlayerRef.current = selectedPlayer;
                  onClickHandleSave(selectedPlayer);
                }
              }}
              playerRole={getSelectPlayer() ?? ""}
              title={getSelectPlayer() ?? ""}
              contentStyle={{ width: "80%" }}
            />
          )}

          {isOnStrikeModalOpen && (
            <ModalComponent
              hideCloseIcon={true}
              showModal={isOnStrikeModalOpen}
              onClose={() => {}}
              onClickCancel={onClickPlayerCancel}
              onClickOk={onClickPlayerOk}
              contentStyle={{ width: "76%" }}
              leftButtonTitle={t("NO")}
              rightButtonTitle={t("YES")}
              headerTitle={t("ON_STRIKE_BATTER")}
            >
              {/* <Text variant="textSmallGray">
                {`Is ${
                  getSelectPlayer() === SELECT_BATTER
                    ? selectedPlayerRef.current?.value
                    : strikerDetails?.name
                } on Strike?`}
              </Text> */}
              <HtmlEntitiesText
                text={`Is ${
                  getSelectPlayer() === SELECT_BATTER
                    ? selectedPlayerRef.current?.value
                    : strikerDetails?.name
                } on Strike?`}
                variant="textSmallGray"
              />
            </ModalComponent>
          )}

          {showMaxOversPopup && (
            <ModalComponent
              showModal={showMaxOversPopup}
              onClose={() => {}}
              onClickCancel={() => {
                glDispatch(setShowMaxOversPopup(false));
                triggerForceUpdateForCreateBall();
              }}
              onClickOk={onClickMaxOversPopupOk}
              contentStyle={{ width: "76%" }}
              rightButtonTitle={t("YES")}
              headerTitle={t("BOWLER_OVERS")}
            >
              <Text variant="textSmallGray">
                {t("BOWLER_BOWLED_MAX_OVERS")}
              </Text>
            </ModalComponent>
          )}

          {endScoringModal && (
            <ModalComponent
              showModal={endScoringModal}
              onClose={() => {}}
              onClickOk={() => setEndScoringModal(false)}
              contentStyle={{ width: "76%" }}
              disableCancelButton={true}
              rightButtonTitle={t("OK")}
              headerTitle={t("ERROR")}
            >
              <Text variant="textSmallGray">{endScoringData}</Text>
            </ModalComponent>
          )}

          {isSelctWinnerModalOpen && (
            <SelectModalComponent
              showModal={isSelctWinnerModalOpen}
              headerTitle={t("SELECT_WINNER")}
              onClose={() => {}}
              onClickCancel={() => {
                setIsSelectWinnerModalOpen(false);
              }}
              modalStyle={{ width: "70%" }}
              onClickOk={onClickSelectWinner}
              data={[
                {
                  id: matchData?.teamOne ?? "",
                  value: matchData?.teamOneName ?? "",
                },
                {
                  id: matchData?.teamTwo ?? "",
                  value: matchData?.teamTwoName ?? "",
                },
                { id: 0, value: SPLIT_POINTS },
              ]}
              value={selectedTeam}
            />
          )}
        </VStack>

        <HStack
          h={57}
          mt={10}
          flex={0.3}
          bottom={0}
          py={10}
          alignItems="center"
          bg={newDesignColors.white}
        >
          {bottomTabs({ navigation })?.map((item) => (
            <Pressable
              py={10}
              flex={1}
              key={item?.label}
              alignItems="center"
              justifyContent="center"
              onPress={() => {
                if (item?.onPress) item?.onPress();
              }}
            >
              <Image source={item?.image} h={18} w={18} alt="" />
              <Text variant="mediumText10Gray">{item?.label}</Text>
            </Pressable>
          ))}
        </HStack>
      </View>
    </>
  );
};
