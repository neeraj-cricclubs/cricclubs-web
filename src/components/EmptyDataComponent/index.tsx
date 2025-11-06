import { Image, Text, View } from "@gluestack-ui/themed";
import React from "react";
import { ViewStyle } from "react-native";

export const EmptyDataComponent = ({
  title,
  hideImage = false,
  style,
}: {
  title: string;
  hideImage?: boolean;
  style?: ViewStyle;
}) => {
  return (
    <View
      flex={1}
      justifyContent="center"
      alignItems="center"
      style={style}
      mt={hideImage ? 50 : undefined}
      mb={10}
    >
      {!hideImage && (
        <Image
          w={237}
          h={218}
          alt=""
          source={require("../../../assets/icons/empltyScreenLogo.png")}
        />
      )}
      <Text
        mt={20}
        variant="mediumText12Black"
        textAlign="center"
        lineHeight={20}
      >
        {title}
      </Text>
    </View>
  );
};
