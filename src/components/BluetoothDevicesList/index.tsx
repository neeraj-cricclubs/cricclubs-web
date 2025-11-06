import React, { useCallback } from "react";
import { FlashList } from "@shopify/flash-list";
import { View, Text } from "@gluestack-ui/themed";
import { IdValue } from "../../interfaces/ScoringInterface";
import { Radio } from "../Radio";
import { newDesignColors } from "../../styles/colors";

interface BluetoothDevice extends IdValue {
  section?: string;
  deviceType?: string;
  isLastConnected?: boolean;
}

interface BluetoothDevicesListProps {
  data: BluetoothDevice[];
  onSelect?: (device: BluetoothDevice) => void;
  selectedValue?: BluetoothDevice;
}

export const BluetoothDevicesList = ({
  data,
  onSelect,
  selectedValue,
}: BluetoothDevicesListProps) => {
  const handleChange = (id: string) => {
    const foundDevice = data?.find((item) => item?.id === id);
    if (foundDevice) {
      onSelect?.(foundDevice);
    }
  };

  const renderItem = useCallback(
    ({ item, index }: { item: BluetoothDevice; index: number }) => {
      return (
        <View px="$4" py="$1">
          <Radio
            label={String(item?.value)}
            isActive={selectedValue?.id === item?.id}
            handlePress={() => handleChange(String(item?.id))}
            key={index}
            labelStyle={
              {
                color: item.isLastConnected
                  ? newDesignColors.orange
                  : newDesignColors.black,
                fontWeight: item.isLastConnected ? "600" : "400",
              } as any
            }
          />
        </View>
      );
    },
    [data, selectedValue, onSelect]
  );

  const keyExtractor = useCallback(
    (item: BluetoothDevice, index: number) =>
      `${item.section || "unknown"}-${String(item.id)}-${index}`,
    []
  );

  return (
    <FlashList
      data={data}
      renderItem={renderItem}
      estimatedItemSize={50}
      keyExtractor={keyExtractor}
      showsVerticalScrollIndicator={false}
    />
  );
};
