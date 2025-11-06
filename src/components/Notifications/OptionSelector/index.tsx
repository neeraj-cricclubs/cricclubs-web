import { HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import React from "react";
import { newDesignColors } from "../../../styles/colors";
import { OptionSelectorProps } from "./OptionSelector.interface";

export const OptionSelector = ({
  label,
  onPress,
  selected = false,
}: OptionSelectorProps) => (
  <Pressable onPress={onPress}>
    <HStack
      px={13}
      py={19}
      borderWidth={1}
      borderRadius={15}
      alignItems="center"
      justifyContent="space-between"
      borderColor={newDesignColors.borderColor}
    >
      <Text variant="semiBoldText12Black">{label}</Text>
      <VStack
        w={12}
        h={12}
        borderWidth={1}
        borderRadius={6}
        alignItems="center"
        justifyContent="center"
        borderColor={
          selected ? newDesignColors.primaryColor : newDesignColors.borderColor
        }
      >
        {selected && (
          <VStack
            w={6}
            h={6}
            borderRadius={3}
            bg={newDesignColors.primaryColor}
          />
        )}
      </VStack>
    </HStack>
  </Pressable>
);
