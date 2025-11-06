import { HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import React from "react";
import { newDesignColors } from "../../../styles/colors";

interface QuizOptionProps {
  label: string;
  optionLetter: string;
  isSelected: boolean;
  onSelect: () => void;
}

export const QuizOption: React.FC<QuizOptionProps> = ({
  label,
  optionLetter,
  isSelected,
  onSelect,
}) => {
  return (
    <Pressable mb={15} onPress={onSelect}>
      <HStack gap={10} alignItems="center" borderRadius={10}>
        <VStack
          w={26}
          h={26}
          borderRadius={13}
          alignItems="center"
          justifyContent="center"
          bg={
            isSelected
              ? newDesignColors.primaryColor
              : newDesignColors.backgroundColor
          }
          borderWidth={1}
          borderColor={
            isSelected
              ? newDesignColors.primaryColor
              : newDesignColors.backgroundColor
          }
        >
          <Text
            variant={isSelected ? "semiBoldText11White" : "semiBoldText11Black"}
          >
            {optionLetter}
          </Text>
        </VStack>

        <Text variant="mediumText14Black">{label}</Text>
      </HStack>
    </Pressable>
  );
};
