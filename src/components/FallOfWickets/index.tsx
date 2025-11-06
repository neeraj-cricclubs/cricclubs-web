import { HStack, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { FallOfWicket } from "../../interfaces/ScoreCardInterface";
import { newDesignColors } from "../../styles/colors";
import { formatScoreData } from "./FallOfWickets.helpers";

interface FallOfWicketsProps {
  data: FallOfWicket[] | undefined;
}

export const FallOfWickets = ({ data }: FallOfWicketsProps) => {
  return (
    <VStack>
      <HStack
        mt={15}
        px={13}
        py={10}
        flex={1}
        borderTopWidth={1}
        alignItems="center"
        borderBottomWidth={1}
        justifyContent="space-between"
        bg={newDesignColors.backgroundColor}
        borderColor={newDesignColors.borderColor}
      >
        <Text flex={7} variant="cardText1">
          {t("FALL_OF_WICKETS")}
        </Text>
        <HStack flex={3} alignItems="center" justifyContent="space-between">
          <Text flex={1.5} textAlign="center" variant="cardText1">
            {t("SCORE")}
          </Text>
          <Text flex={1.5} textAlign="center" variant="cardText1">
            {t("OVER")}
          </Text>
        </HStack>
      </HStack>

      {data?.map((player, index) => {
        const formattedScoreData = formatScoreData(player?.total);

        if (!formattedScoreData) {
          return null;
        }

        const [score, overs] = formattedScoreData;

        return (
          <HStack
            px={13}
            py={10}
            flex={1}
            key={index}
            alignItems="center"
            borderBottomWidth={1}
            justifyContent="space-between"
            borderColor={newDesignColors.borderColor}
          >
            <Text flex={7} variant="semiBoldMediumText10Black">
              {player?.playerName?.length > 0 ? player?.playerName : "N/A"}
            </Text>
            <HStack flex={3} alignItems="center">
              <Text flex={1.5} textAlign="center" variant="mediumText10Black">
                {score}
              </Text>
              <Text flex={1.5} textAlign="center" variant="mediumText10Black">
                {overs}
              </Text>
            </HStack>
          </HStack>
        );
      })}
    </VStack>
  );
};
