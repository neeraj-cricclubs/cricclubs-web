import { Text, VStack } from "@gluestack-ui/themed";
import moment from "moment";
import React from "react";
import { newDesignColors } from "../../../../styles/colors";

interface DateSeparatorProps {
  date: string;
}

export const DateSeparator = ({ date }: DateSeparatorProps) => {
  return (
    <VStack
      my={7}
      py={4}
      px={8}
      alignSelf="center"
      borderRadius={4}
      bg={newDesignColors.white}
    >
      <Text variant="mediumText12Black">
        {moment(date).format("MMMM D, YYYY")}
      </Text>
    </VStack>
  );
};
