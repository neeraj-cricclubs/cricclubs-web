import {
  FlatList,
  HStack,
  ScrollView,
  useToast,
  View,
} from "@gluestack-ui/themed";
import { RouteProp } from "@react-navigation/native";
import { t } from "i18next";
import React, {
  ReactNode,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";
import { Alert, Platform } from "react-native";
import RNFS from "react-native-fs";
import Share from "react-native-share";
import { BallsPerOverComponent } from "../components/BallsPerOverComponent";
import { BgLoader } from "../components/BgLoader";
import { BluetoothDevicesComponent } from "../components/BluetoothDevicesComponent";
import { BluetoothErrorModal } from "../components/BlutoothErrorModal";
import { ChangeMaxOversComponent } from "../components/ChangeMaxOversComponent";
import { ChangeRunsForExtraBallComponent } from "../components/ChangeRunsForExtraBallComponent";
import { ChangeTargetRuns } from "../components/ChangeTargetRuns";
import { ConditionalRender } from "../components/ConditionalRender";
import { CountExtrasAsGoodBallComponent } from "../components/CountExtrasAsGoodBallComponent";
import { Dropdown } from "../components/Dropdown";
import { EndMatchActionComponent } from "../components/EndMatchActionComponent";
import EndScoringSession from "../components/EndScoringSession";
import LoaderComponent from "../components/LoaderComponent";
import { MaxBallsPerOverComponent } from "../components/MaxBallsPerOverComponent";
import { RetireBatterComponent } from "../components/RetireBatterComponent";
import { RetireBowlerComponent } from "../components/RetireBowlerComponent";
import { ShortOverComponent } from "../components/ShortOverComponent";
import { ShowToast } from "../components/ShowToast";
import { SubmitButton } from "../components/SubmitButton";
import { ToggleSwitchComponent } from "../components/ToggleSwitchComponent";
import { CricketController } from "../controllers/CricketController";
import { ModalRefProps } from "../interfaces/commonInterfaces";
import { StackParamsList } from "../interfaces/NavigationInterface";
import { AppStackParamList } from "../routes/AppStack";
import {
  getActionsData,
  getAllInningsData,
  getBallsPerOver,
  getCurrentInningBalls,
  getCurrentInningNumber,
  getCurrentMatchBalls,
  getLiveMatchDetails,
  getSelectedFixtureDetails,
  getShowBowlerRunup,
} from "../store/selector";
import {
  setAddRemoveType,
  setIsFourthInningsClicked,
  setIsSecondInningsClicked,
  setIsThirdInningsClicked,
  setShowBowlerRunup,
} from "../store/slices/actionsSlice";
import { setChangeTossState } from "../store/slices/continueScoringSlice";
import { setSelectedMatch } from "../store/slices/myMatchesSlice";
import { ReducerState } from "../store/store";
import { newDesignColors } from "../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { customEvent } from "../utils/analytics/analytics";
import { liveScoringComplete } from "../utils/analytics/analyticsEvents";
import {
  connectAndSendToHC05,
  getSelectedMatchActions,
  rememberActionsHandler,
  storeBluetoothActions,
} from "../utils/common";
import {
  excuteFunction,
  getBallsPerOverSeriesType,
  getHalfBallsLength,
  showInningsToStart,
} from "../utils/cricketUtils";
import { storeValueForKey } from "../utils/LocalStorage";
import { triggerForceUpdate } from "../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import {
  glDispatch,
  useGlDispatch,
  useGlSelector,
} from "../utils/perf-improvement/gl-redux/gl-redux";
import { rcc } from "../utils/perf-improvement/useRenderCounter";
import { useSelectiveForceUpdate } from "../utils/perf-improvement/useSelectiveForceUpdate";
import {
  ADD_IMPACT_PLAYER,
  ADD_PLAYERS,
  ADD_PLAYERS_FROM_CLUB,
  BALLS_PER_OVER,
  BOWLER_RUNUP_STOPPED,
  BOWLER_RUNUP_STOPPED_SUCCESSFULLY,
  CHANGE_MAX_OVERS,
  CHANGE_RUNS_FOR_NO_BALL,
  CHANGE_RUNS_FOR_WIDE,
  CHANGE_TARGET_RUNS,
  CHANGE_TOSS,
  CONTINUE_FIRST_INNINGS,
  CONTINUE_SECOND_INNINGS,
  DELAYED_MATCH,
  DL_INTERRUPTIONS,
  DRS_THIRD_UMPIRE,
  MAXIMUM_BALLS_PER_OVER,
  OVERLAY_CONTROLS,
  REMOVE_PLAYERS,
  REPLACE_WICKET_KEEPER,
  RETIRE_BATTER,
  RETIRE_BOWLER,
  SCORING_SCREEN_V1,
  SHORT_OVER,
  START_SECOND_INNINGS,
} from "../utils/strings";

interface ActionItem {
  key: string;
  value: string;
  action?: () => void;
  disable?: boolean;
  subLabel?: string;
  render?: ReactNode;
}

interface ActionsScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route?: RouteProp<{ params: { openExtras: boolean } }, "params">;
}

export const ActionsScreen = ({
  navigation,
  route,
}: ActionsScreenProps<"Actions">) => {
  useSelectiveForceUpdate(rcc.scoring.actionsScreen);

  const dispatch = useGlDispatch();
  const cricketController = new CricketController();

  const toast = useToast();

  const { openExtras } = route?.params ?? {};

  const actionItemsFlatlistRef = useRef();

  const actionsData = useGlSelector(getActionsData);
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
  const inningsNumber = useGlSelector(getCurrentInningNumber);
  const allInningsData = useGlSelector(getAllInningsData);
  const matchData = useGlSelector(getLiveMatchDetails);
  const currentInningBalls = useGlSelector(getCurrentInningBalls);
  const ballsData = useGlSelector(getCurrentMatchBalls);
  const ballsPerOver = useGlSelector(getBallsPerOver);
  const showBowlerRunup = useGlSelector(getShowBowlerRunup);
  const isContinueFirstInnings = useGlSelector(
    (state: ReducerState) => state?.continueScoring?.isContinueFirstInnings
  );
  const striker = useGlSelector(
    (state: ReducerState) => state?.continueScoring?.striker
  );
  const nonStriker = useGlSelector(
    (state: ReducerState) => state?.continueScoring?.nonStriker
  );
  const bowler = useGlSelector(
    (state: ReducerState) => state?.continueScoring?.bowler
  );

  const changeRunsForWideBallModalRef = useRef<ModalRefProps>(null);
  const changeRunsForNoBallBallModalRef = useRef<ModalRefProps>(null);
  const endMatchActionRef = useRef<ModalRefProps>(null);
  const changeMaxOversModalRef = useRef<ModalRefProps>(null);
  const retireBatterRef = useRef<ModalRefProps>(null);
  const retireBowlerRef = useRef<ModalRefProps>(null);
  const changeTargetRunsRef = useRef<ModalRefProps>(null);
  const shortOverRef = useRef<ModalRefProps>(null);
  const ballsPerOverModalRef = useRef<ModalRefProps>(null);
  const maxBallsPerOverModalRef = useRef<ModalRefProps>(null);
  const ignoreExtrasLastOversModalRef = useRef<ModalRefProps>(null);
  const endScoringSessionRef = useRef<ModalRefProps>(null);
  const [isBlutoothConnecting, setIsBlutoothConnecting] = useState(false);

  const [isLoaded, setIsLoaded] = useState(false);

  const toggleItems = useMemo(() => {
    const items = [
      { label: t("PITCH_MAP"), value: "enablePitchMap" },
      { label: t("DIRECTIONS"), value: "enableDirections" },
      { label: t("ON_STRIKE_POPUP"), value: "enableOnStrikePopup" },
      { label: t("CAPTURE_BALL_RUNUP"), value: "enableCaptureBallRunup" },
    ];

    return Platform.OS === "android"
      ? [
          ...items,
          {
            label:
              actionsData?.isDeviceConnected && actionsData?.blutoothDeviceName
                ? `${t("CONNECTED_TO_SCOREBOARD")} - ${
                    actionsData?.blutoothDeviceName
                  }`
                : t("CONNECT_TO_SCOREBOARD"),
            value: "enableConnectToScoreboard",
          },
        ]
      : items;
  }, [actionsData]);

  const onClickAddPlayers = () => {
    addActionsBeforeBallSave(ACTION_LOGS.ADD_PLAYER_ACTIONS);
    navigation.goBack();
    glDispatch(setAddRemoveType("Add"));
    navigation.navigate("add/remove players");
  };

  const onClickAddImpactPlayer = () => {
    addActionsBeforeBallSave(ACTION_LOGS.IMPACT_PLAYER_ACTION);

    navigation.goBack();
    navigation.navigate(ADD_IMPACT_PLAYER);
  };

  const onClickRemovePlayers = () => {
    navigation.goBack();
    glDispatch(setAddRemoveType("Remove"));
    navigation.navigate("add/remove players");
    // navigation.navigate(REMOVE_PLAYERS);
  };

  const onClickRetireBatter = () => {
    retireBatterRef.current?.openModal();
  };

  const onClickStartInnings = () => {
    addActionsBeforeBallSave(ACTION_LOGS.START_INNING(inningsNumber));
    if (inningsNumber == 1) glDispatch(setIsSecondInningsClicked(true));
    else if (inningsNumber == 2) glDispatch(setIsThirdInningsClicked(true));
    else if (inningsNumber == 3) glDispatch(setIsFourthInningsClicked(true));
    navigation.goBack();
  };

  const onClickContinueFirstInnings = () => {
    addActionsBeforeBallSave(ACTION_LOGS.CONTINUE_FIRST_INNING);
    cricketController.onPressContinueFirstInnings();
    navigation.goBack();
  };

  const onClickContinueSecondInnings = () => {
    addActionsBeforeBallSave(ACTION_LOGS.CONTINUE_SECOND_INNING);

    cricketController.onPressContinueSecondInnings();
    navigation.goBack();
  };

  const onClickRetireBowler = () => {
    retireBowlerRef.current?.openModal();
  };

  const onClickEndScoringSession = () => {
    addActionsBeforeBallSave(ACTION_LOGS.END_SCORING_SESSION_ACTION);
    endScoringSessionRef.current?.openModal();
  };

  const onClickEndMatch = useCallback(() => {
    customEvent({
      event: "live_scoring_complete",
      payload: {
        ...liveScoringComplete,
        screen_name: "Actions Screen",
      },
    });

    excuteFunction({
      callback: () => {
        endMatchActionRef.current?.openModal();
      },
    });
  }, [endMatchActionRef]);

  const actionItems: {
    title: string;
    data: ActionItem[];
    defalutOpen?: boolean;
  }[] = [
    {
      title: t("MATCH_SETTINGS"),
      data: [
        {
          key: CHANGE_TOSS,
          value: t("CHANGE_TOSS"),
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.CHANGE_TOSS);
            excuteFunction({
              callback: () => {
                glDispatch(setChangeTossState(true));
                navigation.navigate(SCORING_SCREEN_V1);
              },
            });
          },
          disable: !(
            inningsNumber == 1 &&
            currentInningBalls?.length <= 3 &&
            !striker?.id &&
            !nonStriker?.id &&
            !bowler?.id
          ),
        },
        {
          key: CHANGE_MAX_OVERS,
          value: t("CHANGE_MAX_OVERS"),
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.CHANGE_MAX_OVERS);
            excuteFunction({
              callback: () => {
                changeMaxOversModalRef.current?.openModal();
              },
            });
          },
          disable: inningsNumber >= 2 || matchData?.seriesType == "Test",
        },
        {
          key: BALLS_PER_OVER,
          value: `${t("BALLS_PER_OVER")} - ${
            actionsData?.ballsPerOver
              ? actionsData?.ballsPerOver
              : getBallsPerOverSeriesType({
                  seriesType: matchData?.seriesType ?? "",
                })
          }`,
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.CHANGE_BALLS_PER_OVER);
            ballsPerOverModalRef.current?.openModal();
          },
          disable:
            Number(allInningsData?.firstInningsData?.overs) > 1 ||
            matchData?.seriesType == "100b",
        },
        {
          key: MAXIMUM_BALLS_PER_OVER,
          value: `${t("MAXIMUM_BALLS_PER_OVER")}${
            actionsData?.maxBallsPerOver
              ? ` - ${actionsData?.maxBallsPerOver}`
              : ""
          }`,
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.CHANGE_MAX_BALLS_PER_OVER);
            excuteFunction({
              callback: () => {
                maxBallsPerOverModalRef.current?.openModal();
              },
            });
          },
          disable: matchData?.seriesType == "100b",
        },
        {
          key: CHANGE_TARGET_RUNS,
          value: t("CHANGE_TARGET_RUNS"),
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.ACTIONS_TARGET_RUNS);
            excuteFunction({
              callback: () => {
                changeTargetRunsRef.current?.openModal();
              },
            });
          },
          disable: matchData?.seriesType == "Test" || inningsNumber < 2,
        },
        matchData?.seriesType != "100b" && {
          key: DELAYED_MATCH,
          value: t("DELAYED_MATCH"),
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.DELAYED_MATCH);
            excuteFunction({
              callback: () => {
                navigation.goBack();
                navigation.navigate(DL_INTERRUPTIONS);
              },
            });
          },
          disable: matchData?.seriesType == "Test",
        },
        {
          key: SHORT_OVER,
          value: t("SHORT_OVER"),
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.SHORT_OVER);

            excuteFunction({
              callback: () => {
                shortOverRef.current?.openModal();
              },
            });
          },
        },
        {
          key: DRS_THIRD_UMPIRE,
          value: DRS_THIRD_UMPIRE,
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.CLICKED_ON_DRS_REVIEW);
            navigation.push("DrsThirdUmpireScreen");
          },
        },
        {
          key: "endScoring",
          value: t("END_SCORING_SESSION"),
          action: onClickEndScoringSession,
        },
        matchData?.seriesType == "Test"
          ? {
              key: showInningsToStart({ currentInningNumber: inningsNumber }),
              value: showInningsToStart({ currentInningNumber: inningsNumber }),
              action: onClickStartInnings,

              disable: inningsNumber >= 4,
            }
          : ((matchData?.seriesType === "2X" && inningsNumber === 1) ||
              matchData?.seriesType !== "2X") && {
              key: START_SECOND_INNINGS,
              value: t("START_SECOND_INNINGS"),
              action: onClickStartInnings,
              disable: inningsNumber >= 2,
            },
        matchData?.seriesType === "2X" &&
          inningsNumber === 2 &&
          (ballsData?.inning2Balls?.filter((item) =>
            cricketController?.goodBallsArr?.includes(item?.ballType)
          )?.length ?? 0) <=
            getHalfBallsLength({
              overs: matchData?.overs,
              ballsPerOver,
            }) && {
            key: CONTINUE_FIRST_INNINGS,
            value: t("CONTINUE_FIRST_INNINGS"),
            action: onClickContinueFirstInnings,
          },
        matchData?.seriesType === "2X" &&
          isContinueFirstInnings && {
            key: CONTINUE_SECOND_INNINGS,
            value: t("CONTINUE_SECOND_INNINGS"),
            action: onClickContinueSecondInnings,
          },
        {
          key: "Share",
          value: t("Share File"),
          action: async () => {
            try {
              const fileName = `scoreboard_log_match_${matchData?.matchId}.txt`;
              const filePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

              // Check if file exists
              const fileExists = await RNFS.exists(filePath);
              if (!fileExists) {
                Alert.alert(
                  "File not found",
                  `No scoreboard log found for match ID: ${matchData?.matchId}`
                );
                return;
              }

              // Share the file
              await Share.open({
                title: "Share Scoreboard Log",
                url: `file://${filePath}`,
                type: "text/plain",
                failOnCancel: false,
              });
            } catch (error: any) {
              console.error("Error sharing scoreboard log:", error);
              Alert.alert("Error", "Unable to share the scoreboard log file.");
            }
          },
        },
      ].filter(Boolean),
    },
    {
      title: t("PLAYERS"),
      data: [
        {
          key: ADD_PLAYERS,
          value: t("ADD_PLAYERS"),
          action: () => {
            excuteFunction({
              callback: onClickAddPlayers,
            });
          },
        },
        {
          key: ADD_IMPACT_PLAYER,
          value: t("ADD_IMPACT_PLAYER"),
          action: () => {
            excuteFunction({
              callback: onClickAddImpactPlayer,
            });
          },
        },
        {
          key: REMOVE_PLAYERS,
          value: t("REMOVE_PLAYERS"),
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.REMOVE_PLAYERS_MODAL);
            excuteFunction({
              callback: onClickRemovePlayers,
            });
          },
        },
        matchData?.clubStructure && {
          key: ADD_PLAYERS_FROM_CLUB,
          value: t("ADD_PLAYERS_FROM_CLUB"),
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.ADD_CLUB_PLAYERS_MODAL);
            navigation.navigate("AddPlayersFromClub", { type: "scoring" });
          },
        },
        {
          key: REPLACE_WICKET_KEEPER,
          value: t("REPLACE_WICKET_KEEPER"),
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.REPLACE_WK_ACTION);
            excuteFunction({
              callback: () =>
                navigation.replace(
                  REPLACE_WICKET_KEEPER as keyof AppStackParamList
                ),
            });
          },
        },
        {
          key: RETIRE_BATTER,
          value: t("RETIRE_BATTER"),
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.RETIRE_BATTER);

            excuteFunction({
              callback: onClickRetireBatter,
            });
          },
        },
        {
          key: RETIRE_BOWLER,
          value: t("RETIRE_BOWLER"),
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.RETIRE_BOWLER);

            excuteFunction({
              callback: onClickRetireBowler,
            });
          },
        },
        actionsData?.enableCaptureBallRunup &&
          !showBowlerRunup && {
            key: BOWLER_RUNUP_STOPPED,
            value: t("BOWLER_RUNUP_STOPPED"),
            action: async () => {
              addActionsBeforeBallSave(`Clicked on ${BOWLER_RUNUP_STOPPED}`);
              glDispatch(setShowBowlerRunup(true));
              await cricketController.createBall({
                ballType: "Bowler Run-up Stop",
                runs: 0,
                isFour: false,
                isSix: false,
                onCreateSuccessCallback: () => {
                  ShowToast({
                    title: BOWLER_RUNUP_STOPPED_SUCCESSFULLY,
                    toast,
                    description: BOWLER_RUNUP_STOPPED_SUCCESSFULLY,
                    variant: "Success",
                  });
                },
              });
              navigation.goBack();
            },
          },
      ].filter(Boolean),
    },
    {
      title: t("EXTRAS"),
      data: [
        {
          key: CHANGE_RUNS_FOR_WIDE,
          value: `${t("CHANGE_RUNS_FOR_WIDE")} - ${
            actionsData?.wideBallRuns ? actionsData?.wideBallRuns : 1
          } run(s)`,
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.CHANGE_RUNS_FOR_WIDE);
            changeRunsForWideBallModalRef.current?.openModal();
          },
        },
        {
          key: CHANGE_RUNS_FOR_NO_BALL,
          value: `${t("CHANGE_RUNS_FOR_NO_BALL")} - ${
            actionsData?.noballRuns ? actionsData?.noballRuns : 1
          } run(s)`,
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.CHANGE_RUNS_FOR_NOBALL);
            changeRunsForNoBallBallModalRef.current?.openModal();
          },
        },
        {
          value: "Count extras as good ball ",
          key: "extras",
          render: <CountExtrasAsGoodBallComponent />,
        },
      ],
      defalutOpen: openExtras,
    },
    {
      title: t("OVERLAYS"),
      data: [
        {
          key: OVERLAY_CONTROLS,
          value: t("OVERLAY_CONTROLS"),
          action: () => {
            addActionsBeforeBallSave(ACTION_LOGS.CLICKED_OVERLAY_CONTROLS);
            glDispatch(setSelectedMatch(selectedFixtureDetails));
            navigation.navigate(OVERLAY_CONTROLS);
          },
        },
      ],
    },
  ];

  const renderActionItems = useCallback(({ item, index }) => {
    return (
      <View mb={10}>
        <Dropdown
          title={item?.title}
          data={item?.data}
          key={index}
          defaultOpen={item?.defalutOpen}
        />
      </View>
    );
  }, []);

  const onScrollToIndexFailedHandler = useCallback((info) => {
    const wait = new Promise((resolve) => setTimeout(resolve, 500));
    wait.then(() => {
      actionItemsFlatlistRef.current?.scrollToIndex({
        index: info.index,
        animated: true,
      });
    });
  }, []);

  const connectAndSendToHC05Handler = async () => {
    setIsBlutoothConnecting(true);
    try {
      // If already connected, show device selection modal to allow changing device
      // Otherwise, auto-connect to last device
      const forceShowModal = actionsData?.isDeviceConnected;

      await connectAndSendToHC05({
        matchId: selectedFixtureDetails?.matchId,
        forceShowModal,
      });
      // Small delay to ensure modal shows after loader
      setTimeout(() => {
        setIsBlutoothConnecting(false);
      }, 500);
    } catch (error) {
      setIsBlutoothConnecting(false);
    }
  };

  const keyExtractor = useCallback((item, index) => String(index + 1), []);

  return (
    <ConditionalRender
      condition={isLoaded}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <View flex={1}>
          {isBlutoothConnecting && <BgLoader />}
          <BluetoothErrorModal />
          <BluetoothDevicesComponent />
          <View flex={1}>
            <ScrollView h={"100%"}>
              <View px={13} py={10} gap={10}>
                <Dropdown
                  title="Scoring Settings"
                  render={toggleItems?.map((item, index) => (
                    <ToggleSwitchComponent
                      key={index}
                      label={item?.label ?? ""}
                      value={actionsData?.[item?.value]}
                      actionButton={
                        item?.value === "enableConnectToScoreboard" &&
                        actionsData?.isDeviceConnected
                          ? {
                              label: t("CHANGE_DEVICE"),
                              onPress: () => {
                                connectAndSendToHC05Handler();
                              },
                              actionButtonTextStyle: {
                                color: newDesignColors.white,
                              },
                              actionButtonStyle: {
                                alignItems: "center",
                                width: "100%",
                                backgroundColor: newDesignColors.primaryColor,
                                marginTop: 10,
                              },
                            }
                          : undefined
                      }
                      onToggle={(value) => {
                        if (item?.value === "enableCaptureBallRunup") {
                          glDispatch(setShowBowlerRunup(value));
                          storeValueForKey(
                            "captureBallRunup",
                            JSON.stringify(value)
                          );
                        }

                        if (
                          item?.value === "enableConnectToScoreboard" &&
                          value
                        ) {
                          // If already connected, show device selection modal to change device
                          if (actionsData?.isDeviceConnected) {
                            connectAndSendToHC05Handler();
                          } else {
                            connectAndSendToHC05Handler();
                          }
                        } else if (
                          !value &&
                          item?.value === "enableConnectToScoreboard"
                        ) {
                          storeValueForKey(
                            "connectToScoreboard",
                            JSON.stringify(value)
                          );

                          storeBluetoothActions(
                            selectedFixtureDetails?.matchId,
                            {
                              isDeviceConnected: false,
                              blutoothAddress: "",
                              blutoothDeviceName: "",
                            }
                          );

                          rememberActionsHandler({
                            key: item?.value,
                            value,
                            matchId: selectedFixtureDetails?.matchId,
                          });
                        }

                        addActionsBeforeBallSave(
                          `Clicked on ${item?.label} : ${
                            value ? "Enable" : "Disable"
                          }`
                        );

                        const previousActions = getSelectedMatchActions(
                          selectedFixtureDetails?.matchId
                        );

                        // TODO glRedux fix the jitterishness of the toggle

                        if (item?.value !== "enableConnectToScoreboard") {
                          rememberActionsHandler({
                            key: item?.value,
                            value,
                            matchId: selectedFixtureDetails?.matchId,
                          });
                        }
                        triggerForceUpdate([rcc.scoring.actionsScreen]);
                      }}
                      constainerStyle={{
                        paddingRight: Platform.OS === "ios" ? 20 : 13,
                      }}
                    />
                  ))}
                  defaultOpen={true}
                />
                <FlatList
                  data={actionItems}
                  renderItem={renderActionItems}
                  ref={actionItemsFlatlistRef}
                  keyExtractor={keyExtractor}
                  onScrollToIndexFailed={onScrollToIndexFailedHandler}
                />
                <ChangeRunsForExtraBallComponent
                  ref={changeRunsForWideBallModalRef}
                />
                <ChangeRunsForExtraBallComponent
                  ref={changeRunsForNoBallBallModalRef}
                  ballType="noball"
                />
                <EndMatchActionComponent ref={endMatchActionRef} />
                <ShortOverComponent
                  ref={shortOverRef}
                  setIsLoaded={(data) => setIsLoaded(data)}
                />
                <ChangeMaxOversComponent
                  ref={changeMaxOversModalRef}
                  setIsLoaded={(data) => setIsLoaded(data)}
                />
                <BallsPerOverComponent ref={ballsPerOverModalRef} />
                <MaxBallsPerOverComponent ref={maxBallsPerOverModalRef} />

                <EndScoringSession
                  matchData={matchData}
                  ref={endScoringSessionRef}
                  setIsLoaded={(data) => setIsLoaded(data)}
                />

                <RetireBatterComponent
                  ref={retireBatterRef}
                  setIsLoaded={(data) => setIsLoaded(data)}
                />
                <RetireBowlerComponent ref={retireBowlerRef} />
                <ChangeTargetRuns
                  ref={changeTargetRunsRef}
                  setIsLoaded={(data) => setIsLoaded(data)}
                />
              </View>
            </ScrollView>
          </View>
          <HStack px={13} py={10} gap={13} alignItems="center">
            <SubmitButton
              title={t("END_MATCH")}
              onPress={onClickEndMatch}
              pressableStyle={{
                flex: 1,
                borderWidth: 1,
                borderRadius: 150,
                paddingVertical: 12,
                borderColor: newDesignColors.orange,
                backgroundColor: newDesignColors.white,
              }}
              textStyle={{ color: newDesignColors.orange }}
              textVariant="mediumText12Orange"
            />

            <SubmitButton
              title={t("SAVE_CAMEL_CASE")}
              onPress={() => navigation.goBack()}
              pressableStyle={{
                flex: 1,
                borderWidth: 1,
                borderRadius: 150,
                paddingVertical: 12,
                borderColor: newDesignColors.primaryColor,
              }}
            />
          </HStack>
        </View>
      }
    />
  );
};
