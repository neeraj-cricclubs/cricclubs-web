import {
  HStack,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useRef, useState } from "react";
import LinearGradient from "react-native-linear-gradient";
import RenderHTML, {
  TDefaultRendererProps,
  TNode,
} from "react-native-render-html";
import { useSelector } from "react-redux";
import { fonts } from "../../../../../../config/tokens";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../../../../components/ActionSheetComponent";
import { AdBanner } from "../../../../../components/AdComponent/AdBanner";
import { Article } from "../../../../../interfaces/LeaguesInterface";
import {
  getSelectedLeague,
  getUserLoginDetails,
} from "../../../../../store/selector";
import { newDesignColors } from "../../../../../styles/colors";
import {
  decodeWindows1252,
  handleShare,
  width,
} from "../../../../../utils/common";
import {
  ARTICLE_BASE_URL,
  articleAdUnitId,
  DEFAULT_PROFILE,
  stickyFooterAdUnitId,
} from "../../../../../utils/constants";
import { hideChat } from "../../../../../utils/customAppUtils";
import { containsHtml, formatDate } from "./LeagueHomeScreen.helpers";

interface BlogDetailsScreenProps {
  route: {
    params: {
      item: Article;
    };
  };
}

export const BlogDetailsScreen = ({
  route,
  navigation,
}: BlogDetailsScreenProps) => {
  const { item } = route.params ?? {};
  const selectedLeague = useSelector(getSelectedLeague);
  const loginDetails = useSelector(getUserLoginDetails);

  const [showActionSheet, setShowActionSheet] = useState(false);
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
                text: `${ARTICLE_BASE_URL}articleId=${item?.articleId}&clubId=${selectedLeague?.clubId}`,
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
          title: item?.title,
          link: `${ARTICLE_BASE_URL}articleId=${item?.articleId}&clubId=${selectedLeague?.clubId}`,
        });
      },
      imageSource: "",
    },
  ].filter(Boolean);

  return (
    <VStack flex={1}>
      <ScrollView flex={1}>
        <VStack m={16}>
          <Text variant="semiBoldText15Black">
            {decodeWindows1252(item?.title)}
          </Text>

          <HStack mt={4} alignItems="center" justifyContent="space-between">
            <Text variant="mediumText10Black">{formatDate(item?.date)}</Text>
            <Pressable onPress={() => actionSheetRef.current?.open()}>
              <Image
                w={18}
                h={18}
                alt="Share Icon"
                tintColor={newDesignColors.black}
                source={require("../../../../../../assets/icons/shareWhite.png")}
              />
            </Pressable>
          </HStack>
        </VStack>

        <ImageBackground
          style={{ width: "100%", height: 266 }}
          resizeMode="stretch"
          alt=""
          source={{
            uri: item?.image
              ? item?.image === "https://cricclubs.com"
                ? "https://cricclubs.com/documentsRep/ccapi/media/rn_bg.png"
                : `${item?.image}`
              : DEFAULT_PROFILE,
          }}
        >
          <LinearGradient
            colors={["#00000000", "#00000080"]}
            style={{
              height: "100%",
              width: "100%",
            }}
          ></LinearGradient>
        </ImageBackground>
      
          {containsHtml(item?.article) ? (
            <VStack m={16} mb={0}>
            <RenderHTML
              contentWidth={width}
              source={{
                html: item?.article || "<p>No content available</p>",
              }}
              tagsStyles={{
                p: {
                  color: newDesignColors.black,
                },
                a: {
                  color: "#1e90ff",
                  fontFamily: fonts.secondary_medium,
                },
                ul: {
                  color: newDesignColors.dotColor,
                  fontFamily: fonts.secondary_medium,
                },
                li: {
                  color: newDesignColors.dotColor,
                  fontFamily: fonts.secondary_medium,
                },
                h1: {
                  fontSize: 22,
                  color: newDesignColors.black,
                  fontFamily: fonts.secondary_medium,
                  fontWeight: "bold",
                  marginVertical: 10,
                },
                h2: {
                  fontSize: 22,
                  color: newDesignColors.black,
                  fontFamily: fonts.secondary_medium,
                  fontWeight: "bold",
                  marginVertical: 9,
                },
                h3: {
                  fontSize: 22,
                  color: newDesignColors.black,
                  fontFamily: fonts.secondary_medium,
                  fontWeight: "bold",
                  marginVertical: 8,
                },
                h4: {
                  color: newDesignColors.black,
                  fontFamily: fonts.secondary_medium,
                  fontWeight: "bold",
                  marginVertical: 7,
                },
                h5: {
                  color: newDesignColors.black,
                  fontFamily: fonts.secondary_medium,
                  fontWeight: "bold",
                  marginVertical: 6,
                },
                h6: {
                  color: newDesignColors.black,
                  fontFamily: fonts.secondary_medium,
                  fontWeight: "bold",
                  marginVertical: 5,
                },

                span: {
                  color: newDesignColors.black,
                  fontFamily: fonts.secondary_medium,
                },
                div: {
                  color: newDesignColors.black,
                  fontFamily: fonts.secondary_medium,
                },
                strong: {
                  color: newDesignColors.black,
                  fontFamily: fonts.secondary_medium,
                  fontWeight: "bold",
                },
              }}
              renderers={{
                img: ({ tnode }: TDefaultRendererProps<TNode>) => {
                  const src = tnode.attributes.src;
                  return (
                    <Image
                      source={{ uri: src }}
                      alt=""
                      style={{
                        resizeMode: "stretch",
                        height: 200,
                        width: "100%",
                      }}
                    />
                  );
                },
              }}
            />
            </VStack>
          ) : (
            <Text mb={15} variant="mediumText11DotColor">
              {item?.article}
            </Text>
          )}

      <ActionSheetComponent
        ref={actionSheetRef}
        title={t("SELECT_SHARE_OPTION")}
        actionSheetItems={actionSheetItems}
      />
      </ScrollView>

      <AdBanner adUnitId={articleAdUnitId[0].id} />
    </VStack>
  );
};
