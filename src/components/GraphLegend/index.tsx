import { HStack, Text, View } from "@gluestack-ui/themed";
import React from "react";
import { useSelector } from "react-redux";
import { getChartDataSetsData } from "../../store/selector";
import { newDesignColors } from "../../styles/colors";
import { LegendTeamData } from "./GraphLegend.interfaces";

export const GraphLegend = () => {
  const chartDataSetsData = useSelector(getChartDataSetsData);

  const team1Data: LegendTeamData = {
    teamName: chartDataSetsData?.team1Name ?? "",
    runs: chartDataSetsData?.team1TotalRuns ?? 0,
    wickets: chartDataSetsData?.team1TotalWickets ?? 0,
  };

  const team2Data: LegendTeamData = {
    teamName: chartDataSetsData?.team2Name ?? "",
    runs: chartDataSetsData?.team2TotalRuns ?? 0,
    wickets: chartDataSetsData?.team2TotalWickets ?? 0,
  };

  const TeamLegend = ({
    teamData,
    isTeam1 = true,
  }: {
    teamData: LegendTeamData;
    isTeam1?: boolean;
  }) => {
    return (
      <HStack alignItems="center" gap={7} w={"40%"}>
        <View
          h={12}
          w={12}
          borderRadius={15}
          bg={isTeam1 ? newDesignColors?.primaryColor : newDesignColors.orange}
        ></View>
        <Text variant="mediumText12Black">{`${teamData?.teamName} (${teamData?.runs}/${teamData?.wickets})`}</Text>
      </HStack>
    );
  };

  return (
    <HStack justifyContent="space-evenly" w={"100%"}>
      <TeamLegend teamData={team1Data} />
      <TeamLegend teamData={team2Data} isTeam1={false} />
    </HStack>
  );
};
