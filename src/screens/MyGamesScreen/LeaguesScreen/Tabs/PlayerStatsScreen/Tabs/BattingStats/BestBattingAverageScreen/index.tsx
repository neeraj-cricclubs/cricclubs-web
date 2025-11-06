import { ScrollView, Text, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { useSelector } from "react-redux";
import { TopPerformerOfTheSeriesCard } from "../../../../../../../../components/TopPerformerOfTheSeriesCard";
import { getBattingStats } from "../../../../../../../../store/selector";
import { setSelectedPlayerId } from "../../../../../../../../store/slices/userProfileSlice";
import { dispatch } from "../../../../../../../../store/store";
import { formulaAve } from "../BattingStats.helpers";
import { BattingStatsTableComponent } from "../BattingStatsTableComponent";

export const BestBattingAverageScreen = ({ data }: { data: any }) => {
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
            value={`${formulaAve({
              runsScored: player?.runsScored,
              innings: player?.innings,
              notOuts: player?.notOuts,
            })} Avg`}
            onPress={() => {
              dispatch(setSelectedPlayerId(player?.playerID));
              navigation.navigate("UserProfileTabs");
            }}
          />
        ))}
      </VStack>

      <VStack mx={13}>
        <Text mb={9} mt={25} variant="semiBoldText12Black">
          {t("BEST_BATTING_AVERAGE")}
        </Text>

        <BattingStatsTableComponent
          data={[...battingStats]
            .map((player) => {
              const battingAverage = formulaAve({
                innings: player?.innings,
                notOuts: player?.notOuts,
                runsScored: player?.runsScored,
              });

              return {
                ...player,
                battingAverage,
              };
            })
            .sort((a, b) => {
              if (a?.battingAverage === "N/A") return 1;
              if (b?.battingAverage === "N/A") return -1;
              return (
                (b?.battingAverage as number) - (a?.battingAverage as number)
              );
            })}
          category="Avg"
          headerLabels={["M", "Inn", "Runs", "Avg"]}
        />
      </VStack>
    </ScrollView>
  );
};
