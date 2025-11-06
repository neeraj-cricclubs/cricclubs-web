import { HStack, Image, Text, View, VStack } from "@gluestack-ui/themed";
import React from "react";
import { useWindowDimensions } from "react-native";
import RenderHTML from "react-native-render-html";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { HtmlEntitiesText } from "../../../components/HtmlEntitiesText";
import { newDesignColors } from "../../../styles/colors";
import { getBallColor } from "../ScoreCard.helpers";

interface BallByBallCommentaryProps {
  runsDisplay: string;
  comment: string;
  ballType: string;
  overNumber: number;
  ballNumber: number;
  bowlerName: string;
  batsmanName: string;
  runnerName?: string;
  seriesType: string;
  runs: string;
}

export const BallByBallCommentary = ({
  comment,
  ballType,
  overNumber,
  ballNumber,
  bowlerName,
  runnerName,
  seriesType,
  batsmanName,
  runsDisplay,
  runs,
}: BallByBallCommentaryProps) => {
  const { width } = useWindowDimensions();

  return (
    <HStack my={15} gap={13} alignItems="center" flex={1}>
      <ConditionalRender
        condition={comment?.includes(", comes in as impact player replacing")}
        ifTrue={
          <View w={26} alignItems="center" justifyContent="center">
            <Image
              source={require("../../../../assets/icons/arrow_left_green.png")}
              w={18}
              h={18}
              alt=""
            />
          </View>
        }
        ifFalse={
          <ConditionalRender
            condition={
              // runsDisplay !== "."
              ballType != "Auto Comment Ball" && ballType != "No Count Ball"
            }
            ifTrue={
              <VStack alignItems="center" justifyContent="center">
                <VStack
                  w={26}
                  h={26}
                  borderRadius={13}
                  alignItems="center"
                  justifyContent="center"
                  bg={getBallColor({
                    ballType: ballType,
                    runsDisplay: runsDisplay,
                    runs,
                  })}
                >
                  <Text variant="semiBoldText11White">{runsDisplay}</Text>
                </VStack>
                <Text mt={4} variant="mediumText10Black">
                  {seriesType === "100b"
                    ? `${overNumber * 5 + ballNumber}`
                    : `${overNumber}.${ballNumber}`}
                </Text>
              </VStack>
            }
            ifFalse={<VStack w={26} />}
          />
        }
      />

      <VStack gap={5} flex={1}>
        {ballType != "Auto Comment Ball" &&
          ballType != "No Count Ball" &&
          ballType != "Add Penalties" && (
            <HtmlEntitiesText
              text={`${bowlerName} to ${batsmanName}`}
              variant="mediumTextBlack"
            />
          )}

        <RenderHTML
          source={{ html: comment }}
          contentWidth={width}
          baseStyle={{
            // fontSize: 12,
            color: newDesignColors.black,
          }}
        />
      </VStack>
    </HStack>
  );
};
