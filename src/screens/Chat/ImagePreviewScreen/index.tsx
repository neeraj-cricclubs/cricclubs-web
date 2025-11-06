import { Image, Text } from "@gluestack-ui/themed";
import React, { useEffect } from "react";
import { getSelectedChatItem } from "../../../store/selector";
import { useSelector } from "react-redux";
import { StackParamsList } from "../../../interfaces/NavigationInterface";
import { Dimensions } from "react-native";

const windowWidth = Dimensions.get("window").width;
const windowHeight = Dimensions.get("window").height;

export const ImagePreviewScreen = ({
  navigation,
  route,
}: StackParamsList<"ImagePreviewScreen">) => {
  const { imageUrl = "" } = route.params ?? {};

  const selectedChatItem = useSelector(getSelectedChatItem);

  useEffect(() => {
    navigation.setOptions({
      title: selectedChatItem?.groupName || selectedChatItem?.otherUserName,
      isGroupName: !!selectedChatItem?.groupName,
      isCricClubsSupport: selectedChatItem?.isCricClubsSupport,
      imagePath:
        selectedChatItem?.groupImage || selectedChatItem?.otherUserImagePath,
    });
  }, [navigation]);

  return (
    <Image w={windowWidth} h={windowHeight} alt="" source={{ uri: imageUrl }} />
  );
};
