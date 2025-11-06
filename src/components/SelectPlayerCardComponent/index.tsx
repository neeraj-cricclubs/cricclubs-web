import { HStack, Image, Pressable, Text, View } from "@gluestack-ui/themed";
import React, { memo, useMemo } from "react";
import { useSelector } from "react-redux";
import { CreateMatchController } from "../../controllers/CreateMatchController";
import { StringOrNumber } from "../../interfaces/ScoringInterface";
import { ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { Avatar } from "../Avatar";
import { HtmlEntitiesText } from "../HtmlEntitiesText";

interface SelectPlayerCardComponentProps {
  type?: string;
  name: string;
  disable?: boolean;
  playerType?: string;
  playerId: StringOrNumber;
  isPlayerSelected: boolean;
  jerseyNumber?: StringOrNumber;
  playerProfile?: string;
  onSelect: (data: StringOrNumber) => void;
}

// TODO Add player type and player image after the API change

export const SelectPlayerCardComponent = memo(
  ({
    type,
    name,
    disable,
    playerId,
    onSelect,
    playerType,
    jerseyNumber,
    playerProfile,
    isPlayerSelected,
  }: SelectPlayerCardComponentProps) => {
    const createMatchController = new CreateMatchController();

    const matchCreationDetails = useSelector(
      (state: ReducerState) => state.createMatch.matchDetails
    );

    const maximumPlayers = useMemo(
      () => matchCreationDetails?.maximumPlayers ?? 11,
      [matchCreationDetails?.maximumPlayers]
    );

    const playerTypeIcon = useMemo(
      () => getPlayerType(playerType),
      [playerType]
    );

    return (
      <Pressable
        h={65}
        mb={10}
        borderWidth={1}
        borderRadius={10}
        disabled={disable}
        position="relative"
        bg={newDesignColors.white}
        opacity={disable ? 0.6 : 1}
        borderColor={newDesignColors.borderColor}
        onPress={() => onSelect(playerId)}
      >
        <HStack
          gap={13}
          flex={1}
          alignItems="center"
          justifyContent="space-between"
        >
          <View
            p={6}
            flex={8}
            borderRadius={10}
            position="relative"
            bg={
              isPlayerSelected
                ? newDesignColors.ligntOrange
                : newDesignColors.white
            }
          >
            <HStack pl={15} gap={10} h={"100%"} alignItems="center">
              <Avatar
                fontSize={14}
                logoFilePath={playerProfile}
                size={46}
                title={name}
              />
              <View gap={6} flex={1}>
                <HtmlEntitiesText
                  text={name}
                  variant="mediumText12Black"
                  numberOfLines={1}
                />
                <HStack gap={10} flex={1} alignItems="center">
                  <HStack alignItems="center" flex={1}>
                    <Text variant="lightText10Black">Jersey No - </Text>
                    <Text variant="semiBoldMediumText10Black">
                      {!!jerseyNumber ? jerseyNumber : "N/A"}
                    </Text>
                  </HStack>
                  <HStack
                    alignItems="center"
                    flex={1}
                    flexShrink={1}
                    flexWrap="wrap"
                  >
                    <Text variant="lightText10Black">
                      {isPlayerSelected && type !== "Add/RemovePlayers"
                        ? `ID - `
                        : `Player ID -`}
                    </Text>
                    <Text
                      variant="semiBoldMediumText10Black"
                      flexWrap={"wrap"}
                      flexShrink={1}
                    >
                      {createMatchController.isNewPlayer({ id: playerId })
                        ? " N/A"
                        : ` ${playerId}`}
                    </Text>
                  </HStack>
                </HStack>
              </View>
            </HStack>

            {playerTypeIcon && (
              <Image
                w={16}
                h={16}
                alt="Player Type Icon"
                top={6}
                left={6}
                position="absolute"
                source={playerTypeIcon}
              />
            )}
          </View>
        </HStack>
      </Pressable>
    );
  }
);

export const getPlayerType = (playerType: string) => {
  switch (playerType) {
    case "batter":
      return require("../../../assets/icons/bat.png");
    case "Batsman":
      return require("../../../assets/icons/bat.png");
    case "bowler":
      return require("../../../assets/icons/ball.png");
    case "Bowler":
      return require("../../../assets/icons/ball.png");
    case "keeper":
      return require("../../../assets/icons/keeper.png");
    case "Wicket Keeper":
      return require("../../../assets/icons/keeper.png");
    case "All Rounder":
      return require("../../../assets/icons/allRounder.png");
    default:
      return null;
  }
};
