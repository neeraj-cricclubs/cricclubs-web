import { HStack, Image, Pressable, Text, View } from "@gluestack-ui/themed";
import React from "react";
import { ViewStyle } from "react-native";
import { SelectModalComponent } from "../../components/SelectModalComponent";
import { IdValue } from "../../interfaces/ScoringInterface";
import { newDesignColors } from "../../styles/colors";

interface LeagueFilterComponentProps {
  open: boolean;
  title: string;
  value?: IdValue;
  data: IdValue[];
  onClose: (value: boolean) => void;
  onClickSelectedValue: (value: IdValue) => void;
  pressableStyle?: ViewStyle;
  innerContainerStyle?: ViewStyle;
  showValue?: boolean;
}

export const LeagueFilterComponent = ({
  open,
  data,
  title,
  value,
  onClose,
  pressableStyle,
  showValue = true,
  innerContainerStyle,
  onClickSelectedValue,
}: LeagueFilterComponentProps) => {
  return (
    <>
      <Pressable onPress={() => onClose(true)} style={{ ...pressableStyle }}>
        <HStack
          p={10}
          borderWidth={1}
          borderRadius={10}
          alignItems="center"
          borderColor={newDesignColors.borderColor}
          bg={newDesignColors.white}
          style={innerContainerStyle}
          gap={5}
        >
          <Text numberOfLines={1} variant="mediumText12DotColor">
            {value?.value}
          </Text>
          <Image
            w={23}
            h={23}
            alt=""
            style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}
            source={require("../../../assets/icons/arrow_drop_down.png")}
          />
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
          contentStyle={{ width: "90%" }}
        />
      )}
    </>
  );
};
