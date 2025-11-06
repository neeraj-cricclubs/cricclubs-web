import { Text, View } from "@gluestack-ui/themed";
import React from "react";
import { useTranslation } from "react-i18next";
import { colors } from "../styles/colors";

const NoInternet = () => {
  const { t } = useTranslation();

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.white,
      }}
    >
      <Text>{t("NO_INTERNET_CONNECTION")}</Text>
    </View>
  );
};

export default NoInternet;
