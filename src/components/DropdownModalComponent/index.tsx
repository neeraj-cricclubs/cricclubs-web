import { HStack, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { newDesignColors } from "../../styles/colors";
import { ViewStyle } from "react-native";
import React from "react";
import { HtmlEntitiesText } from "../HtmlEntitiesText";

interface FloatingDropdownModalComponentProps {
  title: string;
  value?: string;
  onPress: () => void;
  containerStyle?: ViewStyle;
}

export const FloatingDropdownModalComponent = ({
  title,
  value,
  onPress,
  containerStyle,
}: FloatingDropdownModalComponentProps) => {
  return (
    <Pressable
      h={53}
      px={15}
      py={10}
      borderWidth={1}
      borderRadius={15}
      onPress={onPress}
      justifyContent="center"
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
      style={containerStyle}
    >
      <HStack alignItems="center" justifyContent="space-between">
        <VStack gap={7} w={"80%"} justifyContent="center">
          {title && (
            <Text variant="mediumTextDotColor" numberOfLines={1}>
              {title}
            </Text>
          )}
          {value && (
            // <Text variant="cardText" numberOfLines={1}>
            //   {value}
            // </Text>
            <HtmlEntitiesText
              text={value}
              variant={"cardText"}
              numberOfLines={1}
            />
          )}
        </VStack>
        <Image
          style={{ width: 23, height: 23 }}
          source={require("../../../assets/icons/arrow_drop_down.png")}
          alt=""
        />
      </HStack>
    </Pressable>
  );
};
