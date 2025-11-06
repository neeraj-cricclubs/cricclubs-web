import { Card, Image, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { newDesignColors } from "../../styles/colors";

interface SuccessModalComponentProps {
  title?: string;
  isSuccess?: boolean;
  description?: string;
}

export const SuccessModalComponent: React.FC<SuccessModalComponentProps> = ({
  title,
  isSuccess,
  description,
}) => {
  return (
    <VStack flex={1} alignItems="center" justifyContent="center">
      <Card
        p={14}
        mx={41}
        gap={14}
        borderWidth={1}
        borderRadius={15}
        alignItems="center"
        borderColor={newDesignColors.borderColor}
      >
        <Image
          w={24}
          h={24}
          alt=""
          source={
            isSuccess
              ? require("../../../assets/icons/Shield-Yes.png")
              : require("../../../assets/icons/Shield-No.png")
          }
        />
        <Text textAlign="center" variant="textMediumSemiBold">
          {title}
        </Text>
        <Text textAlign="center" variant="mediumText15Primary">
          {description}
        </Text>
      </Card>
    </VStack>
  );
};
