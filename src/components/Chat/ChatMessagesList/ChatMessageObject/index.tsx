import { HStack, Image, Link, LinkText, Pressable } from "@gluestack-ui/themed";
import React, { memo, useCallback, useMemo } from "react";
import { Linking } from "react-native";
import { useSelector } from "react-redux";
import { ChatController } from "../../../../controllers/ChatController";
import { ChatMessages } from "../../../../interfaces/ChatInterface";
import { getSelectedMsgsForDeletion } from "../../../../store/selector";
import { newDesignColors } from "../../../../styles/colors";
import { RESOURCE_URL } from "../../../../utils/constants";
import { ChatMessageCheckBox } from "../ChatMessageCheckBox";
import { MessageTimestamp } from "../MessageTimestamp";

export const ChatMessageObject = memo(
  ({
    item,
    isMyMessage,
    onLongPressCallback,
  }: {
    item: ChatMessages;
    isMyMessage: boolean;
    onLongPressCallback: (item: ChatMessages) => void;
  }) => {
    const chatController = new ChatController();

    const selectedMsgsForDeletion = useSelector(getSelectedMsgsForDeletion);

    const isChecked = useMemo(
      () => selectedMsgsForDeletion.includes(item?.messageId),
      [selectedMsgsForDeletion]
    );

    const handlePressCheckBox = useCallback(() => {
      chatController.updateSelectedMessages({
        selectedMsgsForDeletion,
        messageId: item?.messageId,
        isChecked: !isChecked,
      });
    }, [isChecked, selectedMsgsForDeletion]);

    const handlePress = () => {
      if (typeof item.text === "object") {
        const url = item?.text?.text;
        if (url) {
          Linking.openURL(url).catch((err) =>
            console.error("Failed to open URL:", err)
          );
        }
      }
    };

    return (
      typeof item.text === "object" && (
        <Pressable
          onPress={handlePressCheckBox}
          onLongPress={() => onLongPressCallback(item)}
        >
          <HStack
            alignItems="center"
            justifyContent={isMyMessage ? "space-between" : undefined}
          >
            <ChatMessageCheckBox message={item} />

            <Pressable
              p={4}
              pb={26}
              maxWidth={240}
              borderRadius={8}
              position="relative"
              bg={
                isMyMessage
                  ? newDesignColors.primaryColor
                  : newDesignColors.grey5
              }
              alignSelf={isMyMessage ? "flex-end" : "flex-start"}
              onLongPress={() => onLongPressCallback(item)}
              onPress={handlePress}
            >
              {item?.text?.image && (
                <Image
                  w={232}
                  h={232}
                  alt=""
                  rounded={8}
                  source={{ uri: `${RESOURCE_URL}${item?.text?.image}` }}
                />
              )}
              <Link href={item?.text?.text}>
                <LinkText
                  maxWidth={232}
                  color={
                    isMyMessage
                      ? newDesignColors.white
                      : newDesignColors?.primaryColor
                  }
                >
                  {item?.text?.text}
                </LinkText>
              </Link>

              <MessageTimestamp
                status={item?.status}
                isMyMessage={isMyMessage}
                timestamp={item?.timestamp}
              />
            </Pressable>
          </HStack>
        </Pressable>
      )
    );
  }
);
