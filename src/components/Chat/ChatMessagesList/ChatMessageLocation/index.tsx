import { HStack, Pressable } from "@gluestack-ui/themed";
import React, { memo, useCallback, useMemo } from "react";
import { Linking, Platform } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useSelector } from "react-redux";
import { ChatController } from "../../../../controllers/ChatController";
import { ChatMessages } from "../../../../interfaces/ChatInterface";
import { getSelectedMsgsForDeletion } from "../../../../store/selector";
import { newDesignColors } from "../../../../styles/colors";
import { ChatMessageCheckBox } from "../ChatMessageCheckBox";
import { MessageTimestamp } from "../MessageTimestamp";

export const ChatMessageLocation = memo(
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

    const location =
      typeof item.text === "object" && item.text !== null
        ? {
            latitude: parseFloat(item.text.lat),
            longitude: parseFloat(item.text.long),
          }
        : null;

    const openMap = () => {
      if (location) {
        const url = `https://maps.google.com/maps?q=${location.latitude},${location.longitude}&z=17&hl=en`;
        Linking.openURL(url);
      }
    };

    return Platform.OS !== "web" ? (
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
            onPress={openMap}
            onLongPress={() => onLongPressCallback(item)}
          >
            {location && (
              <MapView
                style={{ width: 232, height: 232, borderRadius: 8 }}
                initialRegion={{
                  latitude: location.latitude,
                  longitude: location.longitude,
                  latitudeDelta: 0.0922,
                  longitudeDelta: 0.0421,
                }}
              >
                <Marker
                  coordinate={{
                    latitude: location.latitude,
                    longitude: location.longitude,
                  }}
                />
              </MapView>
            )}

            <MessageTimestamp
              status={item?.status}
              isMyMessage={isMyMessage}
              timestamp={item?.timestamp}
            />
          </Pressable>
        </HStack>
      </Pressable>
    ) : (
      <></>
    );
  }
);
