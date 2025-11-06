import { HStack, Pressable, Text, View } from "@gluestack-ui/themed";
import React from "react";
import { ViewStyle } from "react-native";
import Tick from "../../assets/svgs/tick.svg";
import { TextVariants } from "../../config/variants";
import { newDesignColors } from "../styles/colors";

interface CheckBoxProps {
  disabled?: boolean;
  checked?: boolean;
  label?: string;
  onPress?: (checked: boolean) => void;
  style?: ViewStyle;
  labelStyle?: ViewStyle;
  checkBoxStyle?: ViewStyle;
  labelVariant?: TextVariants;
}

export const CheckBox = ({
  label,
  style,
  onPress,
  checked,
  disabled,
  labelStyle,
  checkBoxStyle,
  labelVariant = "mediumTextBlack",
}: CheckBoxProps) => {
  return (
    <Pressable
      pb={"$3"}
      opacity={disabled ? 0.3 : 1}
      style={style}
      onPress={() => !disabled && onPress?.(!checked)}
    >
      <HStack alignItems="center" justifyContent="space-between">
        <View
          h={22}
          w={22}
          rounded={7}
          borderWidth={1}
          alignItems="center"
          justifyContent="center"
          borderColor={newDesignColors.borderColor}
          bg={checked ? newDesignColors.primaryColor : newDesignColors.white}
          style={checkBoxStyle}
        >
          {checked && <Tick />}
        </View>
        {label && (
          <Text ml={20} flex={1} style={labelStyle} variant={labelVariant}>
            {/* <Text ml={20} flex={1} variant="mediumTextBlack"> */}
            {label}
          </Text>
        )}
      </HStack>
    </Pressable>
  );
};
