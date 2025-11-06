import { HStack, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import React from "react";
import { newDesignColors } from "../../styles/colors";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { InfoCardDropdownProps } from "./InfoCardDropdown.interfaces";

export const InfoCardDropdown = ({
  title,
  value,
  onPress,
  suffix,
  style = {},
  required = false,
  hideDropdownIcon = false,
  titleStyle = {},
}: InfoCardDropdownProps) => {
  return (
    <Pressable
      maxHeight={200}
      minHeight={53}
      justifyContent="center"
      px={15}
      onPress={onPress}
      bg={newDesignColors.white}
      borderWidth={1}
      borderRadius={15}
      borderColor={newDesignColors.borderColor}
      style={style}
    >
      <HStack alignItems="center" justifyContent="space-between" py={3}>
        <VStack gap={6} justifyContent="center" w={"90%"} style={titleStyle}>
          {!!title && (
            <HStack alignItems="center" gap={5}>
              <Text
                variant={value ? "mediumText" : "mediumText12Black"}
                // numberOfLines={1}
              >
                {String(`${title}`)}
              </Text>
              {required && <Text color={newDesignColors.red}>*</Text>}
            </HStack>
          )}

          {!!value && (
            <HtmlEntitiesText
              text={String(value)}
              variant="cardText"
              numberOfLines={1}
            />
          )}
        </VStack>
        <HStack alignItems="center" gap={3}>
          {suffix}
          {!hideDropdownIcon && (
            <Image
              style={{ width: 23, height: 23 }}
              source={require("../../../assets/icons/arrow_drop_down.png")}
              alt=""
            />
          )}
        </HStack>
      </HStack>
    </Pressable>
  );
};
