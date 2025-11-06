import { Image, VStack } from "@gluestack-ui/themed";
import React from "react";
import { Dimensions } from "react-native";
import { newDesignColors } from "../../styles/colors";

const windowWidth = Dimensions.get("window").width;

export const SplashScreen = () => {
  return (
    <VStack
      flex={1}
      alignItems="center"
      justifyContent="center"
      bg={newDesignColors.white}
    >
      <Image
        w={windowWidth * 0.7}
        alt=""
        source={require("../../../assets/icons/cc_v_clr_tag.png")}
        h={200}
        resizeMode="contain"
      />
    </VStack>
  );
};
