import { View, FlatList } from "@gluestack-ui/themed";
import React from "react";
import { PlayerWagonWheelAnalytics } from "../../../components/PlayerWagonWheelAnalytics";
import { MatchWiseStatsChart } from "../MatchWiseStatsChart";
import { OutTypesChart } from "../OutTypesChart";
import { PerformanceByMatchInnings } from "../PerformanceByMatchInnings";
import { RunsBreakdownChart } from "../RunsBreakdownChart";
import { BatterOutBetweenChart } from "./BatterOutBetweenChart";
import { BattingPositionsChart } from "./BattingPositionsChart";
import { PerformanceAgainstBowlingTypes } from "../PerformanceAgainstBowlingTypes";

type ChartItem = {
  id: string;
  component: () => JSX.Element;
};

const chartComponents: ChartItem[] = [
  {
    id: "wagonWheel",
    component: () => <PlayerWagonWheelAnalytics type="batting" />,
  },
  {
    id: "performanceByInnings",
    component: () => <PerformanceByMatchInnings type="batting" />,
  },
  {
    id: "performanceAgainstBowling",
    component: () => <PerformanceAgainstBowlingTypes type="batting" />,
  },
  {
    id: "matchWiseStats",
    component: () => <MatchWiseStatsChart type="batting" />,
  },
  {
    id: "outTypes",
    component: () => <OutTypesChart type="batting" />,
  },
  {
    id: "batterOutBetween",
    component: () => <BatterOutBetweenChart />,
  },
  {
    id: "battingPositions",
    component: () => <BattingPositionsChart />,
  },
  {
    id: "runsBreakdown",
    component: () => <RunsBreakdownChart type="batting" />,
  },
];

export const BatterAnalytics = () => {
  const renderChartItem = ({ item }: { item: ChartItem }) => {
    const ChartComponent = item.component;
    return (
      <View px={13} py={5}>
        <ChartComponent />
      </View>
    );
  };
  return (
    <FlatList
      data={chartComponents}
      renderItem={renderChartItem}
      keyExtractor={(item) => item.id}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={true}
      initialNumToRender={chartComponents.length}
      maxToRenderPerBatch={chartComponents.length}
      windowSize={chartComponents.length}
      contentContainerStyle={{ paddingBottom: 20 }}
    />
  );
};
