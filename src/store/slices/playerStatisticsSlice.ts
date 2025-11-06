import { createSlice } from "@reduxjs/toolkit";
import { set } from "lodash";
import {
  getPlayerBattingStatsThunk,
  getPlayerBowlingStatsThunk,
  getStatsThunk,
} from "../../api/thunks/playerStatisticsThunk";
import {
  PlayerBattingStats,
  PlayerBowlingStats,
  PlayerStatistics,
} from "../../interfaces/PlayerStatisticsInterface";

interface InitialValues {
  meta: { isLoading: boolean };
  stats?: PlayerStatistics;
  playerBattingStats?: PlayerBattingStats;
  playerBowlingStats?: PlayerBowlingStats;
}

const initialValues: InitialValues = {
  meta: { isLoading: false },
  stats: undefined,
  playerBattingStats: undefined,
  playerBowlingStats: undefined,
};

export const playerStatisticsSlice = createSlice({
  name: "playerStatisticsSlice",
  initialState: initialValues,

  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(getStatsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getStatsThunk.fulfilled, (state, action) => {
        set(state, "stats", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getStatsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getPlayerBattingStatsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getPlayerBattingStatsThunk.fulfilled, (state, action) => {
        set(state, "playerBattingStats", action?.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getPlayerBattingStatsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getPlayerBowlingStatsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getPlayerBowlingStatsThunk.fulfilled, (state, action) => {
        set(state, "playerBowlingStats", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getPlayerBowlingStatsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {} = playerStatisticsSlice.actions;

export default playerStatisticsSlice.reducer;
