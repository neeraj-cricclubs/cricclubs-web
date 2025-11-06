import { Text } from "@gluestack-ui/themed";
import React from "react";
import { TextStyle } from "react-native";

export const CaptainIcon = ({ style }: { style?: TextStyle }) => {
  return (
    <Text variant="semiBoldText12Black" style={style}>
      (C)
    </Text>
  );
};
