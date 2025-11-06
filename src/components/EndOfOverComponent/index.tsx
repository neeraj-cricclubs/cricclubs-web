import { Divider, HStack, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { CricketController } from "../../controllers/CricketController";
import { Over } from "../../interfaces/ScoreCardInterface";
import { newDesignColors } from "../../styles/colors";
import { RR } from "../../utils/strings";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { getOverNumberFromBalls, showRuns } from "./EndOfOverComponent.helpers";

interface EndOfOverComponentProps {
  over: Over;
  teamName: string;
  seriesType: string;
}

export const EndOfOverComponent = ({
  over,
  teamName,
  seriesType,
}: EndOfOverComponentProps) => {
  const cricketController = new CricketController();

  const goodBallsInOver = over?.balls?.map((item) =>
    cricketController.goodBallsArr.includes(item?.ballType)
  );

  return (
    <VStack px={13} py={5} bg={newDesignColors.secondaryColor2}>
      <VStack>
        <HStack alignItems="center" justifyContent="space-between">
          <HStack flex={0.7} alignItems="center">
            <VStack
              w={44}
              h={44}
              borderWidth={1}
              borderRadius={15}
              alignItems="center"
              justifyContent="center"
              bg={newDesignColors.white}
              borderColor={newDesignColors.borderColor}
            >
              <Text mb={2} variant="mediumText11DotColor">
                {seriesType === "100b" ? t("BALLS") : t("OVER")}
              </Text>
              <Text variant="semiBoldText11Black">
                {seriesType === "100b"
                  ? `${
                      over?.overNum * 5 +
                      over?.balls?.[over?.balls?.length - 1]?.ball +
                      1
                    } ${
                      goodBallsInOver.length > 1
                        ? `- ${over?.overNum * 5 + over?.balls?.[0]?.ball}`
                        : ""
                    }`
                  : (over?.overNum ?? 0) + 1}
              </Text>
            </VStack>
            <VStack ml={8} gap={7} flex={1}>
              <HStack gap={9} alignItems="center" flexWrap="wrap">
                {over?.balls
                  ?.filter(
                    (item) =>
                      // cricketController.goodBallsArr.includes(item?.ballType)
                      item?.ballType !== "Auto Comment Ball" &&
                      item?.ballType !== "No Count Ball"
                  )
                  ?.reverse()
                  ?.map((item) => (
                    <Text variant="mediumTextBlack">
                      {showRuns(item?.runsDisplay)}
                    </Text>
                  ))}
              </HStack>
              <Text variant="boldText12Black">{`${over?.runs} ${t(
                "RUNS1"
              )}`}</Text>
            </VStack>
          </HStack>
          <VStack
            ml={10}
            pl={15}
            gap={10}
            flex={0.3}
            borderLeftWidth={1}
            borderColor={newDesignColors.white}
          >
            <Text variant="semiBoldMediumText10Black">
              {`${teamName} ${over?.rcb}`}
            </Text>
            <Text variant="semiBoldMediumText10Black">
              {`${RR} : ${over?.runRate}`}
            </Text>
          </VStack>
        </HStack>
      </VStack>

      <Divider h={1} my={5} bg={newDesignColors.white} />

      <HStack flex={1} alignItems="center">
        <VStack gap={5} flex={0.7}>
          <BatterAndRunner
            name={over?.batsmanName}
            score={over?.batsmanRuns}
            balls={over?.batsmanBalls}
          />
          <BatterAndRunner
            name={over?.runnerName}
            score={over?.runnerRuns}
            balls={over?.runnerBalls}
          />
        </VStack>
        <VStack
          ml={10}
          pl={15}
          gap={5}
          flex={0.3}
          borderLeftWidth={1}
          borderColor={newDesignColors.white}
        >
          <Text variant="mediumTextBlack">{over?.bowlerName}</Text>
          <Text variant="semiBoldText10Black">
            {`${getOverNumberFromBalls({
              balls: over?.bowlerBalls,
              seriesType,
            })} - ${over?.bowlerMaidens} - ${over?.bowlerRuns} - ${
              over?.bowlerWickets
            }`}
          </Text>
        </VStack>
      </HStack>
    </VStack>
  );
};

const BatterAndRunner = ({
  name,
  score,
  balls,
}: {
  name: string;
  score: number;
  balls: number;
}) => {
  return (
    <HStack alignItems="center" justifyContent="space-between">
      {/* <Text variant="mediumTextBlack">{name}</Text> */}
      <HtmlEntitiesText text={name} variant="mediumTextBlack" />
      <HStack gap={2} alignItems="center">
        <Text variant="mediumText11">{score}</Text>
        <Text variant="mediumText11DotColor">({balls})</Text>
      </HStack>
    </HStack>
  );
};
