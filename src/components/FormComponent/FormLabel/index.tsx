import { HStack, Text } from "@gluestack-ui/themed";
import React from "react";
import { newDesignColors } from "../../../styles/colors";
import { FormLabelProps } from "./FormLabel.interface";

export const FormLabel = ({ title, required, style }: FormLabelProps) => {
  return (
    <HStack alignItems="center" gap={5} style={style}>
      <Text variant="semiBoldText12Black">{title}</Text>
      {required && <Text color={newDesignColors.red}>*</Text>}
    </HStack>
  );
};
