import {
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import {
  NavigationProp,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Animated, Linking, Platform, Share } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";
import { useSelector } from "react-redux";
import YouTube from "react-youtube";
import {
  deleteScoreCardThunk,
  dlParScoreBallByBallThunk,
  getBallByBallThunk,
  getMatchHeadersInfoThunk,
  getMatchInfoThunk,
} from "../../api/thunks/scoreCardsThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../components/ActionSheetComponent";
import { AdBanner } from "../../components/AdComponent/AdBanner";
import { CancelButton } from "../../components/CancelButton";
import { ConditionalRender } from "../../components/ConditionalRender";
import { DeleteButton } from "../../components/DeleteButton";
import { FixtureCardComponent } from "../../components/FixtureCardComponent";
import LoaderComponent from "../../components/LoaderComponent";
import ModalComponent from "../../components/ModalComponent";
import { SubmitButton } from "../../components/SubmitButton";
import { SwiperTabs } from "../../components/SwiperTabs";
import { ScoreCardController } from "../../controllers/ScoreCardController";
import { AppStackParamList } from "../../routes/AppStack";
import {
  getBallByBall,
  getGalleryImages,
  getMatchInfo,
  getMatchInfoHeaders,
  getSelectedMatch,
  getSkipLogin,
  getUserLoginDetails,
} from "../../store/selector";
import { clearAnalyticsData } from "../../store/slices/analyticsSlice";
import { setSelectedLeague } from "../../store/slices/leaguesSlice";
import { setScorecardSelectedTab } from "../../store/slices/myMatchesSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  getIdFromYoutubeUrl,
  getObjectKeys,
  handleShare,
  width,
} from "../../utils/common";
import { RESOURCE_URL, stickyFooterAdUnitId } from "../../utils/constants";
import { hideChat, hideSocial } from "../../utils/customAppUtils";
import { HOME_SCREEN } from "../../utils/strings";
import { AnalyticsScreen } from "../AnalyticsScreen";
import { GalleryScreen } from "../GalleryScreen";
import { MvpScreen } from "../MvpScreen";
import { ScoreCardFullScreen } from "../ScoreCardFullScreen";
import { ScoreCardInfoScreen } from "../ScoreCardInfoScreen";
import { ScoreCardLiveScreen } from "../ScoreCardLiveScreen";
import { ScoreCardSummaryScreen } from "../ScoreCardSummaryScreen";

export const ScoreCardScreen = ({ route }) => {
  const { showVideo = false, initialTab } = route.params ?? {};

  const scorecardController = new ScoreCardController();
  const skipLogin = useSelector(getSkipLogin);
  const matchInfo = useSelector(getMatchInfo);
  const ballByBallData = useSelector(getBallByBall);
  const selectedMatch = useSelector(getSelectedMatch);
  const matchInfoHeaders = useSelector(getMatchInfoHeaders);
  const dlParScoreBallByBall = useSelector(
    (state: ReducerState) =>
      state.scoreCardSlice?.[selectedMatch?.matchId]?.data?.dlParScoreBallByBall
  );
  const galleryImages = useSelector(getGalleryImages);
  const loginDetails = useSelector(getUserLoginDetails);

  const isFocused = useIsFocused();
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showDeleteMatchModal, setShowDeleteMatchModal] = useState(false);
  const [showParscoreInfo, setShowParScoreInfo] = useState(false);
  const initialRender = useRef(true);

  const settingsActionSheetRef = useRef<ActionSheetComponentRefProps>();
  const youtubeActionSheetRef = useRef<ActionSheetComponentRefProps>();
  const shareActionSheetRef = useRef<ActionSheetComponentRefProps>();
  const galleryActionSheetRef = useRef<ActionSheetComponentRefProps>();
  const [selectedImagesLength, setSelectedImagesLength] = useState<number>(0);

  const scorecardSelectedTab = useSelector(
    (state: ReducerState) => state.myMatches.scorecardSelectedTab
  );
  // Animated value for flex
  const animatedFlex = useRef(new Animated.Value(0.35)).current;

  const urlArray = useMemo(
    () => matchInfoHeaders?.live_streaming_link?.split(","),
    [matchInfoHeaders]
  );

  const actionSheetItems = useMemo(
    () =>
      urlArray?.map((url, index) => ({
        title: `Part ${index + 1}`,
        action: () => {
          // Perform action with the video URL
          openUrl(url);
        },
        imageSource: "",
      })),
    [urlArray]
  );

  const onPressShare = async () => {
    try {
      await Share.share({
        message: selectedMatch?.live_streaming_link,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const getMatchHeadersInfoHandler = async () => {
    setMounted(true);
    if (initialRender.current && !matchInfo) setLoading(true);
    const [a, b, response] = await Promise.all([
      dispatch(
        getMatchInfoThunk({
          clubId: Number(selectedMatch?.clubId),
          matchId: Number(selectedMatch?.matchId),
        })
      ),

      dispatch(
        getBallByBallThunk({
          clubId: selectedMatch?.clubId ?? 0,
          matchId: selectedMatch?.matchId ?? 0,
        })
      ),
      unwrapResult(
        await dispatch(
          getMatchHeadersInfoThunk({
            clubId: Number(selectedMatch?.clubId),
            matchId: Number(selectedMatch?.matchId),
          })
        )
      ),
    ]);

    setLoading(false);

    if (response?.data) {
      if (
        !["Test", "2X", "100b", "PairCricket"].includes(
          selectedMatch?.seriesType as string
        ) &&
        Number(response?.data?.innings2Total?.overs) > 0 &&
        response?.data?.isComplete == 0
      ) {
        await dispatch(
          dlParScoreBallByBallThunk({
            clubId: Number(selectedMatch?.clubId),
            matchId: Number(selectedMatch?.matchId),
          })
        );
      }
    }

    initialRender.current = false;
  };

  const openSettingsActionSheetHandler = useCallback(() => {
    settingsActionSheetRef.current?.open();
  }, []);

  const settingsActionSheetItems = [
    matchInfo?.canUpdateMatchSummary === 1 && {
      title: t("UPDATE_MATCH_SUMMARY"),
      action: () => {
        dispatch(setSelectedLeague({ clubId: selectedMatch?.clubId } as any));
        navigation.navigate("UpdateMatchSummaryScreen", {
          matchId: matchInfoHeaders?.matchID,
          fixtureId: matchInfo?.fixtureId,
        });
      },
    },
    matchInfo?.canCreateUmpireReport === 1 && {
      title: t("UMPIRE_MATCH_REPORT"),
      action: () => navigation.navigate("UmpireMatchReportScreen"),
    },
    matchInfo?.canCreateCaptainReport === 1 && {
      title: t("CAPTAIN_MATCH_REPORT"),
      action: () => navigation.navigate("CaptainMatchReportScreen"),
    },

    matchInfoHeaders?.canDeleteScoreCard === 1 && {
      title: t("DELETE_MATCH"),
      action: () => setShowDeleteMatchModal(true),
    },

    // matchInfoHeaders?.canDeleteScoreCard === 1 &&
    //   matchInfoHeaders?.live_streaming_link && {
    //     title: "Delete Video",
    //     action: () => console.log("Create Umpire Report"),
    //   },
  ].filter(Boolean);

  const shareActionSheetItems = [
    !hideSocial && {
      title: t("SHARE_AS_A_POST"),
      action: () => {
        let scorecardLink = `${RESOURCE_URL}/viewScorecard.do?&matchId=${
          selectedMatch?.matchId
        }&clubId=${Number(selectedMatch?.clubId)}`;

        navigation.navigate("ManagePostScreen", {
          mode: "Add",
          clubId: `${selectedMatch?.clubId}`,
          matchId: `${selectedMatch?.matchId}`,
          post: `Hey! Check this match between ${matchInfoHeaders?.teamOneName} and ${matchInfoHeaders?.teamTwoName} on CricClubs. <br>Scorecard: <a href="${scorecardLink}" target="_new"> ${scorecardLink} </a>`,
          onSuccess: () =>
            navigation.navigate("HOME_TABS", { screen: HOME_SCREEN }),
        });
      },
      imageSource: "",
    },
    loginDetails &&
      !hideChat && {
        title: t("SHARE_USING_CHAT"),
        action: () => {
          navigation.navigate("ShareWithScreen", {
            selectedMessages: [
              {
                msgType: "TEXT",
                text: `${RESOURCE_URL}/viewScorecard.do?&matchId=${
                  selectedMatch?.matchId
                }&clubId=${Number(selectedMatch?.clubId)}`,
              },
            ],
            shareExternally: true,
          });
        },
        imageSource: "",
      },
    {
      title: t("SHARE_EXTERNALLY"),
      action: () => {
        handleShare({
          title: "Match Scorecard",
          link: `${RESOURCE_URL}/viewScorecard.do?&matchId=${
            selectedMatch?.matchId
          }&clubId=${Number(selectedMatch?.clubId)}`,
        });
      },
      imageSource: "",
    },
  ].filter(Boolean);

  useEffect(() => {
    if (isFocused) {
      getMatchHeadersInfoHandler();
    }
  }, [isFocused]);

  // useEffect(() => {
  //   if (beginAnimation) {
  //     // animateCard(0.25);
  //   } else {
  //     // animateCard(0.35);
  //   }
  // }, [beginAnimation]);

  // useEffect(() => {
  //   dispatch(clearScorecardData({}));
  //   return () => {
  //     dispatch(setBeginAnimation(false));
  //     dispatch(clearScorecardData({}));
  //     dispatch(clearDlParscoreBallByBall({}));
  //   };
  // }, []);

  const handleMatchShare = () => {
    return showVideo ? onPressShare() : shareActionSheetRef.current?.open();
  };

  const openUrl = async (url: string) => {
    const supported = await Linking.canOpenURL(url);

    if (supported) {
      await Linking.openURL(url);
    } else {
      console.log("Error", "Cannot open this URL");
    }
  };

  useEffect(() => {
    dispatch(clearAnalyticsData({}));
  }, []);

  useEffect(() => {
    navigation.setOptions({
      title: `${selectedMatch?.teamOneName} vs ${selectedMatch?.teamTwoName}`,
      onPressShare: handleMatchShare,
    });
  }, [navigation]);

  return (
    <ConditionalRender
      condition={!mounted || loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack flex={1} bg={newDesignColors.backgroundColor}>
          <View flex={1}>
            <SwiperTabs
              Header={
                <VStack mt={10} flex={1}>
                  {showVideo && Platform.OS !== "web" ? (
                    <YoutubePlayer
                      height={238}
                      play={false}
                      videoId={getIdFromYoutubeUrl(
                        selectedMatch?.live_streaming_link
                      )}
                      onChangeState={(event) => {}}
                    />
                  ) : showVideo && Platform.OS === "web" ? (
                    <YouTube
                      videoId={getIdFromYoutubeUrl(
                        selectedMatch?.live_streaming_link
                      )}
                      opts={opts}
                    />
                  ) : (
                    <View flex={1}>
                      <View flex={1}>
                        {matchInfoHeaders && (
                          <FixtureCardComponent
                            item={matchInfoHeaders}
                            onPress={() => {}}
                            overs={matchInfoHeaders?.matchOvers}
                            result={matchInfoHeaders?.result}
                            date={matchInfoHeaders?.matchDate}
                            t1Name={matchInfoHeaders?.teamOneName}
                            t2Name={matchInfoHeaders?.teamTwoName}
                            t1overs={matchInfoHeaders?.innings1Total?.overs}
                            t2overs={matchInfoHeaders?.innings2Total?.overs}
                            t1total={matchInfoHeaders?.innings1Total?.runs}
                            t2total={matchInfoHeaders?.innings2Total?.runs}
                            t1wickets={matchInfoHeaders?.innings1Total?.wickets}
                            t2wickets={matchInfoHeaders?.innings2Total?.wickets}
                            t1_1overs={matchInfoHeaders?.innings1Total?.overs}
                            t1_2overs={
                              matchInfoHeaders?.isFollowOn === 1
                                ? matchInfoHeaders?.innings4Total?.overs
                                : matchInfoHeaders?.innings3Total?.overs
                            }
                            t2_1overs={matchInfoHeaders?.innings2Total?.overs}
                            t2_2overs={
                              matchInfoHeaders?.isFollowOn === 1
                                ? matchInfoHeaders?.innings3Total?.overs
                                : matchInfoHeaders?.innings4Total?.overs
                            }
                            t1_1total={matchInfoHeaders?.innings1Total?.runs}
                            t1_2total={
                              matchInfoHeaders?.isFollowOn === 1
                                ? matchInfoHeaders?.innings4Total?.runs
                                : matchInfoHeaders?.innings3Total?.runs
                            }
                            t2_1total={matchInfoHeaders?.innings2Total?.runs}
                            t2_2total={
                              matchInfoHeaders?.isFollowOn === 1
                                ? matchInfoHeaders?.innings3Total?.runs
                                : matchInfoHeaders?.innings4Total?.runs
                            }
                            groundName={matchInfoHeaders?.location}
                            // time={matchInfo?.timings}
                            time={undefined}
                            isComplete={matchInfoHeaders?.isComplete}
                            seriesName={matchInfo?.seriesName}
                            t1_1wickets={
                              matchInfoHeaders?.innings1Total?.wickets
                            }
                            t1_2wickets={
                              matchInfoHeaders?.isFollowOn === 1
                                ? matchInfoHeaders?.innings4Total?.wickets
                                : matchInfoHeaders?.innings3Total?.wickets
                            }
                            t2_1wickets={
                              matchInfoHeaders?.innings2Total?.wickets
                            }
                            t2_2wickets={
                              matchInfoHeaders?.isFollowOn === 1
                                ? matchInfoHeaders?.innings3Total?.wickets
                                : matchInfoHeaders?.innings4Total?.wickets
                            }
                            t1Logo={matchInfoHeaders?.t1_logo_file_path}
                            t2Logo={matchInfoHeaders?.t2_logo_file_path}
                            lastUpdated={""}
                            showAnimation={true}
                            status={matchInfoHeaders?.status}
                            seriesType={matchInfo?.seriesType}
                            t2RevisedOvers={matchInfoHeaders?.t2RevisedOvers}
                          />
                        )}
                      </View>
                      <HStack
                        alignItems="center"
                        justifyContent="space-between"
                      >
                        <VStack gap={2}>
                          {ballByBallData &&
                            ballByBallData?.innings2Balls &&
                            getObjectKeys(
                              ballByBallData?.innings2Balls?.oversMap
                            ).length > 0 &&
                            matchInfo?.seriesType != "Test" &&
                            !matchInfoHeaders?.isComplete && (
                              <Text ml={13} variant="mediumText12Black">
                                Target :{" "}
                                {scorecardController.displayInning2Target(
                                  ballByBallData
                                )}
                              </Text>
                            )}
                          {dlParScoreBallByBall &&
                          matchInfoHeaders?.isComplete === 0 &&
                          !["Test", "2X", "100b", "PairCricket"].includes(
                            selectedMatch?.seriesType as string
                          ) ? (
                            <HStack ml={16} gap={6} alignItems="center">
                              <Text variant="mediumText12Black">{`${t(
                                "PAR_SCORE"
                              )} : ${dlParScoreBallByBall}`}</Text>
                              <Pressable
                                onPress={() => {
                                  setShowParScoreInfo(true);
                                }}
                              >
                                <Image
                                  w={17}
                                  h={17}
                                  alt=""
                                  source={require("../../../assets/icons/info.png")}
                                />
                              </Pressable>
                            </HStack>
                          ) : (
                            <VStack />
                          )}
                        </VStack>

                        <HStack
                          alignItems="center"
                          justifyContent="flex-end"
                          px={13}
                          gap={10}
                        >
                          {matchInfoHeaders?.live_streaming_link && (
                            <Pressable
                              onPress={() => {
                                if (urlArray?.length === 1) {
                                  openUrl(urlArray[0]);
                                } else {
                                  youtubeActionSheetRef.current?.open();
                                }
                              }}
                            >
                              <Image
                                source={require("../../../assets/icons/youtube_icon.png")}
                                h={40}
                                w={40}
                                alt=""
                              />
                            </Pressable>
                          )}

                          {matchInfoHeaders?.matchDocLinks &&
                            matchInfoHeaders?.matchDocLinks?.length > 0 &&
                            (matchInfoHeaders?.canDeleteScoreCard ||
                              matchInfo?.canCreateCaptainReport == 1 ||
                              matchInfo?.canCreateUmpireReport == 1 ||
                              matchInfo?.canUpdateMatchSummary == 1) && (
                              <Pressable
                                onPress={() => {
                                  navigation.navigate(
                                    "ScorecardDocumentsScreen"
                                  );
                                }}
                              >
                                <Image
                                  source={require("../../../assets/icons/doc_icon.png")}
                                  h={25}
                                  w={25}
                                  alt=""
                                />
                              </Pressable>
                            )}
                          {settingsActionSheetItems?.length > 0 &&
                            !skipLogin && (
                              <Pressable
                                onPress={() => openSettingsActionSheetHandler()}
                              >
                                <Image
                                  source={require("../../../assets/icons/person_setting.png")}
                                  h={25}
                                  w={25}
                                  alt=""
                                />
                              </Pressable>
                            )}
                        </HStack>
                      </HStack>
                    </View>
                  )}
                </VStack>
              }
              tabs={[
                { label: t("INFO"), component: <ScoreCardInfoScreen /> },
                { label: t("SUMMARY"), component: <ScoreCardSummaryScreen /> },
                {
                  label:
                    selectedMatch?.isComplete === 1
                      ? t("COMMENTARY")
                      : t("LIVE"),
                  component: <ScoreCardLiveScreen />,
                },
                { label: t("SCORE_CARD"), component: <ScoreCardFullScreen /> },
                {
                  label: t("ANALYTICS"),
                  component: <AnalyticsScreen />,
                },
                { label: t("MVP"), component: <MvpScreen /> },
                {
                  label: t("GALLERY"),
                  component: (
                    <GalleryScreen
                      ref={galleryActionSheetRef}
                      getSelectedImagesLength={setSelectedImagesLength}
                    />
                  ),
                  render: (
                    <ConditionalRender
                      condition={
                        (selectedImagesLength ?? 0) <= 0 &&
                        matchInfoHeaders?.canDeleteScoreCard === 1 &&
                        !skipLogin &&
                        galleryImages?.length > 0
                      }
                      ifTrue={
                        <SubmitButton
                          onPress={() => galleryActionSheetRef.current?.open()}
                          prefix={
                            <Image
                              source={require("../../../assets/icons/addCircleWhite.png")}
                              h={15}
                              w={15}
                              alt=""
                            />
                          }
                          title={t("ADD_IMAGE")}
                          pressableStyle={{
                            position: "absolute",
                            right: 13,
                            bottom: 30,
                          }}
                        />
                      }
                      ifFalse={
                        <HStack
                          bg={newDesignColors.backgroundColor}
                          justifyContent="flex-end"
                          flex={1}
                          px={13}
                          gap={10}
                          py={10}
                          position="absolute"
                          bottom={0}
                        >
                          {(selectedImagesLength ?? 0) > 0 && (
                            <CancelButton
                              onPress={() => {
                                galleryActionSheetRef.current?.onCancelDelete();
                              }}
                            />
                          )}
                          {(selectedImagesLength ?? 0) > 0 && (
                            <DeleteButton
                              onPress={() =>
                                galleryActionSheetRef.current?.onConfirmDelete()
                              }
                              title={`Delete (${selectedImagesLength})`}
                            />
                          )}
                          {/* {(selectedImages?.length ?? 0) <= 0 &&
                                    matchInfoHeaders?.canDeleteScoreCard === 1 &&
                                    !skipLogin && (
                                      <SubmitButton
                                        onPress={() => galleryActionSheetRef.current?.openModal()}
                                        prefix={
                                          <Image
                                            source={require("../../../assets/icons/addCircleWhite.png")}
                                            h={15}
                                            w={15}
                                            alt=""
                                          />
                                        }
                                        title={t("ADD_IMAGE")}
                                        pressableStyle={{ marginHorizontal: 10 }}
                                      />
                                    )} */}
                        </HStack>
                      }
                    />
                  ),
                },
              ]}
              initialTab={
                initialTab !== undefined
                  ? initialTab
                  : selectedMatch?.isComplete === 1
                  ? 3
                  : 2
              }
              selectedTabIndex={(index) => {
                dispatch(setScorecardSelectedTab(index));
              }}
            />
          </View>
          <ActionSheetComponent
            actionSheetItems={settingsActionSheetItems}
            ref={settingsActionSheetRef}
          />

          <ActionSheetComponent
            ref={youtubeActionSheetRef}
            actionSheetItems={actionSheetItems}
          />

          <ActionSheetComponent
            ref={shareActionSheetRef}
            title={t("SELECT_SHARE_OPTION")}
            actionSheetItems={shareActionSheetItems}
          />

          {showParscoreInfo && (
            <ModalComponent
              disableFooter
              headerTitle={t("DLS_PAR_SCORE")}
              showModal={showParscoreInfo}
              onClose={() => {
                setShowParScoreInfo(false);
              }}
              onClickCancel={() => {
                setShowParScoreInfo(false);
              }}
              onClickOk={async () => {
                setShowParScoreInfo(false);
              }}
              contentStyle={{ width: "70%" }}
            >
              <Text variant="regularText11Black" lineHeight={20}>
                {t("PARSCORE_INFO1")}
              </Text>
              <Text mt={10} variant="regularText11Black" lineHeight={20}>
                {t("FUN_FACT")} {t("PARSCORE_INFO2")}
              </Text>
            </ModalComponent>
          )}

          {showDeleteMatchModal && (
            <ModalComponent
              showModal={showDeleteMatchModal}
              onClose={() => setShowDeleteMatchModal(false)}
              onClickCancel={() => {
                setShowDeleteMatchModal(false);
              }}
              onClickOk={async () => {
                const response = await unwrapResult(
                  await dispatch(
                    deleteScoreCardThunk({
                      clubId: Number(selectedMatch?.clubId),
                      matchId: Number(selectedMatch?.matchId),
                    })
                  )
                );

                if (response.responseState) {
                  navigation.goBack();
                }

                setShowDeleteMatchModal(false);
              }}
              contentStyle={{ width: "70%" }}
              headerTitle={t("DELETE_MATCH")}
              rightButtonTitle={t("YES")}
            >
              <Text>{t("ARE_YOU_SURE_TO_DELETE_THE_MATCH")}</Text>
            </ModalComponent>
          )}

          {[0, 1, 3]?.includes(scorecardSelectedTab) && (
            <View>
              <AdBanner
                style={
                  {
                    // marginTop: 10,
                  }
                }
                adUnitId={stickyFooterAdUnitId[0].id}
              />
            </View>
          )}
        </VStack>
      }
    />
  );
};
