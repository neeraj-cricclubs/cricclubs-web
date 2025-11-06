import {
  HStack,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { RouteProp, useFocusEffect } from "@react-navigation/native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { InteractionManager, Linking, Platform } from "react-native";
import { useSelector } from "react-redux";
import {
  fetchClubsListThunk,
  fetchSchedulesThunk,
  fetchSeriesList,
} from "../../api/thunks/liveScoringThunk";
import { streamingBalanceThunk } from "../../api/thunks/streamingBalanceThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../components/ActionSheetComponent";
import { BgLoader } from "../../components/BgLoader";
import { CheckBox } from "../../components/CheckBox";
import { ConditionalRender } from "../../components/ConditionalRender";
import { FloatingInput } from "../../components/FloatingInput";
import { HtmlEntitiesText } from "../../components/HtmlEntitiesText";
import { InfoModal } from "../../components/InfoModal";
import { LiveScoringDropdownComponent } from "../../components/LiveScoringDropdownComponent";
import { LiveScoringFilterComponent } from "../../components/LiveScoringFilterComponent";
import { LiveScoringMatchListComponent } from "../../components/LiveScoringMatchListComponent";
import { LiveScoringSectionHeaderComponent } from "../../components/LiveScoringSectionHeaderComponent";
import LoaderComponent from "../../components/LoaderComponent";
import ModalComponent from "../../components/ModalComponent";
import { Mode } from "../../interfaces/commonInterfaces";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { AppStackParamList } from "../../routes/AppStack";
import { getIsConnected, getStreamBalanceCount } from "../../store/selector";
import {
  Club,
  FixtureDetails,
  MatchesReadyToStart,
  MyMatch,
  OtherInprogressMatch,
  Schedule,
  SeriesList,
  setIsClubAlreadyFetched,
  storeClubDetails,
} from "../../store/slices/liveScoringSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { customEvent } from "../../utils/analytics/analytics";
import {
  initLinkNinjaCaster,
  initResumeScoring,
  initResumeStreaming,
  initScoringChangeLeague,
  initScoringSelectUpcomingGame,
  initScoringTakeover,
  initStreamingChangeLeague,
  initStreamingSelectUpcomingGame,
  initStreamingTakeover,
  ncEventCreateSuccessful,
  ncEventCreateUnsuccessful,
  ncLinkedEventCreateSuccessful,
  ncLinkedEventCreateUnsuccessful,
} from "../../utils/analytics/analyticsEvents";
import { hideStreamingBalance } from "../../utils/customAppUtils";
import {
  getActionSheetItems,
  requestPermissions,
  streamingController,
  StreamOptionProps,
} from "../../utils/liveMatchUtils";
import {
  getStoredValueForKey,
  storeValueForKey,
} from "../../utils/LocalStorage";
import {
  glDispatch,
  glUnwrapResult,
  useGlSelector,
} from "../../utils/perf-improvement/gl-redux/gl-redux";
import {
  LIVE_GAMES,
  PICK_FROM_WHERE_YOU_LEFT,
  SOMETHING_WRONG,
  UPCOMING_GAMES,
} from "../../utils/strings";

interface LiveScoringScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<{ params: { selectedLeague: Club; type: Mode } }, "params">;
}

interface ApiResponse {
  data: any;
  errorMessage: string;
  errorCode: string;
  rootCause: any;
  responseState: boolean;
}

export interface MoreOptions {
  [PICK_FROM_WHERE_YOU_LEFT]: boolean;
  [UPCOMING_GAMES]: boolean;
  [LIVE_GAMES]: boolean;
}

export const LiveScoringScreen = ({
  navigation,
  route,
}: LiveScoringScreenProps<"liveScoringScreen">) => {
  const { t } = useTranslation();

  const isClubAlreadyFetched = useGlSelector(
    (state: ReducerState) => state.liveScoring.isClubAlreadyFetched
  );

  const { type } = route.params ?? {};

  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [localSchedules, setLocalSchedules] = useState<Schedule | undefined>();
  const [isMoreClicked, setIsMoreClicked] = useState<MoreOptions>({
    [PICK_FROM_WHERE_YOU_LEFT]: false,
    [UPCOMING_GAMES]: false,
    [LIVE_GAMES]: false,
  });
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<MyMatch>();
  const [selectedSection, setSelectedSection] = useState(
    PICK_FROM_WHERE_YOU_LEFT
  );
  const isConnected = useSelector(getIsConnected);

  const [openDeviceIdModal, setOpenDevideIdModal] = useState(false);
  const [openRecordingPathModal, setOpenRecordingPathModal] = useState<{
    open: boolean;
    props: StreamOptionProps;
  }>({
    open: false,
    props: {},
  });
  const [showBgLoader, setShowBgLoader] = useState(false);
  const [
    openStreamNinjaCasterConfirmationModal,
    setOpenStreamNinjaCasterConfirmationModal,
  ] = useState<{
    open: boolean;
    props: StreamOptionProps;
  }>({ open: false, props: {} });
  const [ninjaCasterApiResponse, setNinjaCasterApiResponse] = useState<{
    open: boolean;
    res?: ApiResponse;
    loading: boolean;
  }>({
    open: false,
    res: undefined,
    loading: false,
  });
  const [openZeroStreamingBalanceModal, setOpenZeroStreamingBalanceModal] =
    useState(false);
  const [openStreamingFailureModal, setOpenStreamingFailureModal] = useState({
    open: false,
    message: "",
  });
  const [showNinjaCasterInfoModal, setShowNinjaCasterInfoModal] = useState({
    open: false,
    props: {},
  });
  const [isDontShowAgainChecked, setIsDontShowAgainChecked] = useState(false);

  const [deviceId, setDeviceId] = useState<string>();
  const initialRender = useRef(true);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const matchActionsSheetRef = useRef<ActionSheetComponentRefProps>(null);

  const streamBalance = useSelector(getStreamBalanceCount);
  const schedulesData = useGlSelector(
    (state: ReducerState) => state.liveScoring.schedules
  );

  // Use global selectedLeague state instead of local liveScoring state
  // const selectedLeagueDetails = useSelector(getSelectedLeague);

  // Keep local selectedClub for backward compatibility
  const selectedLeagueDetails = useGlSelector(
    (state: ReducerState) => state.liveScoring.selectedClub
  );

  const clubs = useGlSelector(
    (state: ReducerState) => state.liveScoring.clubsList
  );

  const clubsData = useMemo(
    () => clubs?.filter((item) => item?.role === "Playing"),
    [clubs]
  );

  const getSchedules = async ({ clubId }) => {
    const [response, _] = await Promise.all([
      glUnwrapResult(
        await glDispatch(
          fetchSchedulesThunk({
            clubId,
            type,
          })
        )
      ),
      glDispatch(
        fetchSeriesList({
          clubId,
        })
      ),
    ]);

    setLocalSchedules(response?.data);
  };

  const getDataHandler = useCallback(
    async (clubId?: Number) => {
      if (isConnected) {
        initialRender.current && setIsLoading(true);

        const res = glUnwrapResult(await glDispatch(fetchClubsListThunk({})));

        const clubsList = res?.data?.filter((item) => item?.role === "Playing");

        const checkClubIdExists = clubsList?.some(
          (club) => club?.clubId === clubId
        );

        if (clubsList?.length > 0 || clubId) {
          await getSchedules({
            clubId: checkClubIdExists ? clubId : clubsList?.[0]?.clubId,
          });

          type === "streaming" && (await getStreamBalanceCountHandler());
        }

        if (!clubId || !checkClubIdExists) {
          glDispatch(storeClubDetails(clubsList?.[0]));
        }
      }

      setIsLoading(false);
      initialRender.current = false;
    },
    [isConnected]
  );

  const actionSheetItems = useMemo(
    () =>
      getActionSheetItems({
        type,
        navigation,
        streamBalance,
        viewType: type,
        mutate: () => getDataHandler(selectedLeagueDetails?.clubId),
        matchType: selectedSection,
        selectedFixture: selectedMatch,
        onClose: () => setShowActionSheet(false),
        callback: (props) => {
          if (props?.started) {
            setOpenRecordingPathModal({ open: true, props });
          } else {
            if (!hideStreamingBalance && (streamBalance ?? 0) <= 0) {
              setOpenZeroStreamingBalanceModal(true);
            } else {
              const ignoreNinjaCasterInfo = getStoredValueForKey(
                "ignoreNinjaCasterInfo"
              );

              if (!ignoreNinjaCasterInfo) {
                setShowNinjaCasterInfoModal({ open: true, props });
              } else {
                setOpenRecordingPathModal({ open: true, props });
              }
            }
          }
        },
        onClickNinjaCasterCallback: (props) => {
          if (props.started)
            setOpenStreamNinjaCasterConfirmationModal({ open: true, props });
          else {
            if (!hideStreamingBalance && (streamBalance ?? 0) <= 0) {
              setOpenZeroStreamingBalanceModal(true);
            } else {
              customEvent({
                event: "init_link_ninja_caster",
                payload: { ...initLinkNinjaCaster },
              });
              setOpenStreamNinjaCasterConfirmationModal({ open: false, props });
              setOpenDevideIdModal(true);
            }
          }
        },
      }),
    [
      type,
      navigation,
      streamBalance,
      selectedSection,
      selectedMatch,
      selectedLeagueDetails,
    ]
  );

  const openMatchActionsSheetHandler = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    InteractionManager.runAfterInteractions(() => {
      timeoutRef.current = setTimeout(() => {
        matchActionsSheetRef.current?.open();
      }, 100);
    });
  };

  const pullToRefresh = async () => {
    setRefreshing(true);

    const response = glUnwrapResult(
      await glDispatch(
        fetchSchedulesThunk({
          // clubId: selectedLeague?.clubId,
          clubId: selectedLeagueDetails?.clubId ?? clubsData?.[0]?.clubId,
          type,
        })
      )
    );
    setLocalSchedules(response?.data);

    setRefreshing(false);
  };

  const applyFilter = ({
    dateString,
    series,
  }: {
    dateString: string;
    series: SeriesList;
  }) => {
    if (!dateString && !series) {
      setLocalSchedules(schedulesData);
      return;
    }

    const convertDateToMMDDYYYY = (date) => {
      const [day, month, year] = date.split("/");
      return `${month}/${day}/${year}`;
    };

    const formattedTargetDate = dateString && convertDateToMMDDYYYY(dateString);

    const filteredData: Schedule =
      type === "scoring"
        ? {
            upcomingSessions: [],
            inProgressSessions: [],
            othersInProgressSessions: [],
            myMatches: [],
            otherInprogressMatches: [],
            matchesReadyToStart: [],
            message: schedulesData?.message || "",
            canUpdate: schedulesData?.canUpdate || 0,
          }
        : {
            myStreams: [],
            otherInprogressStreams: [],
            readyToStream: [],
            message: schedulesData?.message || "",
            canUpdate: schedulesData?.canUpdate || 0,
          };

    Object.keys(schedulesData || {}).forEach((key) => {
      const matches = schedulesData?.[key];

      if (Array.isArray(matches)) {
        if (formattedTargetDate && series) {
          filteredData[key] = matches.filter(
            (match: any) =>
              match?.date &&
              formattedTargetDate &&
              match?.date === formattedTargetDate &&
              match?.seriesName &&
              series &&
              match?.seriesName === series?.seriesName
          );
        } else if (formattedTargetDate) {
          filteredData[key] = matches.filter(
            (match: any) =>
              match?.date &&
              formattedTargetDate &&
              match?.date === formattedTargetDate
          );
        } else if (series) {
          filteredData[key] = matches.filter(
            (match: any) =>
              match?.seriesName &&
              series &&
              match?.seriesName === series?.seriesName
          );
        }
      }
    });

    setLocalSchedules(filteredData);
  };

  // glRedux note: Keep the streaming on Redux itself for now
  const getStreamBalanceCountHandler = async () => {
    await dispatch(streamingBalanceThunk({}));
  };

  const containsError = (errorMessage: string) => {
    const arr = ["Error", "error", "Exception", "exception"];
    for (let i = 0; i < arr.length; i++) {
      if (errorMessage.includes(arr[i])) {
        return true;
      }
    }
    return false;
  };

  const streamingFailureModalCloseHandler = () => {
    setOpenStreamingFailureModal({ open: false, message: "" });
  };

  const fail_modal_response = (response) => {
    if (response.errorMessage && !containsError(response.errorMessage)) {
      // this.failMessageAlert('Error!', response.errorMessage);
      setOpenStreamingFailureModal({
        open: true,
        message: response.errorMessage,
      });
    } else if (response.errorMessage) {
      let tempMessage = SOMETHING_WRONG;
      if (response.errorMessage && response.errorMessage.includes("Error ID")) {
        let tempArr = response.errorMessage.split(",");
        if (tempArr && tempArr.length > 1) {
          tempMessage = tempMessage + tempArr[0];
        }
      }
      setOpenStreamingFailureModal({
        open: true,
        message: tempMessage,
      });
    }
  };

  const openStreaminHandler = useCallback(
    async (save?: boolean) => {
      setOpenRecordingPathModal((prev) => ({ ...prev, open: false }));
      let path;
      if (save) {
        let fileName = null;
        if (selectedMatch?.teamOneName && selectedMatch?.teamTwoName) {
          fileName =
            selectedMatch?.teamOneName.replace(" ", "-") +
            "-" +
            selectedMatch?.teamTwoName.replace(" ", "-");
        } else if (selectedMatch?.clubId && selectedMatch?.fixtureId) {
          fileName = selectedMatch?.clubId + "_" + selectedMatch?.fixtureId;
        }
        fileName = fileName + "_" + new Date().getTime();
        path = `${fileName}.mp4`;
      }

      await requestPermissions({
        ...openRecordingPathModal.props,
        path,
        setLoading: setIsLoading,
        streamError: fail_modal_response,
        youtubePublicUrl: selectedMatch?.youtubePublicUrl,
      });
    },
    [openRecordingPathModal, streamBalance]
  );

  const streamNinjaCasterConfirmationCloseHandler = useCallback(() => {
    setOpenStreamNinjaCasterConfirmationModal((prev) => ({
      ...prev,
      open: false,
    }));
  }, []);

  const devideIdModalCloseHandler = useCallback(() => {
    setOpenDevideIdModal(false);
  }, []);

  const ninjaCasterApiResponseModalCloseHandler = useCallback(() => {
    setNinjaCasterApiResponse({ open: false, res: undefined, loading: false });
  }, []);

  const openRecordingPathModalCloseHandler = useCallback(() => {
    setOpenRecordingPathModal((prev) => ({ ...prev, open: false }));
  }, []);

  const zeroStreamingBalanceModalCloseHandler = useCallback(() => {
    setOpenZeroStreamingBalanceModal(false);
  }, []);

  const ninjaCasterStreamHandler = useCallback(async () => {
    if ((deviceId?.toString()?.length ?? 0) > 0) {
      let response;
      setOpenDevideIdModal(false);
      setShowBgLoader(true);
      storeValueForKey("deviceId", String(deviceId));
      if (
        openStreamNinjaCasterConfirmationModal?.props?.started &&
        !openStreamNinjaCasterConfirmationModal?.props?.isLiveGame
      ) {
        response = await streamingController.continueLiveStreamDetails(
          selectedMatch ?? {},
          deviceId
        );

        if (response?.responseState) {
          customEvent({
            event: "nc_event_create_successful",
            payload: { ...ncEventCreateSuccessful },
          });
        } else {
          customEvent({
            event: "nc_event_create_unsuccessful",
            payload: { ...ncEventCreateUnsuccessful },
          });
        }
      } else {
        response = await streamingController.getLiveStreamDetails(
          selectedMatch ?? {},
          deviceId
        );

        if (response?.responseState) {
          customEvent({
            event: "nc_linked_event_create_successful",
            payload: { ...ncLinkedEventCreateSuccessful },
          });
        } else {
          customEvent({
            event: "nc_linked_event_create_unsuccessful",
            payload: { ...ncLinkedEventCreateUnsuccessful },
          });
        }
      }
      await pullToRefresh();
      setShowBgLoader(false);
      setNinjaCasterApiResponse((prev) => ({
        ...prev,
        open: true,
        loading: false,
        res: response,
      }));
    }
  }, [selectedMatch, deviceId, openStreamNinjaCasterConfirmationModal]);

  const getDeviceIdHandler = useCallback(async () => {
    const data = await getStoredValueForKey("deviceId");
    if (data) setDeviceId(data);
  }, []);

  const onChangeClubHandler = async (league: Club) => {
    if (league?.clubId !== selectedLeagueDetails?.clubId) {
      setIsLoading(true);

      if (type === "streaming") {
        customEvent({
          event: "init_streaming_change_league",
          payload: { ...initStreamingChangeLeague, league: league?.clubName },
        });
      } else {
        customEvent({
          event: "init_scoring_change_league",
          payload: { ...initScoringChangeLeague, league: league?.clubName },
        });
      }

      // Update both global and local state
      // dispatch(setSelectedLeague(league));
      storeValueForKey("clubId", JSON.stringify(league));
      glDispatch(storeClubDetails(league));
      await getSchedules({ clubId: league?.clubId });
      setIsLoading(false);
    }
  };

  const closeNinjaCasterInfoModalHandler = () => {
    setShowNinjaCasterInfoModal({ open: false, props: {} });
  };

  useEffect(() => {
    type === "streaming" && getDeviceIdHandler();
  }, []);

  useFocusEffect(
    useCallback(() => {
      (() => {
        const storedClubId = getStoredValueForKey("clubId");

        // if (selectedLeagueDetails?.clubId !== storedClubId?.clubId) {
        //   storeValueForKey("clubId", JSON.stringify(selectedLeagueDetails));
        // }

        if (!isClubAlreadyFetched) {
          if (storedClubId && storedClubId !== "") {
            glDispatch(storeClubDetails(storedClubId));
          }
          glDispatch(setIsClubAlreadyFetched(true));
        }

        getDataHandler(storedClubId?.clubId);
        // dispatch(setSelectedFixtureInStore(undefined));
      })();
    }, [])
  );

  return (
    <ConditionalRender
      condition={isLoading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <View flex={1} bg={newDesignColors.backgroundColor}>
          <HStack pt={10} px={13} zIndex={9999}>
            <LiveScoringDropdownComponent
              data={clubsData}
              selectedLeague={selectedLeagueDetails ?? clubsData?.[0]}
              selectedItem={onChangeClubHandler}
            />
            <LiveScoringFilterComponent
              isDisabled={
                schedulesData?.myMatches?.length === 0 &&
                schedulesData?.matchesReadyToStart?.length === 0 &&
                schedulesData?.otherInprogressMatches?.length === 0
              }
              onClickSave={applyFilter}
            />
          </HStack>

          {(localSchedules?.myMatches?.length === 0 &&
            localSchedules?.matchesReadyToStart?.length === 0 &&
            localSchedules?.otherInprogressMatches?.length === 0) ||
          (localSchedules?.myStreams?.length === 0 &&
            localSchedules?.readyToStream?.length === 0 &&
            localSchedules?.otherInprogressStreams?.length === 0) ? (
            <ScrollView
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={pullToRefresh}
                  colors={[newDesignColors.primaryColor]}
                />
              }
              contentContainerStyle={{
                flex: 1,
                marginHorizontal: 13,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Image
                w={237}
                h={218}
                alt=""
                source={require("../../../assets/icons/empltyScreenLogo.png")}
              />
              <HtmlEntitiesText
                style={{ marginTop: 20, textAlign: "center" }}
                variant="textMediumSemiBold"
                text={`${t(
                  type === "streaming"
                    ? "THERE_ARE_NOT_ANY_MATCHES_AVAILABLE_FOR_STREAMING"
                    : "THERE_ARE_NOT_ANY_MATCHES_AVAILABLE_FOR_SCORING"
                )} ${selectedLeagueDetails?.clubName}.`}
              />
            </ScrollView>
          ) : (
            <ScrollView
              flex={1}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={pullToRefresh}
                  colors={[newDesignColors.primaryColor]}
                />
              }
            >
              {localSchedules && (
                <View mb={40}>
                  {/* Scoring */}

                  {localSchedules?.myMatches?.length > 0 && (
                    <View>
                      <LiveScoringSectionHeaderComponent
                        title={t("PICK_FROM_WHERE_YOU_LEFT")}
                        isMoreClicked={
                          isMoreClicked?.[PICK_FROM_WHERE_YOU_LEFT]
                        }
                        hideViewMore={
                          localSchedules?.myMatches?.length == 1 ? true : false
                        }
                        onPress={() => {
                          setIsMoreClicked((prev) => ({
                            ...prev,
                            [PICK_FROM_WHERE_YOU_LEFT]:
                              !prev[PICK_FROM_WHERE_YOU_LEFT],
                          }));
                        }}
                      />
                      <LiveScoringMatchListComponent<MyMatch>
                        matches={localSchedules?.myMatches}
                        isMoreClicked={
                          isMoreClicked?.[PICK_FROM_WHERE_YOU_LEFT]
                        }
                        selectedMatch={(matchDetails) => {
                          customEvent({
                            event: "init_resume_scoring",
                            payload: {
                              ...initResumeScoring,
                            },
                          });

                          openMatchActionsSheetHandler();
                          setSelectedMatch(matchDetails);
                          setSelectedSection(PICK_FROM_WHERE_YOU_LEFT);
                        }}
                      />
                    </View>
                  )}
                  {localSchedules?.matchesReadyToStart?.length > 0 && (
                    <View>
                      <LiveScoringSectionHeaderComponent
                        title={t("UPCOMING_GAMES")}
                        isMoreClicked={isMoreClicked?.[UPCOMING_GAMES]}
                        hideViewMore={
                          localSchedules?.matchesReadyToStart?.length == 1
                            ? true
                            : false
                        }
                        onPress={() => {
                          setIsMoreClicked((prev) => ({
                            ...prev,
                            [UPCOMING_GAMES]: !prev[UPCOMING_GAMES],
                          }));
                        }}
                      />
                      <LiveScoringMatchListComponent<MatchesReadyToStart>
                        matches={localSchedules?.matchesReadyToStart}
                        isMoreClicked={isMoreClicked?.[UPCOMING_GAMES]}
                        matchType={UPCOMING_GAMES}
                        selectedMatch={(matchDetails) => {
                          customEvent({
                            event: "init_scoring_select_upcoming_game",
                            payload: {
                              ...initScoringSelectUpcomingGame,
                            },
                          });

                          openMatchActionsSheetHandler();
                          setSelectedMatch(matchDetails);
                          setSelectedSection(UPCOMING_GAMES);
                        }}
                      />
                    </View>
                  )}
                  {localSchedules?.otherInprogressMatches?.length > 0 && (
                    <View>
                      <LiveScoringSectionHeaderComponent
                        title={t("LIVE_GAMES")}
                        isMoreClicked={isMoreClicked?.[LIVE_GAMES]}
                        hideViewMore={
                          localSchedules?.otherInprogressMatches?.length == 1
                            ? true
                            : false
                        }
                        onPress={() => {
                          setIsMoreClicked((prev) => ({
                            ...prev,
                            [LIVE_GAMES]: !prev[LIVE_GAMES],
                          }));
                        }}
                      />
                      <LiveScoringMatchListComponent<OtherInprogressMatch>
                        matches={localSchedules?.otherInprogressMatches}
                        isMoreClicked={isMoreClicked?.[LIVE_GAMES]}
                        matchType={LIVE_GAMES}
                        selectedMatch={(matchDetails) => {
                          customEvent({
                            event: "init_scoring_takeover",
                            payload: {
                              ...initScoringTakeover,
                            },
                          });

                          openMatchActionsSheetHandler();
                          setSelectedMatch(matchDetails);
                          setSelectedSection(LIVE_GAMES);
                        }}
                      />
                    </View>
                  )}

                  {/* streaming */}

                  {localSchedules?.myStreams?.length > 0 && (
                    <View>
                      <LiveScoringSectionHeaderComponent
                        title={t("PICK_FROM_WHERE_YOU_LEFT")}
                        isMoreClicked={
                          isMoreClicked?.[PICK_FROM_WHERE_YOU_LEFT]
                        }
                        hideViewMore={
                          localSchedules?.myStreams?.length == 1 ? true : false
                        }
                        onPress={() => {
                          setIsMoreClicked((prev) => ({
                            ...prev,
                            [PICK_FROM_WHERE_YOU_LEFT]:
                              !prev[PICK_FROM_WHERE_YOU_LEFT],
                          }));
                        }}
                      />
                      <LiveScoringMatchListComponent<FixtureDetails>
                        matches={localSchedules?.myStreams}
                        isMoreClicked={
                          isMoreClicked?.[PICK_FROM_WHERE_YOU_LEFT]
                        }
                        selectedMatch={(matchDetails) => {
                          customEvent({
                            event: "init_resume_streaming",
                            payload: {
                              ...initResumeStreaming,
                            },
                          });

                          openMatchActionsSheetHandler();
                          setSelectedMatch(matchDetails);
                          setSelectedSection(PICK_FROM_WHERE_YOU_LEFT);
                        }}
                      />
                    </View>
                  )}
                  {localSchedules?.readyToStream?.length > 0 && (
                    <View>
                      <LiveScoringSectionHeaderComponent
                        title={t("UPCOMING_STREAMS")}
                        isMoreClicked={isMoreClicked?.[UPCOMING_GAMES]}
                        hideViewMore={
                          localSchedules?.readyToStream?.length == 1
                            ? true
                            : false
                        }
                        onPress={() => {
                          setIsMoreClicked((prev) => ({
                            ...prev,
                            [UPCOMING_GAMES]: !prev[UPCOMING_GAMES],
                          }));
                        }}
                      />
                      <LiveScoringMatchListComponent
                        matches={localSchedules?.readyToStream}
                        isMoreClicked={isMoreClicked?.[UPCOMING_GAMES]}
                        matchType={UPCOMING_GAMES}
                        selectedMatch={(matchDetails) => {
                          customEvent({
                            event: "init_streaming_select_upcoming_game",
                            payload: {
                              ...initStreamingSelectUpcomingGame,
                            },
                          });

                          openMatchActionsSheetHandler();
                          setSelectedMatch(matchDetails);
                          setSelectedSection(UPCOMING_GAMES);
                        }}
                      />
                    </View>
                  )}
                  {localSchedules?.otherInprogressStreams?.length > 0 && (
                    <View>
                      <LiveScoringSectionHeaderComponent
                        title={t("LIVE_STREAMS")}
                        isMoreClicked={isMoreClicked?.[LIVE_GAMES]}
                        hideViewMore={
                          localSchedules?.otherInprogressStreams?.length == 1
                            ? true
                            : false
                        }
                        onPress={() => {
                          setIsMoreClicked((prev) => ({
                            ...prev,
                            [LIVE_GAMES]: !prev[LIVE_GAMES],
                          }));
                        }}
                      />
                      <LiveScoringMatchListComponent<FixtureDetails>
                        matches={localSchedules?.otherInprogressStreams}
                        isMoreClicked={isMoreClicked?.[LIVE_GAMES]}
                        matchType={LIVE_GAMES}
                        selectedMatch={(matchDetails) => {
                          customEvent({
                            event: "init_streaming_takeover",
                            payload: {
                              ...initStreamingTakeover,
                            },
                          });

                          openMatchActionsSheetHandler();
                          setSelectedMatch(matchDetails);
                          setSelectedSection(LIVE_GAMES);
                        }}
                      />
                    </View>
                  )}
                </View>
              )}
              <ActionSheetComponent
                // showActionSheet={showActionSheet}
                // handleClose={toggleActionSheet}
                actionSheetItems={actionSheetItems?.[selectedSection]}
                ref={matchActionsSheetRef}
              />
            </ScrollView>
          )}

          {openRecordingPathModal.open && (
            <ModalComponent
              showModal={openRecordingPathModal.open}
              rightButtonTitle={t("YES")}
              leftButtonTitle={t("NO")}
              contentStyle={{ width: "70%" }}
              onClose={openRecordingPathModalCloseHandler}
              onClickCancel={() => openStreaminHandler(false)}
              onClickOk={() => openStreaminHandler(true)}
              headerTitle={t("CONFIRM")}
            >
              <Text variant="textSemiBold13DotColor" lineHeight={23}>
                {t("SAVE_RECORDING")}
              </Text>
            </ModalComponent>
          )}

          {openStreamNinjaCasterConfirmationModal && (
            <ModalComponent
              showModal={openStreamNinjaCasterConfirmationModal.open}
              rightButtonTitle={t("YES")}
              leftButtonTitle={t("CANCEL")}
              contentStyle={{ width: "70%" }}
              onClose={streamNinjaCasterConfirmationCloseHandler}
              onClickCancel={streamNinjaCasterConfirmationCloseHandler}
              onClickOk={() => {
                streamNinjaCasterConfirmationCloseHandler();
                setOpenDevideIdModal(true);
              }}
              headerTitle={t("CONFIRM")}
            >
              <Text variant="textSemiBold13DotColor" lineHeight={23}>
                {t("PROCEED_WITH_THE_NINJA_CASTER_MOBILE_STREAM")}
              </Text>
            </ModalComponent>
          )}

          {openDeviceIdModal && (
            <ModalComponent
              showModal={openDeviceIdModal}
              rightButtonTitle={t("SAVE_CAMEL_CASE")}
              leftButtonTitle={t("CANCEL")}
              contentStyle={{ width: "70%" }}
              onClose={devideIdModalCloseHandler}
              onClickCancel={devideIdModalCloseHandler}
              onClickOk={ninjaCasterStreamHandler}
              headerTitle={t("NINJA_CASTER")}
              showHeaderDivider={true}
            >
              <Text mt={24} variant="regularText11DotColor">
                {t("ENTER_THE_NINJA_CASTER_DEVICE_ID")}
              </Text>

              <FloatingInput
                label={t("PLEASE_ENTER_DEVICE_ID")}
                required={true}
                showEditIcon={false}
                onChange={setDeviceId}
                contentStyle={{ marginVertical: 15 }}
                value={deviceId ? `${deviceId}` : ""}
              />
              <Text mb={10} variant="regularText11DotColor">
                {t("CLICK_ON_HAMBURGER")}
              </Text>
              <HStack flexWrap="wrap" alignItems="center">
                <Text variant="regularText11DotColor">
                  {t("HAVE_NOT_HEARD_ABOUT_NINJA_CASTER")}
                </Text>
                <Pressable
                  onPress={() => {
                    Linking.openURL("https://www.ninjacaster.com");
                  }}
                >
                  <Text variant="cardTextPrimary">{` ${t(
                    "CLICK_HERE"
                  )} `}</Text>
                </Pressable>
                <Text variant="regularText11DotColor">to know more?</Text>
              </HStack>
            </ModalComponent>
          )}

          {showBgLoader && <BgLoader />}

          {ninjaCasterApiResponse.open && (
            <ModalComponent
              showModal={ninjaCasterApiResponse.open}
              rightButtonTitle={t("OK")}
              disableCancelButton={true}
              contentStyle={{
                width: "70%",
              }}
              onClickCancel={ninjaCasterApiResponseModalCloseHandler}
              onClickOk={ninjaCasterApiResponseModalCloseHandler}
              onClose={ninjaCasterApiResponseModalCloseHandler}
              headerTitle={
                ninjaCasterApiResponse?.res?.data ? t("SUCCESS") : t("ERROR")
              }
            >
              <Text variant="textSemiBold13DotColor" lineHeight={23}>
                {ninjaCasterApiResponse?.res?.data
                  ? "The Ninja Caster device is linked successfully. Please start the live streaming from the Ninja Caster."
                  : ninjaCasterApiResponse?.res?.errorMessage}
              </Text>
            </ModalComponent>
          )}

          {openZeroStreamingBalanceModal && (
            <ModalComponent
              showModal={openZeroStreamingBalanceModal}
              rightButtonTitle={t("BUY")}
              disableCancelButton={true}
              contentStyle={{ width: "70%" }}
              onClickOk={() => {
                zeroStreamingBalanceModalCloseHandler();
                navigation.navigate("LiveStreamingBalanceScreen");
              }}
              onClose={zeroStreamingBalanceModalCloseHandler}
            >
              <VStack mt={25} alignItems="center">
                <Image
                  w={49}
                  h={49}
                  alt=""
                  source={require("../../../assets/icons/info.png")}
                />
                <Text mt={10} variant="textSemiBold13DotColor" lineHeight={23}>
                  {t("STREAMING_BALANCE_IS_ZERO")}
                </Text>
              </VStack>
            </ModalComponent>
          )}

          {showNinjaCasterInfoModal?.open && (
            <ModalComponent
              showModal={showNinjaCasterInfoModal?.open}
              rightButtonTitle={t("NINJA_MODAL_BUTTON_CONTINUE")}
              leftButtonTitle={t("NINJA_MODAL_BUTTON_KNOW_MORE")}
              contentStyle={{ width: "95%" }}
              headerTitle={t("NINJA_MODAL_TITLE")}
              onClickOk={() => {
                closeNinjaCasterInfoModalHandler();
                setOpenRecordingPathModal({
                  open: true,
                  props: showNinjaCasterInfoModal?.props,
                });
              }}
              onClickCancel={() => {
                closeNinjaCasterInfoModalHandler();
                Linking?.openURL("https://www.ninjacaster.com");
              }}
              onClose={closeNinjaCasterInfoModalHandler}
              renderBelowModalFooter={
                <View px={13}>
                  <CheckBox
                    label={t("NINJA_MODAL_DONT_SHOW_AGAIN")}
                    labelStyle={{ marginLeft: 7 }}
                    onPress={(value) => {
                      setIsDontShowAgainChecked(value);
                      storeValueForKey("ignoreNinjaCasterInfo", String(value));
                    }}
                    checked={isDontShowAgainChecked}
                  />
                </View>
              }
            >
              <Text
                my={10}
                variant="semiBoldText12Black"
                lineHeight={20}
                textAlign="center"
              >
                {t("NINJA_MODAL_SUBTITLE")}
              </Text>

              <VStack gap={10}>
                {[
                  t("NINJA_MODAL_BULLET_1"),
                  t("NINJA_MODAL_BULLET_2"),
                  t("NINJA_MODAL_BULLET_3"),
                ]?.map((item) => (
                  <HStack alignItems="center" gap={10}>
                    <Image
                      source={require("../../../assets/icons/tickGreen.png")}
                      h={13}
                      w={15}
                      alt=""
                    />
                    <Text variant="semiBoldText12Black">{item}</Text>
                  </HStack>
                ))}
              </VStack>
            </ModalComponent>
          )}

          {openStreamingFailureModal?.open && (
            <InfoModal
              showModal={openStreamingFailureModal?.open}
              description={openStreamingFailureModal?.message}
              onClose={streamingFailureModalCloseHandler}
              onClickOk={streamingFailureModalCloseHandler}
              headerTitle={t("OOPS")}
            />
          )}
        </View>
      }
    />
  );
};
