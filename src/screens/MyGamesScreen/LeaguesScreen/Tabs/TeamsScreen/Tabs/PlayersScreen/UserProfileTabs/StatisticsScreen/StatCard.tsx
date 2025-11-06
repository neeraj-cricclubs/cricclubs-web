import { Text, View } from "@gluestack-ui/themed";
import React from "react";
import { newDesignColors } from "../../../../../../../../../styles/colors";
import { Dimensions } from "react-native";

interface StatCardProps {
  title: string;
  value: string | number;
  style?: any;
}

const windowWidth = Dimensions.get("window").width;

export const StatCard = ({ title, value, style }: StatCardProps) => {
  return (
    <View
      width={(windowWidth - 46) / 3}
      mb={8}
      borderWidth={1}
      borderRadius={12}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
      alignItems="flex-start"
      justifyContent="center"
      px={16}
      minHeight={70}
      style={style}
    >
      <Text
        variant="regularText11Black"
        mb={6}
        color={newDesignColors.dotColor}
        numberOfLines={2}
      >
        {title}
      </Text>
      <Text
        variant="boldTextBlack"
        textAlign="center"
        color={newDesignColors.black}
        fontSize={16}
      >
        {value || 0}
      </Text>
    </View>
  );
};