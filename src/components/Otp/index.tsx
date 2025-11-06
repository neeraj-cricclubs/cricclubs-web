import { HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import React from "react";
import { newDesignColors } from "../../styles/colors";

interface OtpFieldsProps {
  text: string;
  onPress: () => void;
}

export const OtpFields = ({ text, onPress }: OtpFieldsProps) => {
  const isBoxActive = (index: number) => {
    return index <= text?.length - 1;
  };

  const isNextBox = (index: number) => {
    return index === text?.length; // The next box to be filled
  };

  const boxNumber = (index: number) => {
    return index <= text?.length - 1 ? text.charAt(index) : "";
  };

  return (
    <Pressable flex={1} h={50} onPress={onPress}>
      <HStack alignItems="center" justifyContent="space-between">
        {[0, 1, 2, 3, 4, 5].map((num, index) => {
          return (
            <React.Fragment key={index}>
              <VStack
                w={50}
                h={50}
                borderWidth={1}
                borderRadius={15}
                alignItems={"center"}
                justifyContent={"center"}
                backgroundColor={
                  isBoxActive(index)
                    ? newDesignColors.primaryColor
                    : newDesignColors.white
                }
                borderColor={
                  isNextBox(index)
                    ? newDesignColors.primaryColor
                    : newDesignColors.borderColor
                }
              >
                <Text key={`${num}`} variant="semiBoldText12White">
                  {boxNumber(num)}
                </Text>
              </VStack>
            </React.Fragment>
          );
        })}
      </HStack>
    </Pressable>
  );
};
