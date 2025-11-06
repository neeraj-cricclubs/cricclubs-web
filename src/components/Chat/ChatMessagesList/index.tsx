import { FlatList, HStack, Spinner, Text, VStack } from "@gluestack-ui/themed";
import React, { memo, useCallback, useMemo, useState } from "react";
import { NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import { useSelector } from "react-redux";
import { ChatController } from "../../../controllers/ChatController";
import { ChatMessages } from "../../../interfaces/ChatInterface";
import {
  getBlockedUsers,
  getChatMembers,
  getSelectedChatItem,
  shouldShowDeleteOption,
} from "../../../store/selector";
import { newDesignColors } from "../../../styles/colors";
import { EmptyMessageComponent } from "../EmptyMessageComponent";
import { ChatMessageFile } from "./ChatMessageFile";
import { ChatMessageImage } from "./ChatMessageImage";
import { ChatMessageLocation } from "./ChatMessageLocation";
import { ChatMessageObject } from "./ChatMessageObject";
import { groupMessagesByDate } from "./ChatMessagesList.helpers";
import { ChatMessagesListProps } from "./ChatMessagesList.interface";
import { ChatMessageText } from "./ChatMessageText";
import { ChatMessageVideo } from "./ChatMessageVideo";
import { DateSeparator } from "./DateSeparator";

export const ChatMessageItem = memo(
  ({
    item,
    isMyMessage,
    onLongPressCallback,
  }: {
    item: ChatMessages;
    isMyMessage: boolean;
    onLongPressCallback: (item: ChatMessages) => void;
  }) => {
    switch (item?.msgType) {
      case "IMAGE":
        return (
          <ChatMessageImage
            item={item}
            isMyMessage={isMyMessage}
            onLongPressCallback={onLongPressCallback}
          />
        );
      case "VIDEO":
        return (
          <ChatMessageVideo
            item={item}
            isMyMessage={isMyMessage}
            onLongPressCallback={onLongPressCallback}
          />
        );
      case "OBJECT":
        return (
          <ChatMessageObject
            item={item}
            isMyMessage={isMyMessage}
            onLongPressCallback={onLongPressCallback}
          />
        );
      case "TEXT":
        return (
          <ChatMessageText
            item={item}
            isMyMessage={isMyMessage}
            onLongPressCallback={onLongPressCallback}
          />
        );
      case "LOCATION":
        return (
          <ChatMessageLocation
            item={item}
            isMyMessage={isMyMessage}
            onLongPressCallback={onLongPressCallback}
          />
        );
      case "FILE":
        return (
          <ChatMessageFile
            item={item}
            isMyMessage={isMyMessage}
            onLongPressCallback={onLongPressCallback}
          />
        );
      default:
        return null;
    }
  }
);

export const ChatMessagesList = memo(
  ({ messages, userId, onLongPressCallback }: ChatMessagesListProps) => {
    const chatController = new ChatController();

    const [isFetchingOlderMessages, setIsFetchingOlderMessages] =
      useState(false);

    const chatMembersList = useSelector(getChatMembers);
    const selectedChatItem = useSelector(getSelectedChatItem);
    const showDeleteOption = useSelector(shouldShowDeleteOption);
    const blockedUsers = useSelector(getBlockedUsers);

    const groupedMessages = useMemo(
      () => (messages?.length > 0 ? groupMessagesByDate(messages) : []),
      [messages]
    );

    // Function to detect if user scrolled to top
    const handleScroll = useCallback(
      async (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (isFetchingOlderMessages) return;

        const { contentOffset } = event.nativeEvent;

        if (contentOffset.y >= -10) {
          setIsFetchingOlderMessages(true);

          if (messages?.length % 50 === 0) {
            await chatController.fetchMessages();
          }

          setIsFetchingOlderMessages(false);
        }
      },
      [isFetchingOlderMessages]
    );

    const renderItem = useCallback(
      ({ item, index }: { item: ChatMessages; index: number }) => {
        const isMyMessage = item?.sender === userId;

        return (
          <VStack my={8} gap={4}>
            {!isMyMessage && !!selectedChatItem?.groupName && (
              <Text
                ml={showDeleteOption ? 36 : null}
                variant="mediumText12Primary"
              >
                {chatMembersList?.[item?.sender]}
              </Text>
            )}

            <ChatMessageItem
              key={index}
              item={item}
              isMyMessage={isMyMessage}
              onLongPressCallback={onLongPressCallback}
            />
          </VStack>
        );
      },
      [userId, selectedChatItem, showDeleteOption]
    );

    return messages?.length === 0 ? (
      <EmptyMessageComponent />
    ) : (
      <FlatList
        px={13}
        data={groupedMessages
          .flatMap((section) => [
            { type: "date", date: section.date },
            ...section.data,
          ])
          ?.reverse()}
        inverted
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) =>
          "type" in item && item.type === "date" ? (
            <DateSeparator date={item.date} />
          ) : (
            renderItem({ item })
          )
        }
        onScroll={handleScroll}
        ListHeaderComponent={
          isFetchingOlderMessages ? (
            <HStack alignItems="center" justifyContent="center" py={4}>
              <Spinner size="large" color={newDesignColors.primaryColor} />
            </HStack>
          ) : null
        }
        keyExtractor={(item, index) =>
          "type" in item && item.type === "date"
            ? `date-${item.date}`
            : index.toString()
        }
        contentContainerStyle={{
          paddingTop: showDeleteOption || blockedUsers?.length > 0 ? 70 : 10,
        }}
      />
    );
  }
);
