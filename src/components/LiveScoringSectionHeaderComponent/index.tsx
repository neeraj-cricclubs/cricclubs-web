import {
  Divider,
  HStack,
  Image,
  Pressable,
  Text,
  View,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { ViewStyle } from "react-native";
import { newDesignColors } from "../../styles/colors";

interface LiveScoringSectionHeaderComponentProps {
  title: string;
  onPress: () => void;
  hideDivider?: boolean;
  isMoreClicked: boolean;
  hideViewMore?: boolean;
  showrightArrow?: boolean;
  containerStyle?: ViewStyle;
}

export const LiveScoringSectionHeaderComponent = ({
  title,
  onPress,
  isMoreClicked,
  hideViewMore,
  showrightArrow = false,
  hideDivider = false,
  containerStyle,
}: LiveScoringSectionHeaderComponentProps) => {
  return (
    <HStack
      my={10}
      px={13}
      alignItems="center"
      justifyContent="space-between"
      style={containerStyle}
    >
      <Text variant="semiBoldText15Black">{title}</Text>
      {!hideDivider && (
        <View ml={20} flex={1}>
          <Divider h={1} bg={newDesignColors.borderColor} />
        </View>
      )}
      {!hideViewMore && (
        <Pressable onPress={onPress} ml={20}>
          <HStack alignItems="center">
            <Text mr={5} variant="mediumText10">
              {isMoreClicked ? t("VIEW_LESS") : t("VIEW_MORE")}
            </Text>
            <Image
              source={
                showrightArrow
                  ? require("../../../assets/icons/arrowCircleRight.png")
                  : isMoreClicked
                  ? require("../../../assets/icons/arrowCircleUp.png")
                  : require("../../../assets/icons/arrowCircleDown.png")
              }
              width={14}
              height={14}
              alt=""
              tintColor={newDesignColors.primaryColor}
            />
          </HStack>
        </Pressable>
      )}
    </HStack>
  );
};
