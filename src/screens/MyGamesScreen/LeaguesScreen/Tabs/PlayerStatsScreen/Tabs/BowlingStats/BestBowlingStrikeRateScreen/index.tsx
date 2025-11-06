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
import { formulaBowlingSR } from "../BowlingStats.helpers";
import { BowlingStatsTableComponent } from "../BowlingStatsTableComponent";

export const BestBowlingStrikeRateScreen = ({ data }: { data: any }) => {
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
            value={`${formulaBowlingSR({
              balls: player?.balls,
              wickets: player?.wickets,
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
          {t("BEST_BOWLING_STRIKE_RATE")}
        </Text>

        <BowlingStatsTableComponent
          data={[...bowlingStats]
            ?.map((player) => {
              const bowlingStrikeRate = formulaBowlingSR({
                balls: player?.balls,
                wickets: player?.wickets,
              });

              return {
                ...player,
                bowlingStrikeRate,
              };
            })
            ?.sort((a, b) => {
              if (a.bowlingStrikeRate === "0.00") return 1;
              if (b.bowlingStrikeRate === "0.00") return -1;
              return a.bowlingStrikeRate - b.bowlingStrikeRate;
            })}
          category="Best Bowling Strike Rate"
          headerLabels={["M", "Inn", "Econ", "S.R"]}
        />
      </VStack>
    </ScrollView>
  );
};
