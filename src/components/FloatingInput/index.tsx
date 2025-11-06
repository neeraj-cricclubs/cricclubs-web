import {
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import React, { useState } from "react";
import { ViewStyle } from "react-native";
import { variants } from "../../../config/variants";
import { newDesignColors } from "../../styles/colors";
import TextInput, { TextInputProps } from "../TextInput";

export interface FloatingInputProps extends TextInputProps {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  onClick?: () => void;
  isDefalutFocused?: boolean;
  required?: boolean;
  showEditIcon?: boolean;
  contentStyle?: ViewStyle;
  readonly?: boolean;
}

export const FloatingInput = ({
  label,
  value,
  onChange,
  isDefalutFocused = false,
  required = false,
  showEditIcon = true,
  contentStyle,
  readonly = false,
  onClick,
  ...props
}: FloatingInputProps) => {
  const [isFocused, setIsFocused] = useState(isDefalutFocused);

  return (
    <Pressable
      onPress={(e) => {
        onClick?.();
        !readonly && setIsFocused(true);
      }}
      h={53}
      // my={6}
      py={10}
      px={15}
      rounded={15}
      borderWidth={1}
      position="relative"
      justifyContent="center"
      bg={readonly ? newDesignColors.backgroundColor : newDesignColors.white}
      borderColor={newDesignColors.borderColor}
      style={contentStyle}
    >
      {!isFocused && (
        <HStack alignItems="center" justifyContent="space-between">
          <View>
            <HStack gap={3}>
              <Text variant={value ? "mediumText" : "mediumText12Black"}>
                {label}
              </Text>
              {required && <Text variant="mediumText9Red">{"*"}</Text>}
            </HStack>
            {value && (
              <VStack h={28} justifyContent="center">
                <Text variant={"mediumText12Black"}>{value}</Text>
              </VStack>
            )}
          </View>
          {showEditIcon && !readonly && (
            <Pressable onPress={() => !readonly && setIsFocused(true)}>
              <Image
                h={23}
                w={23}
                alt=""
                source={require("../../../assets/icons/edit.png")}
              />
            </Pressable>
          )}
        </HStack>
      )}
      {isFocused && (
        <View position="relative">
          <HStack gap={3}>
            <Text variant={"mediumText"}>{label}</Text>
            {required && <Text variant="mediumText9Red">{"*"}</Text>}
          </HStack>
          <TextInput
            inputStyle={{
              ...variants.input.mediumText12Black,
            }}
            value={value}
            onChange={onChange}
            onBlur={() => setIsFocused(false)}
            autoFocus={true}
            {...props}
          />
        </View>
      )}
    </Pressable>
  );
};
