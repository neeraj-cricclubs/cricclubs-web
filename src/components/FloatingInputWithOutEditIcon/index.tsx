import { Pressable, Text, View, VStack } from "@gluestack-ui/themed";
import React, { useState } from "react";
import { variants } from "../../../config/variants";
import { newDesignColors } from "../../styles/colors";
import { ConditionalRender } from "../ConditionalRender";
import TextInput from "../TextInput";
import { FloatingInputWithOutEditIconProps } from "./FloatingInputWithOutEditIcon.interface";

export const FloatingInputWithOutEditIcon: React.FC<
  FloatingInputWithOutEditIconProps
> = ({
  label,
  value = "",
  onChange,
  isDefaultFocused = false,
  required = false,
  contentStyle,
  type,
  error,
  onclickFocused,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(isDefaultFocused);

  const handleFocus = () => {
    onclickFocused?.();
    setIsFocused(true);
  };

  const handleBlur = () => setIsFocused(false);

  return (
    <View style={contentStyle}>
      <Pressable
        h={60}
        px={16}
        borderWidth={1}
        borderRadius={15}
        justifyContent="center"
        bg={newDesignColors.grey2}
        borderColor={newDesignColors.borderColor}
        onPress={handleFocus}
      >
        <VStack gap={11}>
          <Text variant="mediumText12Grey1">{label}</Text>
          {/* {!isFocused ? (
          value ? (
            type === 'password' ? (
              <TextInput
                value={value}
                editable={false}
                onChange={() => {}}
                secureTextEntry={type === 'password'}
                inputStyle={{
                  ...variants.input.semiBoldText11Black,
                  height: 16,
                }}
                type={type}
                {...props}
              />
            ) : (
              <Text h={16} variant="semiBoldText11Black">
                {value}
              </Text>
            )
          ) : null
        ) : ( */}
          {(isFocused || value) && (
            <TextInput
              editable={isFocused}
              secureTextEntry={type === "password"}
              autoFocus
              value={value}
              onChange={onChange}
              onBlur={handleBlur}
              inputStyle={{
                flex: 1,
                height: "100%",
                ...variants.input.semiBoldText11Black,
              }}
              type={type}
              {...props}
            />
          )}
          {/* )} */}
        </VStack>
      </Pressable>
      <ConditionalRender
        condition={!!error}
        ifTrue={
          <Text variant="regularText10Red" pl={10} mt={5}>
            {error as string}
          </Text>
        }
        ifFalse={<></>}
      />
    </View>
  );
};
