import {
  HStack,
  Pressable,
  RefreshControl,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useFocusEffect } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import AddSquare from "../../../assets/svgs/add-square.tsx";
import Chart from "../../../assets/svgs/chart.tsx";
import {
  getAllLiveStreamingMatchesThunk,
  getHomePageFeedThunk,
  getPostsByHashTagThunk,
} from "../../api/thunks/HomeThunk";
import { getScoreCardSummaryThunk } from "../../api/thunks/scoreCardsThunk";
import { getConnectionSuggestionsThunk } from "../../api/thunks/searchScreenThunk";
import { InlineAdBanner } from "../../components/AdComponent/AdBanner.tsx";
import { insertAds } from "../../components/AdComponent/Ads.helpers.ts";
import { Avatar } from "../../components/Avatar/index.tsx";
import { BgLoader } from "../../components/BgLoader";
import { ConditionalRender } from "../../components/ConditionalRender";
import LoaderComponent from "../../components/LoaderComponent";
import { PostComments } from "../../components/PostComments";
import { HomeController } from "../../controllers/HomeController";
import { LiveStreams } from "../../interfaces/homeInterface";
import {
  getHashTagPostsList,
  getPostsList,
  getUserLoginDetails,
} from "../../store/selector";
import {
  setPostPage,
  setSelectedPostId,
  setShowAd,
} from "../../store/slices/homeSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { ListWrapper } from "../../utils/common.tsx";
import { homeAdUnitIds } from "../../utils/constants.tsx";
import { hideSocial } from "../../utils/customAppUtils.ts";
import { TabParamsList } from "../Chat/ChatScreen";
import { ConnectionSuggestionsList } from "./ConnectionSuggestionsList";
import { Post, RenderPostsProps } from "./HomeScreen.interface";
import { LiveStreamsCarousel } from "./LiveStreamsCarousel";
import { PostCard } from "./PostCard";
import { Platform } from "react-native";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const HomeScreen = ({ navigation, route }: TabParamsList<"Home">) => {
  const { t } = useTranslation();

  const { hashTag } = route?.params ?? {};

  console.log("hashTag", hashTag);

  const homeController = new HomeController();

  const posts = useSelector(getPostsList);

  const loggedInUserDetails = useSelector(getUserLoginDetails);
  const hashTagPosts = useSelector(getHashTagPostsList);

  const [isLoading, setIsLoading] = useState(true);
  const [liveStreams, setLiveStreams] = useState<LiveStreams[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [bgLoading, setBGLoading] = useState(false);
  const [matchSummary, setMatchSummary] = useState({});
  const [endLoading, setEndLoading] = useState(false);
  const [showActionsheet, setShowActionsheet] = useState(false);

  const initialRender = useRef(true);

  const handleClose = () => setShowActionsheet(false);

  const fetchData = async ({
    offSet,
    isRefresh = false,
  }: {
    offSet: number;
    isRefresh?: boolean;
  }) => {
    initialRender.current && setIsLoading(true);
    setRefreshing(true);

    if (hashTag) {
      const response = await unwrapResult(
        await dispatch(
          getPostsByHashTagThunk({
            hashTag,
            offset: hashTagPosts?.length ?? 0,
            isRefresh,
          })
        )
      );
      if (response?.data) {
        await loadAllPostsMatchSummary({ postsList: response?.data });
      }
    } else {
      const [response, _, homePageFeedResult] = await Promise.all(
        [
          await unwrapResult(
            await dispatch(getAllLiveStreamingMatchesThunk({ limit: 3 }))
          ),
          loggedInUserDetails &&
            (await dispatch(getConnectionSuggestionsThunk({}))),
          dispatch(
            getHomePageFeedThunk({ offSet: offSet ?? posts?.length, isRefresh })
          ).then(unwrapResult),
        ].filter(Boolean)
      );

      if (homePageFeedResult?.data) {
        await loadAllPostsMatchSummary({ postsList: homePageFeedResult?.data });
      }

      setLiveStreams(response?.data?.data);
    }

    initialRender.current = false;
    setRefreshing(false);
    setIsLoading(false);
  };

  const onPressFollowHandler = async (userId: number) => {
    setBGLoading(true);
    await homeController.onPressFollow({ userId });
    setBGLoading(false);
  };

  const loadAllPostsMatchSummary = async ({
    postsList,
  }: {
    postsList: any[];
  }) => {
    if (!postsList?.length) return;

    const validPosts = postsList.filter(
      (post) => post.clubId > 0 && post.matchId > 0
    );

    await Promise.all(validPosts.map((post) => loadEachPostMatchSummary(post)));
  };

  const loadEachPostMatchSummary = async (post: Post) => {
    setMatchSummary((prev) => ({ ...prev, [post.postId]: {} }));

    try {
      const scorecardSummaryResponse = await unwrapResult(
        await dispatch(
          getScoreCardSummaryThunk({
            clubId: Number(post.clubId),
            matchId: Number(post.matchId),
          })
        )
      );

      if (scorecardSummaryResponse?.data) {
        setMatchSummary((prev) => ({
          ...prev,
          [post.postId]: scorecardSummaryResponse.data,
        }));
      }
    } catch (error) {
      console.error(
        `Failed to load match summary for post ${post.postId}`,
        error
      );
    }
  };

  const onRefreshHandler = async () => {
    dispatch(setPostPage(0));
    fetchData({ offSet: 0, isRefresh: true });
  };

  const renderPosts = useCallback(
    ({ item, index }: RenderPostsProps) => {
      return item?.type === "ad" ? (
        <InlineAdBanner
          adUnitId={item?.id ?? ""}
          style={{ marginBottom: 10 }}
          type="inlineAdaptive"
        />
      ) : (
        <PostCard
          postData={{ ...(item ?? {}), disableOnClickHashTag: !!hashTag }}
          key={`post-${index + 1}`}
          onSuccess={onRefreshHandler}
          matchSummary={matchSummary}
          onPressComment={async () => {
            dispatch(setSelectedPostId(item?.postId));
            setShowActionsheet(true);
          }}
        />
      );
    },
    [matchSummary]
  );

  const loadMoreHandler = async () => {
    if (endLoading) return;

    setEndLoading(true);
    if (hashTag) {
      if (hashTagPosts?.length > 99) {
        const response = await unwrapResult(
          await dispatch(
            getPostsByHashTagThunk({
              hashTag,
              offset: hashTagPosts?.length ?? 0,
            })
          )
        );
        await loadAllPostsMatchSummary({ postsList: response?.data });
      }
    } else {
      const response = await unwrapResult(
        await dispatch(getHomePageFeedThunk({ offSet: posts?.length ?? 0 }))
      );

      await loadAllPostsMatchSummary({ postsList: response?.data });
    }

    setEndLoading(false);
  };

  const keyExtractor = useCallback(
    (_: any, index: number) => String(index + 1),
    []
  );

  const dataWithAds = useMemo(
    () =>
      insertAds({
        data: hashTag ? hashTagPosts : posts,
        adUnitIds: homeAdUnitIds,
        insertAdAtPosition: 5,
      }) ?? [],
    [posts, matchSummary, hashTag, hashTagPosts]
  );

  useEffect(() => {
    fetchData({ offSet: 0, isRefresh: true });
  }, []);

  useFocusEffect(
    useCallback(() => {
      dispatch(setShowAd(true));

      return () => {
        dispatch(setShowAd(false));
      };
    }, [])
  );

  return (
    <ConditionalRender
      condition={isLoading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <View flex={1}>
          <ListWrapper
            data={dataWithAds}
            // data={hashTag ? hashTagPosts : posts}
            renderItem={renderPosts}
            nestedScrollEnabled={true}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefreshHandler}
                colors={[newDesignColors.primaryColor]}
              />
            }
            contentContainerStyle={{
              backgroundColor: newDesignColors?.backgroundColor,
              paddingBottom: 120,
            }}
            keyExtractor={keyExtractor}
            onEndReachedThreshold={0.7}
            onEndReached={loadMoreHandler}
            ListHeaderComponent={
              <ConditionalRender
                condition={hashTag}
                ifTrue={<></>}
                ifFalse={
                  <View mb={20}>
                    {bgLoading && <BgLoader />}
                    {loggedInUserDetails && !hideSocial && (
                      <VStack
                        pb={5}
                        m={13}
                        px={13}
                        pt={12}
                        mt={15}
                        gap={16}
                        borderRadius={10}
                        bg={newDesignColors.white}
                      >
                        <HStack gap={12} alignItems="center">
                          <Avatar
                            logoFilePath={
                              loggedInUserDetails?.profileImage ?? ""
                            }
                            size={30}
                            title={`${loggedInUserDetails?.fName ?? ""} ${
                              loggedInUserDetails?.lName ?? ""
                            }`}
                            fontSize={13}
                          />

                          <Pressable
                            h={43}
                            pl={10}
                            flex={1}
                            borderWidth={1}
                            borderRadius={10}
                            justifyContent="center"
                            borderColor={newDesignColors.borderColor}
                            onPress={() => {
                              navigation?.navigate("ManagePostScreen", {
                                mode: "Add",
                                onSuccess: () => {
                                  onRefreshHandler();
                                },
                              });
                            }}
                          >
                            <Text variant="mediumText12DotColor">
                              {`What's on your mind, ${
                                loggedInUserDetails?.fName ?? ""
                              } ${loggedInUserDetails?.lName ?? ""} ?`}
                            </Text>
                          </Pressable>
                        </HStack>

                        <HStack
                          gap={20}
                          alignItems="center"
                          justifyContent="center"
                        >
                          <Pressable
                            onPress={() => {
                              navigation?.navigate("ManagePostScreen", {
                                mode: "Add",
                                onSuccess: () => {
                                  onRefreshHandler();
                                },
                              });
                            }}
                          >
                            <HStack gap={10} alignItems="center">
                              <AddSquare />
                              <Text variant="mediumText12DotColor">
                                {t("ADD_POST")}
                              </Text>
                            </HStack>
                          </Pressable>
                          <VStack
                            h={20}
                            w={1}
                            bg={newDesignColors.borderColor}
                          />
                          <Pressable
                            onPress={() => {
                              navigation?.navigate("ManagePollScreen", {
                                mode: "Add",
                                onSuccess: () => {
                                  onRefreshHandler();
                                },
                              });
                            }}
                          >
                            <HStack gap={10} alignItems="center">
                              <Chart />
                              <Text variant="mediumText12DotColor">
                                {t("ADD_POLL")}
                              </Text>
                            </HStack>
                          </Pressable>
                        </HStack>
                      </VStack>
                    )}
                    {(liveStreams?.length ?? 0) > 0 && (
                      <LiveStreamsCarousel streamsData={liveStreams ?? []} />
                    )}
                    <ConnectionSuggestionsList
                      onPressFollow={onPressFollowHandler}
                    />
                  </View>
                }
              />
            }
            ListFooterComponent={
              <ConditionalRender
                condition={endLoading}
                ifTrue={<LoaderComponent />}
                ifFalse={<></>}
              />
            }
            // estimatedItemSize={150}
          />
          {showActionsheet && (
            <PostComments
              handleClose={handleClose}
              showActionsheet={showActionsheet}
              navigation={navigation}
            />
          )}
        </View>
      }
    />
  );
};
