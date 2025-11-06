import {
  HStack,
  Image,
  Link,
  LinkText,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import React, { memo, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { ChatController } from "../../../../controllers/ChatController";
import { ChatMessages } from "../../../../interfaces/ChatInterface";
import {
  getChatMembers,
  getSelectedChatItem,
  getSelectedMsgsForDeletion,
  getUserLoginDetails,
} from "../../../../store/selector";
import { newDesignColors } from "../../../../styles/colors";
import { formatTimestampToTime } from "../../../../utils/common";
import { ChatMessageCheckBox } from "../ChatMessageCheckBox";
import { MessageTimestamp } from "../MessageTimestamp";

export const ChatMessageText = memo(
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

    const chatMembersList = useSelector(getChatMembers);
    const selectedChatItem = useSelector(getSelectedChatItem);
    const loggedInUserDetails = useSelector(getUserLoginDetails);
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

    if (item?.isURL && item?.urlMetadata) {
      return (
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
            >
              <Image
                w={232}
                h={232}
                alt=""
                rounded={8}
                source={
                  item?.urlMetadata?.image
                    ? { uri: item?.urlMetadata?.image }
                    : require("../../../../../assets/icons/more.png")
                }
              />
              <Link
                //  href={item?.urlMetadata?.image}
                href={item?.text}
              >
                <LinkText
                  maxWidth={232}
                  color={
                    isMyMessage
                      ? newDesignColors.white
                      : newDesignColors?.primaryColor
                  }
                >
                  {/* {item?.urlMetadata?.image} */}
                  {item?.text}
                </LinkText>
              </Link>

              <Text
                mt={4}
                variant={
                  isMyMessage ? "regularText12White" : "regularText12Black"
                }
              >
                {item?.urlMetadata?.title}
              </Text>

              <MessageTimestamp
                status={item?.status}
                isMyMessage={isMyMessage}
                timestamp={item?.timestamp}
              />
            </Pressable>
          </HStack>
        </Pressable>
      );
    }

    if (item?.isURL && item?.text && typeof item?.text == "string") {
      return (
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
              p={12}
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
            >
              <Link href={item?.text}>
                <LinkText
                  maxWidth={232}
                  color={
                    isMyMessage ? newDesignColors.white : newDesignColors.black
                  }
                  fontSize={14}
                  fontWeight={"$normal"}
                >
                  {item?.text}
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
      );
    }

    if (item?.text && item?.replyMessageId && item?.replyMessageObject) {
      return (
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
              p={12}
              pb={6}
              gap={2}
              maxWidth={293}
              borderRadius={12}
              bg={
                isMyMessage
                  ? newDesignColors.primaryColor
                  : newDesignColors.grey5
              }
              alignSelf={isMyMessage ? "flex-end" : "flex-start"}
              onLongPress={() => onLongPressCallback(item)}
            >
              <VStack
                p={4}
                mb={4}
                gap={4}
                borderRadius={4}
                borderLeftWidth={2}
                borderColor={newDesignColors.white}
                bg={
                  isMyMessage
                    ? newDesignColors.gradientColor1
                    : newDesignColors.grey4
                }
              >
                <Text
                  variant={
                    isMyMessage ? "semiBoldText12White" : "semiBoldText12Black"
                  }
                >
                  {loggedInUserDetails?.userId ===
                  item?.replyMessageObject?.sender
                    ? `You`
                    : chatMembersList?.[item?.sender]}
                </Text>
                <Text
                  variant={
                    isMyMessage ? "regularText12White" : "regularText12Black"
                  }
                >
                  {item?.replyMessageObject?.text}
                </Text>
              </VStack>

              <VStack gap={6}>
                <Text
                  textAlign={isMyMessage ? "right" : "left"}
                  variant={
                    isMyMessage ? "regularText12White" : "regularText12Black"
                  }
                >
                  {item?.text}
                </Text>

                <HStack gap={4} alignItems="center" alignSelf="flex-end">
                  <Text
                    variant={
                      isMyMessage ? "regularText12White" : "regularText10Black1"
                    }
                    fontSize={9}
                  >
                    {formatTimestampToTime(item?.timestamp)}
                  </Text>
                  {selectedChatItem?.groupName || item?.status === "Sent" ? (
                    <Image
                      w={16}
                      h={16}
                      alt="Status Icon"
                      tintColor={newDesignColors.white}
                      source={require("../../../../../assets/icons/singleTick.png")}
                    />
                  ) : (
                    isMyMessage &&
                    (item?.status === "Delivered" ||
                    item?.status === "UnRead" ? (
                      <Image
                        w={16}
                        h={16}
                        alt=""
                        tintColor={newDesignColors.white}
                        source={require("../../../../../assets/icons/doubleTickFilledGreen.png")}
                      />
                    ) : (
                      item?.status === "Read" && (
                        <Image
                          w={16}
                          h={16}
                          alt=""
                          source={require("../../../../../assets/icons/doubleTickFilledGreen.png")}
                        />
                      )
                    ))
                  )}
                </HStack>
              </VStack>
            </Pressable>
          </HStack>
        </Pressable>
      );
    }

    return (
      item?.text &&
      typeof item?.text == "string" && (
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
              p={12}
              pb={6}
              gap={6}
              maxWidth={293}
              borderRadius={12}
              alignSelf={isMyMessage ? "flex-end" : "flex-start"}
              bg={
                isMyMessage
                  ? newDesignColors.primaryColor
                  : newDesignColors.grey5
              }
              onLongPress={() => onLongPressCallback(item)}
            >
              <Text
                textAlign={isMyMessage ? "right" : "left"}
                variant={
                  isMyMessage ? "regularText12White" : "regularText12Black"
                }
              >
                {item?.text}
              </Text>

              <HStack gap={4} alignItems="center" alignSelf="flex-end">
                <Text
                  variant={
                    isMyMessage ? "regularText12White" : "regularText10Black1"
                  }
                  fontSize={9}
                >
                  {formatTimestampToTime(item?.timestamp)}
                </Text>
                {selectedChatItem?.groupName || item?.status === "Sent" ? (
                  <Image
                    w={12}
                    h={12}
                    alt="Status Icon"
                    tintColor={newDesignColors.white}
                    source={require("../../../../../assets/icons/singleTick.png")}
                  />
                ) : (
                  isMyMessage &&
                  (item?.status === "Delivered" || item?.status === "UnRead" ? (
                    <Image
                      w={16}
                      h={16}
                      alt=""
                      tintColor={newDesignColors.white}
                      source={require("../../../../../assets/icons/doubleTickFilledGreen.png")}
                    />
                  ) : (
                    item?.status === "Read" && (
                      <Image
                        w={16}
                        h={16}
                        alt=""
                        source={require("../../../../../assets/icons/doubleTickFilledGreen.png")}
                      />
                    )
                  ))
                )}
              </HStack>
            </Pressable>
          </HStack>
        </Pressable>
      )
    );
  }
);
