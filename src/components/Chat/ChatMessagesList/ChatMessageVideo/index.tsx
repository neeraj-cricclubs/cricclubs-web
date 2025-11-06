import { HStack, Pressable } from "@gluestack-ui/themed";
import React, { memo, useCallback, useMemo, useState } from "react";
import Video, { OnLoadData } from "react-native-video";
import { useSelector } from "react-redux";
import { ChatController } from "../../../../controllers/ChatController";
import { ChatMessages } from "../../../../interfaces/ChatInterface";
import { getSelectedMsgsForDeletion } from "../../../../store/selector";
import { newDesignColors } from "../../../../styles/colors";
import { RESOURCE_URL } from "../../../../utils/constants";
import { ChatMessageCheckBox } from "../ChatMessageCheckBox";
import { MessageTimestamp } from "../MessageTimestamp";

export const ChatMessageVideo = memo(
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

    const [dimensions, setDimensions] = useState<{
      width: number;
      height: number;
    }>({
      width: 232, // Default width
      height: 0, // Dynamic height to be calculated
    });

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

    const handleVideoLoad = (data: OnLoadData) => {
      const { width, height } = data.naturalSize;
      const calculatedWidth = dimensions.width; // Keep a consistent width
      const calculatedHeight = (height / width) * calculatedWidth; // Maintain aspect ratio
      setDimensions({ width: calculatedWidth, height: calculatedHeight });
    };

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
            my={8}
            pb={26}
            borderRadius={8}
            position="relative"
            bg={
              isMyMessage ? newDesignColors.primaryColor : newDesignColors.grey5
            }
            alignSelf={isMyMessage ? "flex-end" : "flex-start"}
            onLongPress={() => onLongPressCallback(item)}
          >
            <Video
              source={{ uri: `${RESOURCE_URL}${item?.text}` }}
              style={{
                // width: 232, height: 352,
                width: dimensions.width,
                height: dimensions.height || 200, // Fallback height until loaded
                borderRadius: 8,
              }}
              controls={true}
              onLoad={handleVideoLoad}
              resizeMode="contain"
              paused={true}
            />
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
);
