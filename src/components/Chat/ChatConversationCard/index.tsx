import { HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import React from "react";
import { useSelector } from "react-redux";
import { MsgTypes } from "../../../interfaces/ChatInterface";
import { formatTimestampWithMoment } from "../../../screens/Chat/ChatScreen/ChatScreen.helpers";
import { getUserLoginDetails } from "../../../store/selector";
import { newDesignColors } from "../../../styles/colors";
import { AvatarWithIndicator } from "../AvatarWithIndicator";
import { ConversationLastMessage } from "../ConversationLastMessage";
import { UnReadMessagesCount } from "../UnReadMessagesCount";
import { ChatConversationCardProps } from "./ChatConversationCard.interface";

export const ChatConversationCard = ({
  item,
  onPressCallback,
  onLongPressCallback,
  isConversationSelected,
}: ChatConversationCardProps) => {
  const userDetails = useSelector(getUserLoginDetails);

  const handlePress = () => onPressCallback(item);
  const handleLongPress = () => onLongPressCallback(item);

  const displayName = item?.groupName || item?.otherUserName;

  const displayImage = item?.groupName
    ? item?.groupImage
    : item?.otherUserImagePath;

  const defaultImage =
    // item?.userId === item?.otherUserId
    item?.isCricClubsSupport
      ? require("../../../../assets/icons/logo-CC.png")
      : item?.groupName
      ? require("../../../../assets/default/group.png")
      : require("../../../../assets/default/user-cc.png");

  return (
    <Pressable
      flex={1}
      bg={
        isConversationSelected
          ? newDesignColors.paleGreen
          : newDesignColors.white
      }
      onPress={handlePress}
      onLongPress={handleLongPress}
    >
      <HStack px={16} py={12} gap={12} flex={1} alignItems="center">
        {displayName && (
          <AvatarWithIndicator
            imagePath={displayImage}
            status={item?.status}
            isSelected={isConversationSelected}
            defaultImage={defaultImage}
          />
        )}
        <VStack gap={4} flex={1}>
          <HStack gap={8} alignItems="center" justifyContent="space-between">
            <Text variant="textMediumSemiBold">{displayName}</Text>
            {item?.lastMsgTimeStamp && (
              <Text variant="regularText12DotColor">
                {formatTimestampWithMoment(item?.lastMsgTimeStamp)}
              </Text>
            )}
          </HStack>
          <HStack gap={8} alignItems="center" justifyContent="space-between">
            <ConversationLastMessage
              lastMsg={item?.lastMsg}
              lastMsgType={item?.lastMsgType as MsgTypes}
              lastMessageDeletedMembers={item?.lastMessageDeletedMembers}
              userId={userDetails?.userId}
            />
            {item?.unReadCount > 0 && (
              <UnReadMessagesCount count={item?.unReadCount} />
            )}
          </HStack>
        </VStack>
      </HStack>
    </Pressable>
  );
};
