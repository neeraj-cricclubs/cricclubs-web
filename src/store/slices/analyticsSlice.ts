import { createSlice } from "@reduxjs/toolkit";
import { set } from "lodash";
import { getChartDataSetsThunk } from "../../api/thunks/analyticsThunk";
import {
  ChartDataSetsProps,
  OverData,
  RunsBreakdown,
} from "../../interfaces/AnalyticsInterface";
import { ChartDataProps } from "../../screens/AnalyticsScreen/AnalyticsScreen.interfaces";
import { filterNumbers } from "../../utils/common";
import { ANALYTICS } from "../../utils/strings";

interface InitialValues {
  meta: { chartDataSetsLoading: boolean };
  chartDataSets?: ChartDataSetsProps;
  overByOverChartData?: ChartDataProps;
  overByOverXlabelInterval?: number;
  wormChartData?: ChartDataProps;
  runRateChartData?: ChartDataProps;
  typesOfRunsChartData?: ChartDataProps;
}

const initialValues: InitialValues = {
  meta: { chartDataSetsLoading: true },
  chartDataSets: undefined,
  overByOverChartData: undefined,
  overByOverXlabelInterval: undefined,
  runRateChartData: undefined,
  wormChartData: undefined,
  typesOfRunsChartData: undefined,
};

export const analyticsSlice = createSlice({
  name: ANALYTICS,
  initialState: initialValues,

  reducers: {
    clearAnalyticsData: (state, action) => {
      state.meta.chartDataSetsLoading = true;
      state.chartDataSets = undefined;
      state.overByOverChartData = undefined;
      state.overByOverXlabelInterval = undefined;
      state.runRateChartData = undefined;
      state.wormChartData = undefined;
      state.typesOfRunsChartData = undefined;
    },
  },
  extraReducers(builder) {
    // if (getChartDataSetsThunk) {
    builder
      .addCase(getChartDataSetsThunk.pending, (state) => {
        set(state, "meta", { chartDataSetsLoading: true });
      })
      .addCase(getChartDataSetsThunk.fulfilled, (state, action) => {
        set(state, "chartDataSets", action.payload?.data);

        const data = action.payload?.data;

        const getOverByOverDataHandler = (data: OverData[]) => {
          const length = data?.length ?? 0;
          const skipInterval = length > 20 ? Math.floor(length / 10) : 1;

          if (skipInterval > (state.overByOverXlabelInterval ?? 0)) {
            state.overByOverXlabelInterval = skipInterval;
          }

          const chartData = [
            ...(data?.map((value, index) => ({
              x: value?.over ? String(value?.over ?? "") : 0,
              y: value?.runs ? Number(value?.runs ?? 0) : 0,
              extra: value?.wickets > 0 ? `${value?.wickets}w` : "",
            })) ?? []),
          ];

          return chartData?.length > 0 ? [{ x: 0, y: 0 }, ...chartData] : [];
        };

        const getWormChartDataHandler = (
          data: { over: number; totalRuns: number }[]
        ) => {
          const chartData = [
            ...(data?.map((item) => ({
              x: Number(item?.over ?? 0), // Show labels at intervals
              y: Number(item?.totalRuns ?? 0),
            })) ?? []),
          ];

          return chartData?.length > 0 ? [{ x: 0, y: 0 }, ...chartData] : [];
        };

        const getRunRateChartDataHandler = (data: number[]) => {
          const chartData = [
            ...(data?.map((value, index) => ({
              x: index + 1,
              y: value,
            })) ?? []),
          ];
          return chartData?.length > 0 ? [{ x: 0, y: 0 }, ...chartData] : [];
        };

        const getTypesOfRunsChartDataHandler = (data: RunsBreakdown) => {
          return [
            {
              x: "1s",
              y: Number(data?.singles ?? 0),
            },
            {
              x: "2s",
              y: Number(data?.doubles ?? 0),
            },
            {
              x: "3s",
              y: Number(data?.threes ?? 0),
            },
            {
              x: "4s",
              y: Number(data?.fours ?? 0),
            },
            {
              x: "5s",
              y: Number(data?.fives ?? 0),
            },
            {
              x: "6s",
              y: Number(data?.sixers ?? 0),
            },
            {
              x: "Extras",
              y: Number(data?.extras ?? 0),
            },
          ];
        };

        if (data) {
          const { team1, team2 } = data?.typeOfRuns ?? {};

          state.typesOfRunsChartData = {
            team1Data: team1
              ? getTypesOfRunsChartDataHandler(team1)?.reverse()
              : [],
            team2Data: team2
              ? getTypesOfRunsChartDataHandler(team2)?.reverse()
              : [],
          };
        }

        if (data?.overs) {
          const team1Data = filterNumbers(data?.team1RRChartData ?? []);
          const team2Data = filterNumbers(data?.team2RRChartData ?? []);

          const runRateChartData1 = getRunRateChartDataHandler(team1Data);
          const runRateChartData2 = getRunRateChartDataHandler(team2Data);

          state.runRateChartData = {
            team1Data: runRateChartData1,
            team2Data: runRateChartData2?.length > 0 ? runRateChartData2 : [],
          };
        }

        if (data?.overAndWorm) {
          state.wormChartData = {
            team1Data: getWormChartDataHandler(data?.overAndWorm?.team1),
            team2Data: getWormChartDataHandler(data?.overAndWorm?.team2),
          };
        }

        state.overByOverChartData = {
          team1Data: getOverByOverDataHandler(data?.overAndWorm?.team1),
          team2Data: getOverByOverDataHandler(data?.overAndWorm?.team2),
        };

        set(state, "meta", {
          chartDataSetsLoading: false,
          status: "success",
        });
      })
      .addCase(getChartDataSetsThunk.rejected, (state) => {
        set(state, "meta", { chartDataSetsLoading: false });
      });
    // }
  },
});

export const { clearAnalyticsData } = analyticsSlice.actions;

export default analyticsSlice.reducer;
