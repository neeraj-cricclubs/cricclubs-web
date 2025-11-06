import { ScrollView, Text, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { useSelector } from "react-redux";
import { TopPerformerOfTheSeriesCard } from "../../../../../../../../components/TopPerformerOfTheSeriesCard";
import { getBattingStats } from "../../../../../../../../store/selector";
import { setSelectedPlayerId } from "../../../../../../../../store/slices/userProfileSlice";
import { dispatch } from "../../../../../../../../store/store";
import { formulaSR } from "../BattingStats.helpers";
import { BattingStatsTableComponent } from "../BattingStatsTableComponent";

export const BestBattingStrikeRateScreen = ({ data }: { data: any }) => {
  const battingStats = useSelector(getBattingStats) || [];
  const navigation = useNavigation();

  return (
    <ScrollView flex={1}>
      <VStack gap={10}>
        {data?.map((player, index) => (
          <TopPerformerOfTheSeriesCard
            key={player?.playerID || index}
            index={index + 1}
            icon={player?.profilepic_file_path}
            innings={player?.innings}
            playerName={`${player?.firstName.trim()} ${player.lastName.trim()}`}
            teamName={player?.teamName}
            value={`${formulaSR({
              ballsFaced: player?.ballsFaced,
              runsScored: player?.runsScored,
            })} S.R`}
            onPress={() => {
              dispatch(setSelectedPlayerId(player?.playerID));
              navigation.navigate("UserProfileTabs");
            }}
          />
        ))}
      </VStack>

      <VStack mx={13}>
        <Text mb={9} mt={25} variant="semiBoldText12Black">
          {t("BEST_BATTING_STRIKE_RATE")}
        </Text>

        <BattingStatsTableComponent
          data={[...battingStats]
            ?.map((player) => ({
              ...player,
              strikeRate:
                player?.ballsFaced > 0
                  ? (player?.runsScored / player?.ballsFaced) * 100
                  : 0,
            }))
            ?.sort((p1, p2) => p2?.strikeRate - p1?.strikeRate)}
          category="S.R"
          headerLabels={["M", "Inn", "Runs", "S.R"]}
        />
      </VStack>
    </ScrollView>
  );
};
