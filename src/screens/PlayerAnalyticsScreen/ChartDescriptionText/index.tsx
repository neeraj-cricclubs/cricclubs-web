import { Card, Text, VStack } from "@gluestack-ui/themed";
import React from "react";
import { newDesignColors } from "../../../styles/colors";

export const ChartDescriptionText = ({ text }: { text: string }) => {
  return (
    <Card mb={8} px={10} mx={13} py={10} borderRadius={8} borderWidth={1} borderColor={newDesignColors.borderColor} bg={newDesignColors.white}>
      <VStack pl={10} borderLeftWidth={2} borderColor={newDesignColors.orange}>
        <Text py={2} variant="semiBoldText12Black">{text}</Text>
      </VStack>
    </Card>
  );
};
