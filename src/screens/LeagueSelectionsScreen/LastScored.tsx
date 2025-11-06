import { Text, View } from "@gluestack-ui/themed";
import { t } from "i18next";
import { default as React } from "react";
import LinearGradient from "react-native-linear-gradient";
import { newDesignColors } from "../../styles/colors";

export const LastScored = () => {
  return (
    <View top={8} left={-3} position="absolute" zIndex={9999}>
      <LinearGradient
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 0 }}
        colors={[
          `${newDesignColors.primaryColor}`,
          `${newDesignColors.gradientColor1}`,
        ]}
        style={{ borderRadius: 7 }}
      >
        <Text py={7} px={8} color={newDesignColors.white}>
          {t("LAST_SCORED")}
        </Text>
      </LinearGradient>
    </View>
  );
};
