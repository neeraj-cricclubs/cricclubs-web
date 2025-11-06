import {
  HStack,
  Icon,
  Image,
  PlayIcon,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { Dimensions } from "react-native";
import Video from "react-native-video";
import { useSelector } from "react-redux";
import { AppStackParamList } from "../../../routes/AppStack";
import { ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { RESOURCE_URL } from "../../../utils/constants";
import { decryptText } from "../ChatScreen/ChatScreen.helpers";
import { iconMap } from "./GroupInformationScreen.helpers";

const windowWidth = Dimensions.get("window").width;

export const MediaLinksDocs = () => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const groupedMessages = useSelector(
    (state: ReducerState) => state.chat.groupedMessages
  );

  return (
    <VStack
      px={10}
      py={15}
      gap={10}
      borderWidth={1}
      borderRadius={10}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
    >
      <HStack alignItems="center" justifyContent="space-between">
        <Text variant="semiBoldText12Black">{t("MEDIA_LINKS_DOCS")}</Text>
        <Pressable
          onPress={() => {
            navigation.navigate("MediaLinkDocsScreen");
          }}
        >
          <HStack gap={10} alignItems="center">
            <Text variant="semiBoldText10Primary">330</Text>
            <Image w={14} h={14} alt="" source={iconMap.arrowCircleRight} />
          </HStack>
        </Pressable>
      </HStack>

      <HStack gap={10} alignItems="center">
        {groupedMessages?.media?.slice(0, 3)?.map((item, index) => {
          return item?.msgType === "IMAGE" ? (
            <Pressable
              key={index}
              flex={1}
              borderWidth={8}
              borderRadius={10}
              borderColor={newDesignColors.backgroundColor}
              alignItems="center"
              onPress={() => {
                navigation.navigate("MediaLinkDocsScreen");
              }}
            >
              <Image
                w={(windowWidth - 66) / 3}
                h={68}
                alt=""
                source={{
                  uri: `${RESOURCE_URL}${decryptText(item?.text)}`,
                }}
              />
            </Pressable>
          ) : (
            <Pressable
              flex={1}
              key={index}
              borderWidth={8}
              borderRadius={10}
              position="relative"
              borderColor={newDesignColors.backgroundColor}
              alignItems="center"
              onPress={() => {
                navigation.navigate("MediaLinkDocsScreen");
              }}
            >
              <Video
                source={{
                  uri: `${RESOURCE_URL}${decryptText(item?.text)}`,
                }}
                onBuffer={(e) => console.log("Buffering:", e)}
                onError={(e) => console.log("Error:", e)}
                resizeMode="cover"
                style={{
                  width: (windowWidth - 66) / 3,
                  height: 68,
                }}
              />
              <VStack
                position="absolute"
                top={"50%"}
                left={"50%"}
                transform={[{ translateX: -10 }, { translateY: -10 }]}
              >
                <Icon as={PlayIcon} size="xl" color={newDesignColors.white} />
              </VStack>
            </Pressable>
          );
        })}
      </HStack>
    </VStack>
  );
};
