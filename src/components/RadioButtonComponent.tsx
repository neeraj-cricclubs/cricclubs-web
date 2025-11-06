import {
  CircleIcon,
  Radio,
  RadioIcon,
  RadioIndicator,
  RadioLabel,
} from "@gluestack-ui/themed";
import { colors } from "../styles/colors";
import React from "react";

interface RadioButtonComponentProps {
  label: string;
  value: string;
  selectedValue: string;
}

export const RadioButtonComponent = ({
  label,
  value,
  selectedValue,
}: RadioButtonComponentProps) => {
  return (
    <Radio value={value} size="md">
      <RadioIndicator
        mr="$2"
        w={20}
        h={20}
        borderColor={
          selectedValue === value ? colors.primaryColor1 : colors.borderColor3
        }
      >
        <RadioIcon as={CircleIcon} w={15} h={15} color={colors.primaryColor1} />
      </RadioIndicator>
      <RadioLabel fontSize={16}>{label}</RadioLabel>
    </Radio>
  );
};
