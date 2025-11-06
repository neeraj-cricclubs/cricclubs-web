import { FlashList } from "@shopify/flash-list";
import React, { useCallback, useEffect, useState } from "react";
import { IdValue } from "../interfaces/ScoringInterface";
import { Radio } from "./Radio";
import { View } from "@gluestack-ui/themed";

interface RadioButtonGroupComponentProps {
  data: IdValue[];
  value?: IdValue;
  onSelect?: (IdValue) => void;
}

export const RadioButtonGroupComponent = ({
  data,
  value,
  onSelect,
}: RadioButtonGroupComponentProps) => {
  const [selectedValue, setSelectedValue] = useState(value);

  useEffect(() => {
    setSelectedValue(value);
  }, [value]);

  const handleChange = (id: string) => {
    const foundKey = data?.find((item) => item?.id === id);
    const result = foundKey ? foundKey : undefined;
    setSelectedValue(result);
    onSelect?.(result);
  };

  const renderItem = useCallback(({ item, index, extraData }) => {
    return (
      <View w={"95%"}>
        <Radio
          label={item?.value}
          isActive={extraData?.id === item?.id}
          handlePress={() => handleChange(item?.id)}
          key={index}
        />
      </View>
    );
  }, []);

  const keyExtractor = useCallback((_, index) => index + 1, []);

  return (
    <FlashList
      data={data}
      renderItem={renderItem}
      estimatedItemSize={30}
      keyExtractor={keyExtractor}
      extraData={selectedValue}
    />
  );
};
