import { Card, Image, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { newDesignColors } from "../../../styles/colors";

interface QuizCompletedComponentProps {
  score: number;
  isPass: number;
  totalQuestions: number;
}

export const QuizCompletedComponent: React.FC<QuizCompletedComponentProps> = ({
  score,
  isPass,
  totalQuestions,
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
            isPass
              ? require("../../../../assets/icons/Shield-Yes.png")
              : require("../../../../assets/icons/Shield-No.png")
          }
        />
        <Text textAlign="center" variant="textMediumSemiBold">
          {t("ASSESSMENT_COMPLETED")}
        </Text>
        <Text textAlign="center" variant="mediumText15Primary">{`${t(
          "CONGRATULATIONS_SUCCESSFULL_COMPLETION"
        )} ${t("YOUR_SCORES")} ${score} / ${totalQuestions}`}</Text>
      </Card>
    </VStack>
  );
};
