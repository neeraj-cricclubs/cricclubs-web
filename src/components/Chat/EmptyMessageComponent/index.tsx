import { Image, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";

export const EmptyMessageComponent = () => {
  return (
    <VStack flex={1} alignItems="center" justifyContent="center">
      <Image
        w={136}
        h={136}
        alt=""
        source={require("../../../../assets/icons/message.png")}
      />
      <Text mt={15} variant="textMediumSemiBold">
        {t("LETS_START_CHATTING")}
      </Text>
      <Text mt={113} variant="regularText14Primary">
        {t("START_A_CHAT")}
      </Text>
    </VStack>
  );
};
