import { ScrollView, Text, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { useSelector } from "react-redux";
import { TopPerformerOfTheSeriesCard } from "../../../../../../../../components/TopPerformerOfTheSeriesCard";
import { BowlingStats } from "../../../../../../../../interfaces/LeaguesInterface";
import { getBowlingStats } from "../../../../../../../../store/selector";
import { setSelectedPlayerId } from "../../../../../../../../store/slices/userProfileSlice";
import { dispatch } from "../../../../../../../../store/store";
import { formulaBowlingAve } from "../BowlingStats.helpers";
import { BowlingStatsTableComponent } from "../BowlingStatsTableComponent";

export const BestBowlingAverageScreen = ({ data }: { data: any }) => {
  const bowlingStats = useSelector(getBowlingStats) || [];
  const navigation = useNavigation();

  return (
    <ScrollView flex={1}>
      <VStack gap={10}>
        {data?.map((player: BowlingStats, index: number) => (
          <TopPerformerOfTheSeriesCard
            key={player?.playerID || index}
            index={index + 1}
            icon={player?.profilepic_file_path}
            innings={player?.innings}
            playerName={`${player?.firstName.trim()} ${player.lastName.trim()}`}
            teamName={player?.teamName}
            value={`${formulaBowlingAve({
              runsScored: player?.runs,
              wickets: player?.wickets,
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
          {t("BEST_BOWLING_AVERAGE")}
        </Text>

        <BowlingStatsTableComponent
          data={[...bowlingStats]
            ?.map((player) => {
              const bowlingAverage = formulaBowlingAve({
                runsScored: player?.runs,
                wickets: player?.wickets,
                roundOff: 2,
              });

              return {
                ...player,
                bowlingAverage,
              };
            })
            ?.sort((a, b) => {
              if (a.bowlingAverage === "0.00") return 1;
              if (b.bowlingAverage === "0.00") return -1;
              // Otherwise, sort by strike rate in ascending order
              return a.bowlingAverage - b.bowlingAverage;
            })}
          category="Best Bowling Average"
          headerLabels={["M", "Inn", "Econ", "Avg"]}
        />
      </VStack>
    </ScrollView>
  );
};
