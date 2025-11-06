import { Divider, HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import Pencil from "../../assets/svgs/pencil.svg";
import Swap from "../../assets/svgs/swap.svg";
import { CricketController } from "../controllers/CricketController";
import { IdValue } from "../interfaces/ScoringInterface";
import {
  getNonStrikerData,
  getOutPlayersList,
  getPlayersBattingOrder,
  getStrikerData,
} from "../store/selector";
import { colors } from "../styles/colors";
import { getAvailableBattingTeamPlayers } from "../utils/cricketUtils";
import { SELECT_BATTER, SELECT_RUNNER } from "../utils/strings";
import { SelectPlayerModal } from "./SelectPlayerModal";

export const BattingComponent = () => {
  const cricketController = new CricketController();

  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [playerRole, setPlayerRole] = useState("");

  const strikerDetails = useSelector(getStrikerData);
  const nonStrikerDetails = useSelector(getNonStrikerData);
  const outPlayersList = useSelector(getOutPlayersList);
  const playersBattingOrder = useSelector(getPlayersBattingOrder);

  const onClickHandleSave = (data: IdValue) => {
    if (playerRole === SELECT_BATTER) {
      cricketController.editStrikerAndNonStriker({
        newPlayerId: Number(data?.id),
        playerRole,
      });
    } else {
      cricketController.editStrikerAndNonStriker({
        newPlayerId: Number(data?.id),
        playerRole,
      });
    }
  };

  return (
    <VStack>
      <Divider h={6} bg={colors.dividerColor} />
      <HStack
        px={10}
        p={6}
        alignItems="center"
        bg={colors.headerBackgroundColor}
        gap={6}
      >
        <Text flex={1} variant="textSmallSemiBold">
          {t("BATTING")}
        </Text>
        <HStack flex={1} alignItems="center">
          <Text flex={0.9} variant="textSmallSemiBold">
            R
          </Text>
          <Text flex={0.9} variant="textSmallSemiBold">
            B
          </Text>
          <Text flex={0.9} variant="textSmallSemiBold">
            4s
          </Text>
          <Text flex={0.9} variant="textSmallSemiBold">
            6s
          </Text>
          <Text flex={1.4} variant="textSmallSemiBold">
            SR
          </Text>
        </HStack>
      </HStack>
      {strikerDetails?.name && (
        <HStack px={10} py={6} gap={6} alignItems="center" bg={colors.white}>
          <HStack flex={1} gap={4} alignItems="center">
            <Pressable
              onPress={() => {
                setPlayerRole(SELECT_BATTER);
                setIsPlayerModalOpen(true);
              }}
            >
              <Pencil />
            </Pressable>
            <HStack
              justifyContent="flex-start"
              flexWrap="wrap"
              alignItems="center"
              flex={1}
              gap={7}
            >
              <Text variant="textSmallSemiBold">
                {strikerDetails?.name.trim() ?? ""}
              </Text>
              <Pressable
                onPress={() => {
                  cricketController.swapPlayers();
                }}
              >
                <Swap />
              </Pressable>
            </HStack>
          </HStack>
          <HStack flex={1} alignItems="center">
            <Text flex={0.9} variant="textSmallSemiBold">
              {strikerDetails?.runs}
            </Text>
            <Text flex={0.9} variant="textSmallSemiBold">
              {strikerDetails?.balls}
            </Text>
            <Text flex={0.9} variant="textSmallSemiBold">
              {strikerDetails?.["4s"]}
            </Text>
            <Text flex={0.9} variant="textSmallSemiBold">
              {strikerDetails?.["6s"]}
            </Text>
            <Text flex={1.4} variant="textSmallSemiBold">
              {strikerDetails?.sr ? strikerDetails?.sr?.toFixed(2) : 0.0}
            </Text>
          </HStack>
        </HStack>
      )}
      {nonStrikerDetails?.name && (
        <HStack px={10} py={6} gap={6} alignItems="center" bg={colors.white}>
          <HStack flex={1} alignItems="center" gap={6}>
            <Pressable
              onPress={() => {
                setPlayerRole(SELECT_RUNNER);
                setIsPlayerModalOpen(true);
              }}
            >
              <Pencil />
            </Pressable>
            <Text flexWrap="wrap" flex={1} variant="textSmallSemiBold">
              {nonStrikerDetails?.name.trim() ?? ""}
            </Text>
          </HStack>
          <HStack flex={1} alignItems="center">
            <Text flex={0.9} variant="textSmallSemiBold">
              {nonStrikerDetails?.runs}
            </Text>
            <Text flex={0.9} variant="textSmallSemiBold">
              {nonStrikerDetails?.balls}
            </Text>
            <Text flex={0.9} variant="textSmallSemiBold">
              {nonStrikerDetails?.["4s"]}
            </Text>
            <Text flex={0.9} variant="textSmallSemiBold">
              {nonStrikerDetails?.["6s"]}
            </Text>
            <Text flex={1.4} variant="textSmallSemiBold">
              {nonStrikerDetails?.sr ? nonStrikerDetails?.sr?.toFixed(2) : 0.0}
            </Text>
          </HStack>
        </HStack>
      )}
      {isPlayerModalOpen && (
        <SelectPlayerModal
          data={getAvailableBattingTeamPlayers({
            playersBattingOrder: playersBattingOrder ?? [],
            outPlayersList,
            strikerId: strikerDetails?.id,
            nonStrikerId: nonStrikerDetails?.id,
          })}
          showModal={isPlayerModalOpen}
          onClose={() => setIsPlayerModalOpen(false)}
          playerRole={playerRole}
          onClickSave={({ selectedPlayer }) => {
            onClickHandleSave(selectedPlayer);
          }}
          title={
            playerRole === SELECT_BATTER
              ? t("REPLACE_BATTER")
              : t("REPLACE_RUNNER")
          }
        />
      )}
    </VStack>
  );
};
