import { createSlice } from "@reduxjs/toolkit";
import { set } from "lodash";
import {
  getAllMatchWiseStatsThunk,
  getBatsmanOutBetweenRunsThunk,
  getBatsmanOutVSBallsThunk,
  getBatsmanRunsBreakDownThunk,
  getBattingOutTypesThunk,
  getBattingPositionThunk,
  getBowlerBallByBallExtrasThunk,
  getBowlerBallByBallWicketsBoundaryThunk,
  getBowlerBattingPositionVSWicketsThunk,
  getbowlerExtrasAnalysisThunk,
  getBowlerPerformVSDiffPhasesThunk,
  getBowlerRunsBreakDownThunk,
  getBowlingOutTypesThunk,
  getPlayerActiveYearsThunk,
  getPlayerWicketHaulsThunk,
} from "../../api/thunks/playerAnalyticsThunk";
import {
  BatsmanRunsBreakDown,
  BattingOutTypes,
  BattingPositions,
  BowlerBallByBallExtras,
  BowlerBallByBallWicketsBoundary,
  BowlerPerformVSDiffPhases,
  BowlingOutTypes,
  PlayerAllMatchWiseStats,
  PlayerWicketHauls,
} from "../../interfaces/PlayerBattingAnalyticsInterface";
import { IdValue } from "../../interfaces/ScoringInterface";

interface InitialValues {
  meta: { isLoading: boolean };
  playerAllMatchWiseStats?: PlayerAllMatchWiseStats;
  playerActiveYears?: IdValue[];
  battingOutTypes?: BattingOutTypes;
  bowlingOutTypes?: BowlingOutTypes;
  batsmanOutVSBalls?: { [key: string]: number };
  batsmanOutBetweenRuns?: { [key: string]: number };
  battingPositions?: BattingPositions;
  batsmanRunsBreakDown?: BatsmanRunsBreakDown[];
  bowlerRunsBreakDown?: BatsmanRunsBreakDown[];
  bowlerPerformVSDiffPhases?: BowlerPerformVSDiffPhases[];
  maxRunsNoOfTimesPercent?: number;
  playerWicketHauls?: PlayerWicketHauls;
  bowlerBattingPositionVSWickets?: { [key: string]: number };
  bowlerExtrasAnalysis?: { [key: string]: number };
  bowlerBallByBallExtras?: BowlerBallByBallExtras[];
  bowlerBallByBallWicketsBoundary?: BowlerBallByBallWicketsBoundary[];
}

const initialValues: InitialValues = {
  meta: { isLoading: false },
  playerAllMatchWiseStats: undefined,
  playerActiveYears: undefined,
  battingOutTypes: undefined,
  bowlingOutTypes: undefined,
  batsmanOutVSBalls: undefined,
  batsmanOutBetweenRuns: undefined,
  battingPositions: undefined,
  batsmanRunsBreakDown: undefined,
  bowlerRunsBreakDown: undefined,
  bowlerPerformVSDiffPhases: undefined,
  maxRunsNoOfTimesPercent: undefined,
  playerWicketHauls: undefined,
  bowlerBattingPositionVSWickets: undefined,
  bowlerExtrasAnalysis: undefined,
  bowlerBallByBallExtras: undefined,
  bowlerBallByBallWicketsBoundary: undefined,
};

export const playerAnalyticsSlice = createSlice({
  name: "playerAnalyticsSlice",
  initialState: initialValues,

  reducers: {
    setMaxRunsNoOfTimesPercent: (state, action) => {
      state.maxRunsNoOfTimesPercent = action.payload;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getAllMatchWiseStatsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getAllMatchWiseStatsThunk.fulfilled, (state, action) => {
        set(state, "playerAllMatchWiseStats", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getAllMatchWiseStatsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getPlayerActiveYearsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getPlayerActiveYearsThunk.fulfilled, (state, action) => {
        set(
          state,
          "playerActiveYears",
          action.payload?.data?.map((item: number) => ({
            id: item,
            value: item,
          }))
        );
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getPlayerActiveYearsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getBattingOutTypesThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getBattingOutTypesThunk.fulfilled, (state, action) => {
        set(state, "battingOutTypes", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getBattingOutTypesThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getBowlingOutTypesThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getBowlingOutTypesThunk.fulfilled, (state, action) => {
        set(state, "bowlingOutTypes", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getBowlingOutTypesThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getBatsmanOutVSBallsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getBatsmanOutVSBallsThunk.fulfilled, (state, action) => {
        set(state, "batsmanOutVSBalls", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getBatsmanOutVSBallsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getBatsmanOutBetweenRunsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getBatsmanOutBetweenRunsThunk.fulfilled, (state, action) => {
        set(state, "batsmanOutBetweenRuns", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getBatsmanOutBetweenRunsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getBattingPositionThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getBattingPositionThunk.fulfilled, (state, action) => {
        set(state, "battingPositions", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getBattingPositionThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getBatsmanRunsBreakDownThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getBatsmanRunsBreakDownThunk.fulfilled, (state, action) => {
        set(state, "batsmanRunsBreakDown", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getBatsmanRunsBreakDownThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getBowlerRunsBreakDownThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getBowlerRunsBreakDownThunk.fulfilled, (state, action) => {
        set(state, "bowlerRunsBreakDown", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getBowlerRunsBreakDownThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getBowlerPerformVSDiffPhasesThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getBowlerPerformVSDiffPhasesThunk.fulfilled, (state, action) => {
        set(state, "bowlerPerformVSDiffPhases", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getBowlerPerformVSDiffPhasesThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getPlayerWicketHaulsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getPlayerWicketHaulsThunk.fulfilled, (state, action) => {
        set(state, "playerWicketHauls", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getPlayerWicketHaulsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getBowlerBattingPositionVSWicketsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        getBowlerBattingPositionVSWicketsThunk.fulfilled,
        (state, action) => {
          set(state, "bowlerBattingPositionVSWickets", action.payload?.data);
          set(state, "meta", { isLoading: false, status: "success" });
        }
      )
      .addCase(getBowlerBattingPositionVSWicketsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getbowlerExtrasAnalysisThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getbowlerExtrasAnalysisThunk.fulfilled, (state, action) => {
        set(state, "bowlerExtrasAnalysis", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getbowlerExtrasAnalysisThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getBowlerBallByBallExtrasThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getBowlerBallByBallExtrasThunk.fulfilled, (state, action) => {
        set(state, "bowlerBallByBallExtras", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getBowlerBallByBallExtrasThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getBowlerBallByBallWicketsBoundaryThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        getBowlerBallByBallWicketsBoundaryThunk.fulfilled,
        (state, action) => {
          set(state, "bowlerBallByBallWicketsBoundary", action.payload?.data);
          set(state, "meta", { isLoading: false, status: "success" });
        }
      )
      .addCase(getBowlerBallByBallWicketsBoundaryThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const { setMaxRunsNoOfTimesPercent } = playerAnalyticsSlice.actions;

export default playerAnalyticsSlice.reducer;
