import { HStack, Image, Text } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { Dimensions } from "react-native";
import { decryptText } from "../../../screens/Chat/ChatScreen/ChatScreen.helpers";
import { newDesignColors } from "../../../styles/colors";
import { ConversationLastMessageProps } from "./ConversationLastMessage.interface";

const windowWidth = Dimensions.get("window").width;

export const ConversationLastMessage = ({
  userId,
  lastMsg,
  lastMsgType,
  lastMessageDeletedMembers,
}: ConversationLastMessageProps) => {
  if (
    userId != null &&
    lastMessageDeletedMembers &&
    lastMessageDeletedMembers?.length > 0
  ) {
    return (
      <HStack gap={2} alignItems="center">
        <Image
          w={16}
          h={16}
          alt=""
          tintColor={newDesignColors.dotColor}
          source={require("../../../../assets/icons/block.png")}
        />
        <Text
          numberOfLines={1}
          variant="regularText14DotColor"
          maxWidth={windowWidth - 124}
        >
          {lastMessageDeletedMembers?.includes(userId)
            ? t("YOU_DELETED_THIS_MESSAGE")
            : t("THIS_MESSAGE_WAS_DELETED")}
        </Text>
      </HStack>
    );
  }

  if (lastMsgType === "TEXT" || lastMsgType === "OBJECT") {
    return (
      <Text
        numberOfLines={1}
        variant="regularText14DotColor"
        maxWidth={windowWidth - 124}
      >
        {lastMsg ? decryptText(lastMsg) : null}
      </Text>
    );
  }

  if (lastMsgType === "IMAGE") {
    return (
      <HStack gap={2} alignItems="center">
        <Image
          w={16}
          h={16}
          alt=""
          source={require("../../../../assets/icons/image.png")}
        />
        <Text
          numberOfLines={1}
          variant="regularText14DotColor"
          maxWidth={windowWidth - 124}
        >
          {t("IMAGE")}
        </Text>
      </HStack>
    );
  }

  if (lastMsgType === "VIDEO") {
    return (
      <HStack gap={2} alignItems="center">
        <Image
          w={16}
          h={16}
          alt=""
          source={require("../../../../assets/icons/streamFilled.png")}
        />
        <Text
          numberOfLines={1}
          variant="regularText14DotColor"
          maxWidth={windowWidth - 124}
        >
          {t("VIDEO")}
        </Text>
      </HStack>
    );
  }

  if (lastMsgType === "LOCATION") {
    return (
      <HStack gap={2} alignItems="center">
        <Image
          w={16}
          h={16}
          alt=""
          source={require("../../../../assets/icons/liveLocation.png")}
        />
        <Text
          numberOfLines={1}
          variant="regularText14DotColor"
          maxWidth={windowWidth - 124}
        >
          {t("LIVE_LOCATION")}
        </Text>
      </HStack>
    );
  }
};
