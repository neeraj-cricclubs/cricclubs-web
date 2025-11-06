import { ScrollView, Text, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { TopPerformerOfTheSeriesCard } from "../../../../../../../../components/TopPerformerOfTheSeriesCard";
import { getFieldingStats } from "../../../../../../../../store/selector";
import { setSelectedPlayerId } from "../../../../../../../../store/slices/userProfileSlice";
import { dispatch } from "../../../../../../../../store/store";
import { FieldingStatsTableComponent } from "../FieldingStatsTableComponent";

export const BestWicketKeeperScreen = () => {
  const fieldingStats = useSelector(getFieldingStats) ?? [];
  const navigation = useNavigation();

  const filteredFieldingStats = useMemo(
    () =>
      fieldingStats
        ?.map((item: any) => ({
          ...item,
          catches:
            item.wkcatches,
            //  + item.direct + item.indirect + item.stumpings,
          total: item.wkcatches + item.direct + item.indirect + item.stumpings,
        }))
        ?.sort((a, b) => b?.catches - a?.catches),
    [fieldingStats]
  );

  return (
    <ScrollView flex={1}>
      <VStack gap={10}>
        {filteredFieldingStats?.slice(0, 3)?.map((player, index) => (
          <TopPerformerOfTheSeriesCard
            key={player?.playerID || index}
            index={index + 1}
            icon={player?.profilepic_file_path}
            innings={player?.totalMatches}
            playerName={`${player?.firstName.trim()} ${player.lastName.trim()}`}
            teamName={player?.teamName}
            value={`${player?.catches} WK Catches`}
            onPress={() => {
              dispatch(setSelectedPlayerId(player?.playerID));
              navigation.navigate("UserProfileTabs");
            }}
          />
        ))}
      </VStack>

      <VStack mx={13}>
        <Text mb={9} mt={25} variant="semiBoldText12Black">
          {t("BEST_WICKET_KEEPER")}
        </Text>

        <FieldingStatsTableComponent
          data={[...filteredFieldingStats]}
          headerLabels={["RO", "IRO", "Stump", "Total"]}
        />
      </VStack>
    </ScrollView>
  );
};
