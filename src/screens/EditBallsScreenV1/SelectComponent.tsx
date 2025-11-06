import { HStack, Image, Pressable, Text } from "@gluestack-ui/themed";
import React from "react";
import { ViewStyle } from "react-native";
import { SelectModalComponent } from "../../components/SelectModalComponent";
import { IdValue } from "../../interfaces/ScoringInterface";
import { newDesignColors } from "../../styles/colors";

interface SelectComponentProps {
  open: boolean;
  title: string;
  value?: IdValue;
  data: IdValue[];
  onClose: (value: boolean) => void;
  onClickSelectedValue: (value: IdValue) => void;
  pressableStyle?: ViewStyle;
  showValue?: boolean;
}

const SelectComponent = ({
  open,
  data,
  title,
  value,
  onClose,
  onClickSelectedValue,
  pressableStyle,
  showValue = true,
}: SelectComponentProps) => {
  return (
    <>
      <Pressable
        px={7}
        py={10}
        flex={1}
        rounded={10}
        borderWidth={1}
        borderColor={newDesignColors.borderColor}
        onPress={() => onClose(true)}
        style={{ ...pressableStyle }}
      >
        <HStack alignItems="center" justifyContent="space-between">
          <Text variant="mediumText12DotColor">{title}</Text>
          <HStack alignItems="center">
            <Text variant="mediumText12DotColor">{value?.value}</Text>
            <Image
              w={23}
              h={23}
              alt=""
              style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}
              source={require("../../../assets/icons/arrow_drop_down.png")}
            />
          </HStack>
        </HStack>
      </Pressable>

      {open && (
        <SelectModalComponent
          showModal={open}
          onClose={() => onClose(false)}
          onClickCancel={() => {
            onClose(false);
          }}
          onClickOk={(data) => {
            onClickSelectedValue(data);
            onClose(false);
          }}
          headerTitle={title}
          value={value}
          data={data}
          contentStyle={{ width: "70%", maxHeight: "45%" }}
        />
      )}
    </>
  );
};

export default SelectComponent;
