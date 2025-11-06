import React from "react";
import { Text, VStack } from "@gluestack-ui/themed";
import { newDesignColors } from "../../../styles/colors";
import { OptionSectionProps } from "./OptionSection.interface";
import { OptionSelector } from "../OptionSelector";

export const OptionSection = ({
  title,
  options,
  selectedIndex,
  onSelect,
}: OptionSectionProps) => (
  <VStack
    px={10}
    py={15}
    mx={13}
    mb={15}
    gap={10}
    borderWidth={1}
    borderRadius={10}
    bg={newDesignColors.white}
    borderColor={newDesignColors.borderColor}
  >
    <Text variant="semiBoldText13Black">{title}</Text>
    {options.map((option, index) => (
      <OptionSelector
        key={index}
        label={option.label}
        selected={selectedIndex === index}
        onPress={() => onSelect(index)}
      />
    ))}
  </VStack>
);
