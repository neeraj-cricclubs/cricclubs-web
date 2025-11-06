import { HStack, Image, Pressable } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React, { memo, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { ChatController } from "../../../../controllers/ChatController";
import { ChatMessages } from "../../../../interfaces/ChatInterface";
import { AppStackParamList } from "../../../../routes/AppStack";
import { getSelectedMsgsForDeletion } from "../../../../store/selector";
import { newDesignColors } from "../../../../styles/colors";
import { RESOURCE_URL } from "../../../../utils/constants";
import { ChatMessageCheckBox } from "../ChatMessageCheckBox";
import { MessageTimestamp } from "../MessageTimestamp";

export const ChatMessageImage = memo(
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
    const navigation = useNavigation<NavigationProp<AppStackParamList>>();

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
            borderRadius={8}
            position="relative"
            bg={
              isMyMessage ? newDesignColors.primaryColor : newDesignColors.grey5
            }
            alignSelf={isMyMessage ? "flex-end" : "flex-start"}
            onPress={() =>
              navigation.navigate("ImagePreviewScreen", {
                imageUrl: `${RESOURCE_URL}${item?.text}`,
              })
            }
            onLongPress={() => onLongPressCallback(item)}
          >
            <Image
              w={232}
              h={232}
              alt=""
              rounded={8}
              source={{ uri: `${RESOURCE_URL}${item?.text}` }}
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
