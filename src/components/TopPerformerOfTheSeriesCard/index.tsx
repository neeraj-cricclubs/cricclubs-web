import { HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import React from "react";
import { fonts } from "../../../config/tokens";
import { newDesignColors } from "../../styles/colors";
import { width } from "../../utils/common";
import { Avatar } from "../Avatar";
import { HtmlEntitiesText } from "../HtmlEntitiesText";

interface TopPerformerOfTheSeriesCardProps {
  icon: string;
  teamName: string;
  playerName: string;
  value: string;
  innings: number;
  index: number;
  onPress?: () => void;
  showInnings?: boolean;
}

export const TopPerformerOfTheSeriesCard = ({
  index,
  icon,
  innings,
  playerName,
  teamName,
  value,
  onPress,
  showInnings = true,
}: TopPerformerOfTheSeriesCardProps) => {
  return (
    <Pressable
      p={10}
      mx={13}
      borderWidth={1}
      borderRadius={15}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
      onPress={onPress}
    >
      <HStack alignItems="center" justifyContent="space-between">
        <HStack gap={13} alignItems="center">
          <Text
            fontSize={42}
            fontWeight={"$medium"}
            color={newDesignColors.borderColor}
            fontFamily={fonts.secondary_medium}
          >
            {index}
          </Text>
          <VStack gap={5} width={width - 163}>
            <HStack gap={5} alignItems="center" flexWrap="wrap">
              <HtmlEntitiesText text={playerName} variant="mediumText12Black" />
              <HStack gap={5} alignItems="center">
                <VStack
                  w={3}
                  h={3}
                  borderRadius={3}
                  bg={newDesignColors.black}
                />
                <HtmlEntitiesText
                  text={teamName}
                  variant="mediumText10DotColor"
                />
              </HStack>
            </HStack>

            <HStack gap={5} alignItems="center">
              <Text variant="semiBoldText15Black">{value}</Text>
              {showInnings && (
                <>
                  <VStack
                    w={3}
                    h={3}
                    borderRadius={3}
                    bg={newDesignColors.dotColor}
                  />
                  <Text variant="mediumText10DotColor">{innings} inn</Text>
                </>
              )}
            </HStack>
          </VStack>
        </HStack>

        <Avatar
          fontSize={16}
          logoFilePath={icon}
          size={55}
          title={playerName}
        />
      </HStack>
    </Pressable>
  );
};
