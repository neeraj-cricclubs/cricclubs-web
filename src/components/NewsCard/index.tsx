import { HStack, Image, Pressable, Text, View, VStack } from "@gluestack-ui/themed";
import React from "react";
import DefaultBlogIcon from "../../../assets/svgs/blog_default_icon.svg";
import DefaultNewsIcon from "../../../assets/svgs/news_default_icon.svg";
import { formatDate } from "../../screens/MyGamesScreen/LeaguesScreen/Tabs/HomeScreen/LeagueHomeScreen.helpers";
import { newDesignColors } from "../../styles/colors";
import { decodeWindows1252, width } from "../../utils/common";
import { ConditionalRender } from "../ConditionalRender";
import { HtmlEntitiesText } from "../HtmlEntitiesText";

interface NewsCardProps {
  image: string;
  title: string;
  date: string;
  onPress: () => void;
  type?: "blog" | "news";
  enableShare?: boolean;
  onPressShare?: () => void;
}

export const NewsCard = ({
  image,
  title,
  date,
  onPress,
  type = "blog",
  enableShare = false,
  onPressShare,
}: NewsCardProps) => {
  return (
    <Pressable
      flex={1}
      rounded={10}
      borderWidth={1}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
      onPress={onPress}
    >
      <ConditionalRender
        condition={!!image}
        ifTrue={
          <Image
            style={{
              width: "100%",
              height: 219,
              borderTopLeftRadius: 10,
              borderTopRightRadius: 10,
            }}
            resizeMode="stretch"
            alt=""
            source={{
              uri:
                image === "https://cricclubs.com"
                  ? "https://cricclubs.com/documentsRep/ccapi/media/rn_bg.png"
                  : image,
            }}
          />
        }
        ifFalse={
          <View height={192} justifyContent="center">
            <ConditionalRender
              condition={type === "news"}
              ifTrue={<DefaultNewsIcon height={150} width={width} />}
              ifFalse={<DefaultBlogIcon height={150} width={width} />}
            />
          </View>
        }
      />

      <VStack p={10}>
        <HtmlEntitiesText
          variant="semiBoldText13Black"
          text={decodeWindows1252(title)}
        />
        <HStack alignItems="center" justifyContent="space-between">
          <Text mt={10} textAlign="right" variant="mediumText11DotColor">
            {formatDate(date)}
          </Text>
          {enableShare && <Pressable
            onPress={onPressShare}
          >
            <Image
              w={18}
              h={18}
              alt=""
              tintColor={newDesignColors.black}
              source={require("../../../assets/icons/shareWhite.png")}
            />
          </Pressable>}
        </HStack>
      </VStack>
    </Pressable>
  );
};
