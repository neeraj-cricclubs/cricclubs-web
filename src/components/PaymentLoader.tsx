import { Card, HStack, Spinner, Text } from "@gluestack-ui/themed";
import React from "react";
import { useTranslation } from "react-i18next";
import { colors, newDesignColors } from "../styles/colors";

export const PaymentLoader = () => {
  const { t } = useTranslation();

  return (
    <Card p={20} zIndex={100} bg={colors.white}>
      <HStack space="sm">
        <Spinner color={newDesignColors.primaryColor} />
        <Text size="md">{t("PLEASE_WAIT")}...</Text>
      </HStack>
    </Card>
  );
};
