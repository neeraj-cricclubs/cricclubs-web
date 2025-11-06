import { HStack, Pressable, Switch, Text, VStack } from "@gluestack-ui/themed";
import React from "react";
import { colors } from "../styles/colors";
import { TextStyle, ViewStyle } from "react-native";
import { TextVariants } from "../../config/variants";

interface ToggleSwitchProps {
  label: string;
  value: boolean;
  subLabel?: string;
  disabled?: boolean;
  labelStyle?: TextStyle;
  subLabelStyle?: ViewStyle;
  labelVariant?: TextVariants;
  constainerStyle?: ViewStyle;
  subLabelVariant?: TextVariants;
  onToggle: (value: boolean) => void;
  actionButton?: {
    label: string;
    onPress: () => void;
    actionButtonTextStyle?: TextStyle;
    actionButtonStyle?: ViewStyle;
  };
}

export const ToggleSwitchComponent: React.FC<ToggleSwitchProps> = ({
  label,
  value,
  onToggle,
  disabled,
  subLabel,
  labelStyle,
  subLabelStyle,
  constainerStyle,
  labelVariant = "mediumTextDotColor",
  subLabelVariant = "regularText10DotColor",
  actionButton,
}) => {
  return (
    <VStack style={constainerStyle} py={9} px={10}>
      <HStack alignItems="center" justifyContent="space-between">
        <VStack gap={5} flex={1}>
          <Text fontSize={13} variant={labelVariant} style={labelStyle}>
            {label}
          </Text>
          {subLabel && (
            <Text fontSize={13} variant={subLabelVariant} style={subLabelStyle}>
              {subLabel}
            </Text>
          )}
        </VStack>
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{
            true: colors.switchEnabledColor,
            false: colors.switchDisabledColor,
          }}
          size="sm"
          disabled={disabled}
        />
      </HStack>
      {actionButton && (
        <Pressable
          onPress={actionButton.onPress}
          style={actionButton?.actionButtonStyle}
          mt={5}
          p={8}
          borderRadius={8}
          bg={colors.primaryColor}
          alignSelf="flex-start"
        >
          <Text
            style={actionButton?.actionButtonTextStyle}
            fontSize={12}
            color={colors.white}
            fontWeight="600"
          >
            {actionButton.label}
          </Text>
        </Pressable>
      )}
    </VStack>
  );
};
