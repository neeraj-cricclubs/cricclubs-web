import { Card, Divider, HStack, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { LiveScoringSectionHeaderComponent } from "../../../../../../../../../../components/LiveScoringSectionHeaderComponent";
import {
  getSelectedPlayerStats,
  getUserDetails,
} from "../../../../../../../../../../store/selector";
import { newDesignColors } from "../../../../../../../../../../styles/colors";
import {
  calculateTotals,
  calculateTotalWickets,
} from "../../UserProfileTabs.helpers";

export const MyInfo = () => {
  const userDetails = useSelector(getUserDetails);
  const playerStats = useSelector(getSelectedPlayerStats);

  const matchTotals = useMemo(
    () => calculateTotals(playerStats?.battingStats ?? []),
    [playerStats]
  );

  const totalWickets = useMemo(
    () => calculateTotalWickets(playerStats?.bowlingStats ?? []),
    [playerStats]
  );

  return (
    <VStack mb={10}>
      <LiveScoringSectionHeaderComponent
        title={t("MY_INFO")}
        isMoreClicked={false}
        hideViewMore={true}
        onPress={() => {}}
      />

      <HStack mx={13} mb={15} gap={10} flex={1}>
        <Card p={6} gap={5} flex={1}>
          <Text textAlign="center" variant="semiBoldText15Black">
            {matchTotals?.totalMatches}
          </Text>
          <Text textAlign="center" variant="mediumText11DotColor">
            {t("MATCHES")}
          </Text>
        </Card>
        <Card p={6} gap={5} flex={1}>
          <Text textAlign="center" variant="semiBoldText15Black">
            {matchTotals?.totalRunsScored}
          </Text>
          <Text textAlign="center" variant="mediumText11DotColor">
            {t("RUNS1")}
          </Text>
        </Card>
        <Card p={6} gap={5} flex={1}>
          <Text textAlign="center" variant="semiBoldText15Black">
            {totalWickets}
          </Text>
          <Text textAlign="center" variant="mediumText11DotColor">
            {t("WICKETS")}
          </Text>
        </Card>
      </HStack>

      <Card p={13} mx={13}>
        <HStack flex={1} alignItems="center" justifyContent="space-between">
          <PlayerDetailsCard
            title={t("PLAYER_ID")}
            value={userDetails?.playerID ?? ""}
          />
          <PlayerDetailsCard
            title={t("PLAYING_ROLE")}
            value={userDetails?.playingRole ?? ""}
          />
        </HStack>
        <Divider h={1} my={12} bg={newDesignColors.borderColor} />
        <HStack flex={1} alignItems="center" justifyContent="space-between">
          <PlayerDetailsCard
            title={t("BATTING_STYLE")}
            value={userDetails?.battingStyle ?? ""}
          />
          <PlayerDetailsCard
            title={t("BOWLING_STYLE")}
            value={userDetails?.bowlingStyle ?? ""}
          />
        </HStack>
      </Card>
    </VStack>
  );
};

interface PlayerDetailsCardProps {
  title: string;
  value: string | number;
}

export const PlayerDetailsCard = ({ title, value }: PlayerDetailsCardProps) => {
  return (
    <VStack
      pl={10}
      gap={6}
      flex={1}
      borderLeftWidth={2}
      borderLeftColor={newDesignColors.orange}
      // h={35}
    >
      <Text variant="mediumText11DotColor">{title}</Text>
      <Text variant="semiBoldText12Black">{value}</Text>
    </VStack>
  );
};
