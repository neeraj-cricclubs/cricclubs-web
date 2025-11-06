import { Divider, HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import Pencil from "../../assets/svgs/pencil.svg";
import { CricketController } from "../controllers/CricketController";
import { IdValue } from "../interfaces/ScoringInterface";
import {
  getBowlerData,
  getBowlingTeamPlayers,
  getLiveMatchDetails,
  getPrevBowlerData,
} from "../store/selector";
import { colors } from "../styles/colors";
import {
  calculateBallsInOver,
  getAvailableBowlingTeamPlayers,
} from "../utils/cricketUtils";
import { SELECT_BOWLER, SELECT_PREV_BOWLER } from "../utils/strings";
import { SelectPlayerModal } from "./SelectPlayerModal";

export const BowlingComponent = () => {
  const cricketController = new CricketController();

  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [playerRole, setPlayerRole] = useState("");

  const bowlerDetails = useSelector(getBowlerData);
  const prevBowlerDetails = useSelector(getPrevBowlerData);
  const bowlingTeamPlayers = useSelector(getBowlingTeamPlayers);
  const matchData = useSelector(getLiveMatchDetails);

  const onClickHandleSave = async ({
    selectedPlayer,
    overType,
  }: {
    selectedPlayer: IdValue;
    overType: string;
  }) => {
    if (playerRole === SELECT_BOWLER) {
      await cricketController.editBowlerAndPrevBowler({
        newPlayerId: Number(selectedPlayer?.id),
        playerRole: SELECT_BOWLER,
        selectedOver: overType,
      });
    } else {
      await cricketController.editBowlerAndPrevBowler({
        newPlayerId: Number(selectedPlayer?.id),
        playerRole: SELECT_PREV_BOWLER,
        selectedOver: overType,
      });
    }
  };

  return (
    <VStack>
      <Divider h={6} bg={colors.dividerColor} />
      <HStack
        px={10}
        p={6}
        gap={6}
        alignItems="center"
        bg={colors.headerBackgroundColor}
      >
        <Text flex={1} variant="textSmallSemiBold">
          {t("BOWLING")}
        </Text>
        <HStack flex={1} alignItems="center">
          <Text flex={0.9} variant="textSmallSemiBold">
            {matchData?.seriesType == "100b" ? "B" : "O"}
          </Text>
          <Text flex={0.9} variant="textSmallSemiBold">
            M
          </Text>
          <Text flex={0.9} variant="textSmallSemiBold">
            R
          </Text>
          <Text flex={0.9} variant="textSmallSemiBold">
            W
          </Text>
          <Text flex={1.4} variant="textSmallSemiBold">
            Econ
          </Text>
        </HStack>
      </HStack>
      {bowlerDetails?.name && (
        <HStack px={10} py={6} gap={6} alignItems="center" bg={colors.white}>
          <HStack flex={1} alignItems="center" gap={6}>
            <Pressable
              onPress={() => {
                setPlayerRole(SELECT_BOWLER);
                setIsPlayerModalOpen(true);
              }}
            >
              <Pencil />
            </Pressable>
            <Text variant="textSmallSemiBold" flex={1}>
              {bowlerDetails?.name.trim()}
            </Text>
          </HStack>
          <HStack flex={1} alignItems="center">
            <Text flex={0.9} variant="textSmallSemiBold">
              {matchData?.seriesType == "100b"
                ? bowlerDetails?.balls
                : calculateBallsInOver(bowlerDetails?.balls)}
            </Text>
            <Text flex={0.9} variant="textSmallSemiBold">
              {bowlerDetails?.maiden}
            </Text>
            <Text flex={0.9} variant="textSmallSemiBold">
              {bowlerDetails?.runs}
            </Text>
            <Text flex={0.9} variant="textSmallSemiBold">
              {bowlerDetails?.wickets}
            </Text>
            <Text flex={1.4} variant="textSmallSemiBold">
              {bowlerDetails?.economy}
            </Text>
          </HStack>
        </HStack>
      )}
      {prevBowlerDetails?.name && (
        <HStack px={10} py={6} alignItems="center" bg={colors.white} gap={6}>
          <HStack flex={1} alignItems="center" gap={6}>
            <Pressable
              onPress={() => {
                setPlayerRole(SELECT_PREV_BOWLER);
                setIsPlayerModalOpen(true);
              }}
            >
              <Pencil />
            </Pressable>
            <Text variant="textSmallSemiBold" flex={1}>
              {prevBowlerDetails?.name.trim()}
            </Text>
          </HStack>
          <HStack flex={1} alignItems="center">
            <Text flex={0.9} variant="textSmallSemiBold">
              {matchData?.seriesType == "100b"
                ? prevBowlerDetails?.balls
                : calculateBallsInOver(prevBowlerDetails?.balls)}
            </Text>
            <Text flex={0.9} variant="textSmallSemiBold">
              {prevBowlerDetails?.maiden}
            </Text>
            <Text flex={0.9} variant="textSmallSemiBold">
              {prevBowlerDetails?.runs}
            </Text>
            <Text flex={0.9} variant="textSmallSemiBold">
              {prevBowlerDetails?.wickets}
            </Text>
            <Text flex={1.4} variant="textSmallSemiBold">
              {prevBowlerDetails?.economy}
            </Text>
          </HStack>
        </HStack>
      )}

      {isPlayerModalOpen && (
        <SelectPlayerModal
          data={getAvailableBowlingTeamPlayers({
            players: bowlingTeamPlayers,
            bowlerId: bowlerDetails?.id,
          })}
          showModal={isPlayerModalOpen}
          onClose={() => setIsPlayerModalOpen(false)}
          playerRole={playerRole}
          onClickSave={({ selectedPlayer, overType }) => {
            onClickHandleSave({ selectedPlayer, overType });
          }}
          title={
            playerRole === SELECT_BOWLER
              ? t("REPLACE_BOWLER")
              : t("REPLACE_PREV_BOWLER")
          }
        />
      )}
    </VStack>
  );
};
