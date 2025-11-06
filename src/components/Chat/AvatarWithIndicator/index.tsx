import { Image, VStack } from "@gluestack-ui/themed";
import { checkifBaseURLIsAlreadyInString } from "../../../screens/Chat/ChatScreen/ChatScreen.helpers";
import { RESOURCE_URL } from "../../../utils/constants";
import { ConversationStatusIndicator } from "../ConversationStatusIndicator";
import React from "react";
import { ImageStyle } from "react-native";

interface AvatarWithIndicatorProps {
  status?: string;
  defaultImage: any;
  isSelected: boolean;
  showStatus?: boolean;
  imageStyle?: ImageStyle;
  imagePath?: string | null;
}

export const AvatarWithIndicator = ({
  status,
  imagePath,
  isSelected,
  imageStyle,
  defaultImage,
  showStatus = true,
}: AvatarWithIndicatorProps) => {
  const imageSource =
    imagePath && imagePath !== null
      ? { uri: checkifBaseURLIsAlreadyInString(RESOURCE_URL, imagePath) }
      : defaultImage;

  return (
    <VStack position="relative">
      <Image
        w={48}
        h={48}
        alt=""
        borderRadius={24}
        source={imageSource}
        style={imageStyle}
      />
      {showStatus && (
        <ConversationStatusIndicator isSelected={isSelected} status={status} />
      )}
    </VStack>
  );
};
