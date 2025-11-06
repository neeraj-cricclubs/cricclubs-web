import { HStack, Spinner, Text } from "@gluestack-ui/themed";
import { BlurView } from "@react-native-community/blur";
import React from "react";
import { useTranslation } from "react-i18next";
import { Platform, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { newDesignColors } from "../../styles/colors";
import { height, width } from "../../utils/common";

export const BgLoader = () => {
  const { t } = useTranslation();

  return (
    <SafeAreaView
      style={{
        position: "absolute",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.1)",
        zIndex: 999,
        height,
        width,
      }}
    >
      {Platform.OS !== "web" && (
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType="light"
          blurAmount={10}
          reducedTransparencyFallbackColor="white"
        />
      )}
      <HStack space="sm">
        <Spinner color={newDesignColors.primaryColor} />
        <Text variant="mediumText15Black">{t("PLEASE_WAIT")}</Text>
      </HStack>
    </SafeAreaView>
  );
};
