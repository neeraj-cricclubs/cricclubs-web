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
import { BowlingStatsTableComponent } from "../BowlingStatsTableComponent";

export const MostDotBallsScreen = ({ data }: { data: any }) => {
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
            value={`${player?.dotBalls} Most Dot Balls`}
            onPress={() => {
              dispatch(setSelectedPlayerId(player?.playerID));
              navigation.navigate("UserProfileTabs");
            }}
          />
        ))}
      </VStack>

      <VStack mx={13}>
        <Text mb={9} mt={25} variant="semiBoldText12Black">
          {t("MOST_DOT_BALLS")}
        </Text>

        <BowlingStatsTableComponent
          data={[...bowlingStats]?.sort((a, b) => b?.dotBalls - a?.dotBalls)}
          category="Most Dot Balls"
          headerLabels={["M", "Inn", "Econ", "Dots"]}
        />
      </VStack>
    </ScrollView>
  );
};
