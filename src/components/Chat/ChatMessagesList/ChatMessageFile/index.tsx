import { HStack, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import moment from "moment";
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { ChatController } from "../../../../controllers/ChatController";
import { ChatMessages } from "../../../../interfaces/ChatInterface";
import { getSelectedMsgsForDeletion } from "../../../../store/selector";
import { newDesignColors } from "../../../../styles/colors";
import { getFileExtension, getFileSize } from "../../../../utils/common";
import { RESOURCE_URL } from "../../../../utils/constants";
import { ChatMessageCheckBox } from "../ChatMessageCheckBox";
import { MessageTimestamp } from "../MessageTimestamp";

export const ChatMessageFile = memo(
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

    const [fileSize, setFileSize] = useState<string | null>(null);

    const isChecked = useMemo(
      () => selectedMsgsForDeletion.includes(item?.messageId),
      [selectedMsgsForDeletion]
    );

    const formattedDate = useMemo(
      () => moment(item?.timestamp).format("DD MMM, YYYY"),
      [item]
    );

    const handlePressCheckBox = useCallback(() => {
      chatController.updateSelectedMessages({
        selectedMsgsForDeletion,
        messageId: item?.messageId,
        isChecked: !isChecked,
      });
    }, [isChecked, selectedMsgsForDeletion]);

    useEffect(() => {
      const fetchFileSize = async () => {
        const size = await getFileSize(`${RESOURCE_URL}${item?.text}`);

        setFileSize(size);
      };

      fetchFileSize();
    }, [item]);

    return (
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
              px={8}
              pt={12}
              pb={26}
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
              <HStack gap={8}>
                <Image
                  w={32}
                  h={32}
                  alt=""
                  rounded={4}
                  source={require("../../../../../assets/icons/pdf.png")}
                />

                <VStack gap={2} maxWidth={170}>
                  <Text
                    numberOfLines={1}
                    maxWidth={156}
                    variant={
                      isMyMessage ? "mediumText14White" : "mediumText14Black"
                    }
                  >
                    {item?.fileType}
                  </Text>
                  <HStack gap={6} alignItems="center">
                    <Text
                      variant={
                        isMyMessage
                          ? "regularText10White"
                          : "regularText10Black1"
                      }
                    >
                      {formattedDate}
                    </Text>
                    {fileSize && (
                      <HStack gap={6} alignItems="center">
                        <VStack
                          w={4}
                          h={4}
                          borderRadius={2}
                          bg={
                            isMyMessage
                              ? newDesignColors.white
                              : newDesignColors.black1
                          }
                        />
                        <Text
                          variant={
                            isMyMessage
                              ? "regularText10White"
                              : "regularText10Black1"
                          }
                        >
                          {fileSize}
                        </Text>
                      </HStack>
                    )}
                    <VStack
                      w={4}
                      h={4}
                      borderRadius={2}
                      bg={
                        isMyMessage
                          ? newDesignColors.white
                          : newDesignColors.black1
                      }
                    />
                    <Text
                      textTransform="uppercase"
                      variant={
                        isMyMessage
                          ? "regularText10White"
                          : "regularText10Black1"
                      }
                    >
                      {getFileExtension(item?.fileType)}
                    </Text>
                  </HStack>
                </VStack>

                {!isMyMessage && (
                  <Image
                    w={20}
                    h={20}
                    alt=""
                    source={require("../../../../../assets/icons/download.png")}
                  />
                )}
              </HStack>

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
