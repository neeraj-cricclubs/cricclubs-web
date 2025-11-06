import { Image, Text, View, VStack } from "@gluestack-ui/themed";
import React from "react";
import { PointsBadgeProps } from "./PointsBadge.interfaces";

export const PointsBadge = ({ style, points }: PointsBadgeProps) => {
  return (
    <View position="relative" style={style}>
      <VStack
        alignItems="center"
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        zIndex={10}
      >
        <Text variant="mediumText9White">{points}</Text>
        <Text variant="mediumText9White">Pts</Text>
      </VStack>
      <Image
        source={require("../../../assets/icons/badge.png")}
        alt=""
        h={34}
        w={25}
      />
    </View>
  );
};
