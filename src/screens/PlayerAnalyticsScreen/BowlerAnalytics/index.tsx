import { View, FlatList } from "@gluestack-ui/themed";
import React from "react";
import { PlayerWagonWheelAnalytics } from "../../../components/PlayerWagonWheelAnalytics";
import { MatchWiseStatsChart } from "../MatchWiseStatsChart";
import { OutTypesChart } from "../OutTypesChart";
import { PerformanceByMatchInnings } from "../PerformanceByMatchInnings";
import { RunsBreakdownChart } from "../RunsBreakdownChart";
import { BallByBallExtrasChart } from "./BallByBallExtrasChart";
import { BallByBallWicketsAndBoundariesChart } from "./BallByBallWicketsAndBoundariesChart";
import { BatterPositionChart } from "./BatterPositionChart";
import { BowlerExtrasAnalysisChart } from "./BowlerExtrasAnalysisChart";
import { BowlerPerformanceChart } from "./BowlerPerformanceChart";
import { PlayerWicketHaulsChart } from "./PlayerWicketHaulsChart";

type ChartItem = {
  id: string;
  component: () => JSX.Element;
};

const chartComponents: ChartItem[] = [
  {
    id: "wagonWheel",
    component: () => <PlayerWagonWheelAnalytics type="bowling" />,
  },
  {
    id: "performanceByInnings",
    component: () => <PerformanceByMatchInnings type="bowling" />,
  },
  {
    id: "matchWiseStats",
    component: () => <MatchWiseStatsChart type="bowling" />,
  },
  {
    id: "outTypes",
    component: () => <OutTypesChart type="bowling" />,
  },
  {
    id: "runsBreakdown",
    component: () => <RunsBreakdownChart type="bowling" />,
  },
  {
    id: "bowlerPerformance",
    component: () => <BowlerPerformanceChart />,
  },
  {
    id: "wicketHauls",
    component: () => <PlayerWicketHaulsChart />,
  },
  {
    id: "batterPosition",
    component: () => <BatterPositionChart />,
  },
  {
    id: "extrasAnalysis",
    component: () => <BowlerExtrasAnalysisChart />,
  },
  {
    id: "ballByBallExtras",
    component: () => <BallByBallExtrasChart />,
  },
  {
    id: "ballByBallWickets",
    component: () => <BallByBallWicketsAndBoundariesChart />,
  },
];

export const BowlerAnalytics = () => {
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
