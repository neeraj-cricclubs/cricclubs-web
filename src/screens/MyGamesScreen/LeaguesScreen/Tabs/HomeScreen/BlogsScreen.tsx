import {
  FlatList,
  HStack,
  Image,
  ImageBackground,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useRef } from "react";
import LinearGradient from "react-native-linear-gradient";
import { useSelector } from "react-redux";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../../../../components/ActionSheetComponent";
import { AdBanner } from "../../../../../components/AdComponent/AdBanner";
import { Article } from "../../../../../interfaces/LeaguesInterface";
import {
  getBlogs,
  getSelectedLeague,
  getUserLoginDetails,
} from "../../../../../store/selector";
import { newDesignColors } from "../../../../../styles/colors";
import { decodeWindows1252, handleShare } from "../../../../../utils/common";
import {
  ARTICLE_BASE_URL,
  DEFAULT_PROFILE,
  stickyFooterAdUnitId,
} from "../../../../../utils/constants";
import { hideChat } from "../../../../../utils/customAppUtils";
import { formatDate } from "./LeagueHomeScreen.helpers";
import { NewsCard } from "../../../../../components/NewsCard";

export const BlogsScreen = () => {
  const navigation = useNavigation();
  const blogsList = useSelector(getBlogs);
  const selectedLeague = useSelector(getSelectedLeague);
  const loginDetails = useSelector(getUserLoginDetails);

  const selectedBlogRef = useRef<Article | null>(null);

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
                text: `${ARTICLE_BASE_URL}articleId=${selectedBlogRef.current?.articleId}&clubId=${selectedLeague?.clubId}`,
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
          title: selectedBlogRef.current?.title as string,
          link: `${ARTICLE_BASE_URL}articleId=${selectedBlogRef.current?.articleId}&clubId=${selectedLeague?.clubId}`,
        });
      },
      imageSource: "",
    },
  ].filter(Boolean);

  const renderItem = ({ item, index }: { item: Article; index: number }) => {
    return (
      <NewsCard
          key={index}
          title={item?.title}
          date={item?.date}
          image={item?.image}
          onPress={() => navigation.navigate("BlogDetailsScreen", { item })}
          type="blog"
          enableShare={true}
          onPressShare={() => {
            selectedBlogRef.current = item;
            actionSheetRef.current?.open();
          }}
        />
    );
  };

  return (
    <>
      <FlatList
        pt={10}
        px={13}
        data={blogsList}
        renderItem={renderItem}
        contentContainerStyle={{
          gap: 10,
          paddingBottom: 10,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item, index) => `${index}`}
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
