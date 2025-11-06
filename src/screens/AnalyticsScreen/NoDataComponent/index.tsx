import { Text } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";

export const NoDataComponent = () => {
  return (
    <Text textAlign="center" py={15} variant="mediumText12DotColor">
      {t("NO_DATA_FOUND")}
    </Text>
  );
};
