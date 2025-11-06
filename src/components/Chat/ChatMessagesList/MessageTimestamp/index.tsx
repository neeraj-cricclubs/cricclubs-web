import { HStack, Image, Text } from "@gluestack-ui/themed";
import React from "react";
import { useSelector } from "react-redux";
import { getSelectedChatItem } from "../../../../store/selector";
import { newDesignColors } from "../../../../styles/colors";
import {
  convertToTimeString,
  formatTimestampToTime,
} from "../../../../utils/common";

export const MessageTimestamp = ({
  status,
  timestamp,
  isMyMessage,
}: {
  status: "Sent" | "Read" | "UnRead" | "Delivered";
  timestamp: string;
  isMyMessage: boolean;
}) => {
  const selectedChatItem = useSelector(getSelectedChatItem);

  return isMyMessage ? (
    <HStack
      gap={4}
      right={8}
      bottom={4}
      alignItems="center"
      position="absolute"
    >
      <Text variant="regularText12White" fontSize={9}>
        {convertToTimeString(timestamp)}
      </Text>

      {selectedChatItem?.groupName || status === "Sent" ? (
        <Image
          w={16}
          h={16}
          alt="Status Icon"
          tintColor={newDesignColors.white}
          source={require("../../../../../assets/icons/singleTick.png")}
        />
      ) : status === "Delivered" || status === "UnRead" ? (
        <Image
          w={16}
          h={16}
          alt=""
          tintColor={newDesignColors.white}
          source={require("../../../../../assets/icons/doubleTickFilledGreen.png")}
        />
      ) : (
        status === "Read" && (
          <Image
            w={16}
            h={16}
            alt="Status Icon"
            source={require("../../../../../assets/icons/doubleTickFilledGreen.png")}
          />
        )
      )}
    </HStack>
  ) : (
    <Text
      right={8}
      bottom={6}
      fontSize={9}
      position="absolute"
      variant="regularText10Black1"
    >
      {/* {convertToTimeString(timestamp)} */}
      {formatTimestampToTime(timestamp)}
    </Text>
  );
};
