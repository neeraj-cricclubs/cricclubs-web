import { HStack, Pressable, Spinner, Text, View } from "@gluestack-ui/themed";
import React, { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { TextStyle, ViewStyle } from "react-native";
import {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { TextVariants } from "../../config/variants";
import { newDesignColors } from "../styles/colors";
import { ConditionalRender } from "./ConditionalRender";
import { VoidFunction } from "./ModalWithRadioButton";

export interface CustomButtonProps {
  title: string;
  onPress: VoidFunction;
  textStyle?: TextStyle;
  pressableStyle?: ViewStyle;
  disabled?: boolean;
  textVariant?: TextVariants;
  prefix?: ReactNode;
  suffix?: ReactNode;
  loading?: boolean;
  suffixStyle?: ViewStyle;
  prefixStyle?: ViewStyle;
  type?: "normal" | "link";
}

const CustomButton = ({
  title,
  onPress = () => {},
  textStyle,
  pressableStyle,
  disabled,
  textVariant = "mediumText14White",
  prefix,
  suffix,
  loading,
  suffixStyle,
  prefixStyle,
  type = "normal",
}: CustomButtonProps) => {
  const { t } = useTranslation();

  const scale = useSharedValue(1);

  // const animatedStyle = useAnimatedStyle(() => ({
  //   transform: [{ scale: scale.value }],
  // }));

  const linkStyle =
    type === "link"
      ? {
          backgroundColor: "transparent",
          paddingHorizontal: 0,
          paddingVertical: 0,
        }
      : {};

  const linkTextStyle =
    type === "link" ? { color: newDesignColors.primaryColor } : {};

  return (
    // <Animated.View style={[animatedStyle]}>
    <Pressable
      onPressIn={() => (scale.value = withSpring(0.95, { damping: 10 }))}
      onPressOut={() => (scale.value = withSpring(1, { damping: 10 }))}
      onPress={() => !loading && onPress?.()}
      bg={newDesignColors.primaryColor}
      disabled={disabled}
      alignSelf="center"
      px={13}
      py={10}
      borderWidth={type === "link" ? 0 : 1}
      borderColor={newDesignColors.primaryColor}
      borderRadius={150}
      opacity={disabled ? 0.6 : 1}
      style={[pressableStyle, linkStyle]}
      gap={5}
      flexDirection="row"
      alignItems="center"
      justifyContent="center"
    >
      <ConditionalRender
        condition={!!loading}
        ifTrue={
          <View flex={1} alignItems="center" justifyContent="center">
            <HStack space="sm">
              <Spinner
                color={
                  type === "link"
                    ? newDesignColors.primaryColor
                    : newDesignColors.white
                }
              />
              <Text variant="boldText16White" style={linkTextStyle}>
                {t("PLEASE_WAIT")}
              </Text>
            </HStack>
          </View>
        }
        ifFalse={
          <HStack alignItems="center" style={suffixStyle}>
            <HStack alignItems="center" style={prefixStyle} gap={3}>
              {prefix}
              <Text
                variant={textVariant}
                style={{
                  ...textStyle,
                  textAlign: "center",
                  ...linkTextStyle,
                }}
              >
                {title}
              </Text>
            </HStack>
            {suffix}
          </HStack>
        }
      />
    </Pressable>
    // </Animated.View>
  );
};

export default CustomButton;
