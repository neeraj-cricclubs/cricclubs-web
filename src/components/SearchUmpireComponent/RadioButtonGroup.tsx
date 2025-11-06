import { HStack } from "@gluestack-ui/themed";
import React from "react";
import { Radio } from "../Radio";
import { DataItem } from "./interface";

interface RadioButtonGroupProps {
  data: DataItem[];
  selected: DataItem;
  onSelect: (item: DataItem) => void;
}

export const RadioButtonGroup = ({
  data,
  selected,
  onSelect,
}: RadioButtonGroupProps) => (
  <HStack gap={10}>
    {data.map((item) => (
      <Radio
        key={item.id}
        label={item.label}
        handlePress={() => onSelect(item)}
        isActive={selected.label === item.label}
        labelContainerStyle={{ marginLeft: 5 }}
      />
    ))}
  </HStack>
);
