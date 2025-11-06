import { HStack, Text, View, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { CricketController } from "../../controllers/CricketController";
import { IdValue } from "../../interfaces/ScoringInterface";
import {
  getLiveMatchDetails,
  getNonStrikerData,
  getOutPlayersList,
  getPlayersBattingOrder,
  getStrikerData,
} from "../../store/selector";
import { newDesignColors } from "../../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";
import { getAvailableBattingTeamPlayers } from "../../utils/cricketUtils";
import { scale } from "../../utils/scale";
import { SELECT_BATTER, SELECT_RUNNER } from "../../utils/strings";
import { getPlayerRole } from "../ScoringPanel/ScoringPanel.helpers";
import { SelectPlayerModal } from "../SelectPlayerModal";
import { BatterStats } from "./BatterStats";
import {
  batterHeaderData,
  batterHeaderDataWidth,
} from "./BatterStats/BatterStats.constants";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import {
  rcc,
  useRenderCounter,
} from "../../utils/perf-improvement/useRenderCounter";
import { useSelectiveForceUpdate } from "../../utils/perf-improvement/useSelectiveForceUpdate";

export const BattingStats = () => {
  useSelectiveForceUpdate(rcc.scoring.battingStats);
  const cricketController = new CricketController();

  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [playerRole, setPlayerRole] = useState("");

  const strikerDetails = useGlSelector(getStrikerData);
  const nonStrikerDetails = useGlSelector(getNonStrikerData);
  const outPlayersList = useGlSelector(getOutPlayersList);
  const playersBattingOrder = useGlSelector(getPlayersBattingOrder);
  const matchData = useGlSelector(getLiveMatchDetails);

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
      <HStack
        px={13}
        py={scale(7)}
        alignItems="center"
        bg={newDesignColors.borderColor}
        gap={6}
        borderRadius={30}
      >
        <Text flex={1} variant="cardText1">
          {t("BATTING")}
        </Text>
        <HStack flex={1} alignItems="center" justifyContent="center">
          {batterHeaderData?.map((item, index) => (
            <View
              key={index}
              flex={batterHeaderDataWidth[index]}
              justifyContent="center"
            >
              <Text variant="cardText1" key={item}>
                {item}
              </Text>
            </View>
          ))}
        </HStack>
      </HStack>
      <VStack bg={newDesignColors.white} borderRadius={13}>
        {strikerDetails?.name && (
          <BatterStats
            onClickEdit={() => {
              setPlayerRole(SELECT_BATTER);
              addActionsBeforeBallSave(ACTION_LOGS.EDIT_SELECT_BATSMAN);
              setIsPlayerModalOpen(true);
            }}
            batterDetails={strikerDetails}
            style={{
              borderRadius: 13,
              backgroundColor: newDesignColors.backgroundColor,
            }}
            showSwapIcon={!!(strikerDetails?.name && nonStrikerDetails?.name)}
          />
        )}
        {nonStrikerDetails?.name && (
          <BatterStats
            onClickEdit={() => {
              setPlayerRole(SELECT_RUNNER);
              addActionsBeforeBallSave(ACTION_LOGS.EDIT_SELECT_RUNNER);

              setIsPlayerModalOpen(true);
            }}
            style={{ backgroundColor: "transparent" }}
            batterDetails={nonStrikerDetails}
          />
        )}
      </VStack>
      {isPlayerModalOpen && (
        <SelectPlayerModal
          data={getAvailableBattingTeamPlayers({
            playersBattingOrder: playersBattingOrder ?? [],
            outPlayersList,
            strikerId: strikerDetails?.id as number,
            nonStrikerId: nonStrikerDetails?.id as number,
            jerseyNumbers: matchData?.playersLatestJerseyNumbers,
          })}
          showModal={isPlayerModalOpen}
          onClose={() => setIsPlayerModalOpen(false)}
          onClickCancel={() => {
            ACTION_LOGS.SELECT_PLAYER_CANCEL(
              getPlayerRole(playerRole ?? "") ?? ""
            );
            setIsPlayerModalOpen(false);
          }}
          playerRole={playerRole}
          onClickSave={({ selectedPlayer }) => {
            addActionsBeforeBallSave(
              ACTION_LOGS.SELECT_PLAYER_SAVE(
                getPlayerRole(playerRole ?? "") ?? ""
              )
            );
            onClickHandleSave(selectedPlayer);
          }}
          title={
            playerRole === SELECT_BATTER
              ? t("REPLACE_BATTER")
              : t("REPLACE_RUNNER")
          }
          currentPlayerName={
            playerRole === SELECT_BATTER
              ? `${strikerDetails?.name} (${matchData?.playersLatestJerseyNumbers?.[strikerDetails?.id]})`
              : `${nonStrikerDetails?.name} (${matchData?.playersLatestJerseyNumbers?.[nonStrikerDetails?.id]})`
          }
          rightButtonTitle={t("SAVE_CAMEL_CASE")}
        />
      )}
    </VStack>
  );
};
