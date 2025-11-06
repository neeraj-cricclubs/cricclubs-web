import { Text, VStack } from "@gluestack-ui/themed";
import React from "react";
import { newDesignColors } from "../../styles/colors";

export const UnReadMessagesCount = ({ count }: { count: number }) => {
  return (
    <VStack
      w={20}
      h={20}
      borderRadius={10}
      alignItems="center"
      justifyContent="center"
      bg={newDesignColors.primaryColor}
    >
      <Text variant="regularText12White">{count}</Text>
    </VStack>
  );
};
