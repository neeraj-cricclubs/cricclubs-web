import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getAllMatchWiseStatsThunk } from "../../../api/thunks/playerAnalyticsThunk";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { CustomizedBarGraph2 } from "../../../components/CustomizedBarGraph";
import LoaderComponent from "../../../components/LoaderComponent";
import { PlayerAnalyticsHeader } from "../../../components/PlayerAnalyticsHeader";
import {
  getPlayerAllMatchWiseStats,
  getSelectedPlayerId,
} from "../../../store/selector";
import { dispatch } from "../../../store/store";
import { ChartAxisDataProps } from "../../AnalyticsScreen/AnalyticsScreen.interfaces";
import { EmptyChartDataComponent } from "../EmptyChartDataComponent";
import { MatchWiseStatsChartProps } from "./MatchWiseStatsChart.interfaces";
import { View } from "@gluestack-ui/themed";

export const MatchWiseStatsChart = ({ type }: MatchWiseStatsChartProps) => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const matchWiseStats = useSelector(getPlayerAllMatchWiseStats);
  const [barchartData, setBarchartData] = useState<ChartAxisDataProps[]>();
  const [filter, setFilter] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (matchWiseStats) {
      const playerType = type === "batting" ? "battingStats" : "bowlingStats";
      const data = matchWiseStats?.[playerType]?.map((item) => ({
        x: item?.matchDate,
        y: type === "batting" ? (item as any)?.runs : (item as any)?.wickets,
      }));

      // Step 1: Sort data by date
      const sortedData = data?.sort?.((a, b) => new Date(a.x) - new Date(b.x));

      // Step 2: Extract first and last
      const first = sortedData?.[0];
      const last = sortedData?.[sortedData?.length - 1];

      // Step 3: Randomly select up to 15 remaining
      const remaining = sortedData?.slice(1, -1);
      const shuffled = remaining?.sort?.(() => 0.5 - Math.random());
      const randomSelection = shuffled?.slice?.(0, 15);

      // Step 4: Combine first, random, and last
      const finalData = [first ?? [], ...(randomSelection ?? []), last ?? []];

      // Step 5: Sort final data by date
      const result = finalData?.sort?.(
        (a, b) => new Date(a?.x) - new Date(b?.x)
      );

      setBarchartData(result ?? []);
    }
  }, [matchWiseStats]);

  const getDataHandler = async () => {
    if (selectedPlayerId) {
      setLoading(true);
      await dispatch(
        getAllMatchWiseStatsThunk({ playerId: selectedPlayerId, filter })
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    getDataHandler();
  }, [filter]);

  return (
    <PlayerAnalyticsHeader
      title="Runs Per Innings"
      getFiltersString={setFilter}
    >
      <ConditionalRender
        condition={loading}
          ifTrue={
                  <View minHeight={400}>
                    <LoaderComponent />
                  </View>
                }
        ifFalse={
          <ConditionalRender
            condition={!!(barchartData && barchartData?.length > 0)}
            ifTrue={
              <CustomizedBarGraph2
                data={[barchartData, []]}
                xAxisLabel="Date"
                yAxisLabel={type === "batting" ? "Runs" : "Wickets"}
                angle={(barchartData?.length ?? 0) > 2 ? 55 : 0}
              />
            }
            ifFalse={<EmptyChartDataComponent filter={filter} />}
          />
        }
      />
    </PlayerAnalyticsHeader>
  );
};
