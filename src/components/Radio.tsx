import { Pressable, View, VStack } from "@gluestack-ui/themed";
import React, { ReactNode } from "react";
import { TextStyle, ViewStyle } from "react-native";
import { TextVariants } from "../../config/variants";
import { newDesignColors } from "../styles/colors";
import { HtmlEntitiesText } from "./HtmlEntitiesText";

interface RadioProps {
  label?: string;
  isActive: boolean;
  handlePress?: () => void;
  subLabel?: string;
  children?: ReactNode;
  pressableStyle?: ViewStyle;
  labelStyle?: TextStyle;
  subLabelStyle?: TextStyle;
  radioButtonStyle?: ViewStyle;
  labelVariant?: TextVariants;
  subLabelVariant?: TextVariants;
  labelContainerStyle?: ViewStyle;
}

export const Radio = ({
  label,
  isActive,
  subLabel,
  children,
  labelStyle,
  handlePress,
  subLabelStyle,
  pressableStyle,
  radioButtonStyle,
  labelVariant = "textSemiBoldMedium",
  subLabelVariant = "textSemiBoldMedium",
  labelContainerStyle,
}: RadioProps) => {
  return (
    <Pressable
      alignItems="center"
      py={"$2"}
      flexDirection="row"
      onPress={handlePress}
      style={pressableStyle}
    >
      <View
        borderWidth={isActive ? 1.5 : 2}
        h={19}
        w={19}
        rounded={19}
        borderColor={
          isActive ? newDesignColors.orange : newDesignColors.borderColor
        }
        style={radioButtonStyle}
        justifyContent="center"
        alignItems="center"
      >
        {isActive && (
          <View
            h={10}
            w={10}
            borderRadius={10}
            bg={newDesignColors.orange}
          ></View>
        )}
      </View>

      {label && (
        <VStack ml={15} style={labelContainerStyle}>
          <HtmlEntitiesText
            text={label}
            variant={labelVariant}
            style={labelStyle}
          />
          {subLabel && (
            <HtmlEntitiesText
              text={subLabel}
              variant={subLabelVariant}
              style={subLabelStyle}
            />
          )}
        </VStack>
      )}
      {children}
    </Pressable>
  );
};
