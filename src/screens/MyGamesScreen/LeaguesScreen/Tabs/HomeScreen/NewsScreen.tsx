import {
  HStack,
  Image,
  ImageBackground,
  Pressable,
  RefreshControl,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useCallback, useRef, useState } from "react";
import { Platform } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import YoutubePlayer from "react-native-youtube-iframe";
import { useSelector } from "react-redux";
import YouTube from "react-youtube";
import {
  getInternationalNewsThunk,
  getNewsThunk,
} from "../../../../../api/thunks/leaguesThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../../../../components/ActionSheetComponent";
import {
  AdBanner,
  InlineAdBanner,
} from "../../../../../components/AdComponent/AdBanner";
import { insertAds } from "../../../../../components/AdComponent/Ads.helpers";
import { ConditionalRender } from "../../../../../components/ConditionalRender";
import { HtmlEntitiesText } from "../../../../../components/HtmlEntitiesText";
import LoaderComponent from "../../../../../components/LoaderComponent";
import { News } from "../../../../../interfaces/LeaguesInterface";
import {
  getInternationalNews,
  getNews,
  getUserLoginDetails,
} from "../../../../../store/selector";
import { dispatch } from "../../../../../store/store";
import { newDesignColors } from "../../../../../styles/colors";
import {
  decodeWindows1252,
  handleShare,
  ListWrapper,
} from "../../../../../utils/common";
import {
  internationalAdUnitIds,
  stickyFooterAdUnitId,
} from "../../../../../utils/constants";
import { hideChat } from "../../../../../utils/customAppUtils";
import { formatDate } from "./LeagueHomeScreen.helpers";

const opts = {
  height: "219",
  width: `100%`,
  // playerVars: {
  //   // https://developers.google.com/youtube/player_parameters
  //   autoplay: 1,
  // },
};

export const NewsScreen = ({ route }) => {
  const navigation = useNavigation();
  const newsList = useSelector(getNews) ?? [];
  const internationalNews = useSelector(getInternationalNews) ?? [];
  const loginDetails = useSelector(getUserLoginDetails);

  const [refreshing, setRefreshing] = useState(false);

  const { clubId, isInternational, ListHeaderComponent, onRefresh } =
    route.params ?? {};

  const [loading, setLoading] = useState(false);

  const selectedNewsRef = useRef<News | null>(null);
  const actionSheetRef = useRef<ActionSheetComponentRefProps>(null);

  const actionSheetItems = [
    loginDetails &&
      !hideChat && {
        title: t("SHARE_USING_CHAT"),
        action: () => {
          navigation.navigate("ShareWithScreen", {
            selectedMessages: [
              {
                msgType: "TEXT",
                text: selectedNewsRef.current?.newsLink,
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
          title: selectedNewsRef.current?.title as string,
          link: selectedNewsRef.current?.newsLink,
        });
      },
      imageSource: "",
    },
  ].filter(Boolean);

  const renderItem = useCallback(
    ({ item, index }: { item: News; index: number }) => {
      return item?.videoUrl ? (
        <Pressable
          mx={13}
          borderWidth={1}
          borderRadius={15}
          overflow="hidden"
          mb={index === newsList?.length - 1 ? 20 : 10}
          borderColor={newDesignColors.borderColor}
          onPress={() => {
            navigation.navigate("NewsDetailsScreen", { item });
          }}
        >
          {Platform.OS === "web" ? (
            <YouTube videoId={item?.videoUrl?.split("/").pop()} opts={opts} />
          ) : (
            <YoutubePlayer
              height={219}
              width={"100%"}
              play={false}
              videoId={item?.videoUrl?.split("/").pop()}
            />
          )}
        </Pressable>
      ) : item?.type === "ad" ? (
        <InlineAdBanner adUnitId={item?.id} style={{ marginBottom: 10 }} />
      ) : (
        <Pressable
          borderRadius={15}
          borderWidth={1}
          bg={newDesignColors.white}
          borderColor={newDesignColors.borderColor}
          mb={index === newsList?.length - 1 ? 20 : 10}
          onPress={() => {
            navigation.navigate("NewsDetailsScreen", { item });
          }}
          mx={13}
        >
          <Image
            style={{
              width: "100%",
              height: 219,
              borderTopLeftRadius: 15,
              borderTopRightRadius: 15,
            }}
            resizeMode="stretch"
            alt=""
            source={{
              uri: item?.image,
            }}
            onError={() =>
              require("../../../../../../assets/default/news-cc.png")
            }
          />

          <VStack gap={4} px={10} py={5}>
            <HtmlEntitiesText
              variant="semiBoldText12Black"
              text={decodeWindows1252(item?.title)}
            />
            <HStack alignItems="center" pb={2} justifyContent="space-between">
              <Text variant="mediumText10Black">{formatDate(item?.date)}</Text>
              <Pressable
                onPress={() => {
                  selectedNewsRef.current = item;

                  actionSheetRef.current?.open();
                  // handleShare({ title: item?.title, link: item?.newsLink });
                }}
              >
                <Image
                  w={18}
                  h={18}
                  alt=""
                  tintColor={newDesignColors.black}
                  source={require("../../../../../../assets/icons/shareWhite.png")}
                />
              </Pressable>
            </HStack>
          </VStack>
        </Pressable>
      );
    },
    [newsList]
  );

  const keyExtractor = useCallback((item, index) => `${index}`, []);

  const handleLoadMore = async () => {
    if (loading) return; // prevent duplicate calls

    setLoading(true);
    isInternational
      ? await dispatch(
          getInternationalNewsThunk({
            clubId: clubId,
            limit: 10,
            offSet: internationalNews?.length,
          })
        )
      : await dispatch(
          getNewsThunk({ clubId: clubId, limit: 10, offSet: newsList?.length })
        );
    setLoading(false);
  };

  const onRefreshHandler = async () => {
    setRefreshing(true);
    await onRefresh?.();
    setRefreshing(false);
  };

  return (
    <>
      <ListWrapper
        data={
          isInternational
            ? insertAds({
                data: internationalNews,
                adUnitIds: internationalAdUnitIds,
                insertAdAtPosition: 5,
              })
            : newsList
        }
        // data={isInternational ? internationalNews : newsList}
        renderItem={renderItem}
        contentContainerStyle={{
          paddingBottom: 50,
          paddingTop: 10,
        }}
        removeClippedSubviews={true} // For Android optimization
        ListHeaderComponent={ListHeaderComponent}
        showsVerticalScrollIndicator={false}
        getItemType={(item, index) => "newsItem"}
        keyExtractor={keyExtractor}
        onEndReachedThreshold={0.7}
        onEndReached={handleLoadMore}
        ListFooterComponent={
          <ConditionalRender
            condition={loading}
            ifTrue={<LoaderComponent />}
            ifFalse={<></>}
          />
        }
        estimatedItemSize={221}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefreshHandler}
            colors={[newDesignColors.primaryColor]}
          />
        }
      />

      <ActionSheetComponent
        ref={actionSheetRef}
        title={t("SELECT_SHARE_OPTION")}
        actionSheetItems={actionSheetItems}
      />

      <AdBanner adUnitId={stickyFooterAdUnitId[0].id} />
    </>
  );
};
