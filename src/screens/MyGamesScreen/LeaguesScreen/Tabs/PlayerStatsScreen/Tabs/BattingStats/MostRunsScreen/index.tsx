import { ScrollView, Text, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { useSelector } from "react-redux";
import { TopPerformerOfTheSeriesCard } from "../../../../../../../../components/TopPerformerOfTheSeriesCard";
import { getBattingStats } from "../../../../../../../../store/selector";
import { setSelectedPlayerId } from "../../../../../../../../store/slices/userProfileSlice";
import { dispatch } from "../../../../../../../../store/store";
import { BattingStatsTableComponent } from "../BattingStatsTableComponent";
import { insertAds } from "../../../../../../../../components/AdComponent/Ads.helpers";
import { playerStatsAdUnitIds } from "../../../../../../../../utils/constants";

export const MostRunsScreen = ({ data }: { data: any }) => {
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
            value={`${player?.runsScored} Runs`}
            onPress={() => {
              dispatch(setSelectedPlayerId(player?.playerID));
              navigation.navigate("UserProfileTabs");
            }}
          />
        ))}
      </VStack>

      <VStack mx={13}>
        <Text mb={9} mt={25} variant="semiBoldText12Black">
          {t("MOST_RUNS")}
        </Text>

        <BattingStatsTableComponent
          data={insertAds({
            data: battingStats,
            adUnitIds: playerStatsAdUnitIds,
            showAdAtBeginning: false,
            insertAdAtPosition: 10,
          })}
          // data={battingStats}
          category="Runs"
          headerLabels={["M", "Inn", "Runs", "Avg"]}
        />
      </VStack>
    </ScrollView>
  );
};
