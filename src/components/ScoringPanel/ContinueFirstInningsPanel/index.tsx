import { Pressable, Text } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { CricketController } from "../../../controllers/CricketController";
import { newDesignColors } from "../../../styles/colors";

export const ContinueFirstInningsPanel = () => {
  const cricketController = new CricketController();
  return (
    <Pressable
      flex={1}
      alignItems="center"
      borderRightWidth={1}
      justifyContent="center"
      borderColor={newDesignColors.borderColor}
      onPress={() => {
        cricketController.onPressContinueFirstInnings();
      }}
    >
      <Text variant="cardText">{t("CONTINUE_FIRST_INNINGS")}</Text>
    </Pressable>
  );
};
