import { createSlice } from "@reduxjs/toolkit";
import { set } from "lodash";
import {
  dlParScoreBallByBallThunk,
  getBallByBallProgressionThunk,
  getBallByBallThunk,
  getBoundaryBallPercentageThunk,
  getBoundryPercentagePerBallThunk,
  getDotBallPercentageThunk,
  getGalleryImagesThunk,
  getMatchHeadersInfoThunk,
  getMatchInfoThunk,
  getMatchResultsAtGroundThunk,
  getOutTypesBreakdownThunk,
  getPlayersToWatchOutThunk,
  getPreviousEncountersThunk,
  getRecentFormsThunk,
  getRunsBreakdownThunk,
  getScoreCardSummaryThunk,
  getScoreCardThunk,
} from "../../api/thunks/scoreCardsThunk";
import {
  GalleryItem,
  GetBallByBall,
  MatchInfo,
  MatchInfoHeaders,
  MatchResultsAtGround,
  PlayersToWatchOutProps,
  PreviousEncounters,
  RecentForms,
  ScoreCardData,
  ScoreCardSummaryProps,
} from "../../interfaces/ScoreCardInterface";

interface ParScoreDataInitialStateProps {
  meta: {
    isLoading: boolean;
    matchInfoLoading?: boolean;
    matchInfoHeadersLoading?: boolean;
    matchResultsAtGroundLoading?: boolean;
    recentFormsLoading?: boolean;
    previousEncountersLoading?: boolean;
    playersToWatchOutLoading?: boolean;
    outTypesBreakdownLoading?: boolean;
    boundryPercentagePerBallLoading?: boolean;
    galleryImagesLoading?: boolean;
    ballbyBallProgressionLoading?: boolean;
    runsBreakdownLoading?: boolean;
    dotBallsPercentageLoading?: boolean;
    boundaryBallPercentageLoading?: boolean;
    scoreCardSummaryLoading?: boolean;
  };
  data: {
    matchInfo?: MatchInfo;
    recentForms?: RecentForms;
    scoreCardData?: ScoreCardData;
    getBallByBallData?: GetBallByBall;
    matchInfoHeaders?: MatchInfoHeaders;
    previousEncounters?: PreviousEncounters[];
    playersToWatchOut?: PlayersToWatchOutProps;
    matchResultsAtGround?: MatchResultsAtGround;
    outTypesBreakdown?: { [key: string]: string[] };
    boundryPercentagePerBall?: { [key: string]: number[] };
    galleryImages?: GalleryItem[];
    ballbyBallProgression?: number[] | { values1: string; values2: string }[];
    runsBreakdown?: { [key: string]: number };
    dotBallsPercentage?: number[];
    boundaryBallPercentage?: number[];
    scoreCardSummary?: ScoreCardSummaryProps;
    dlParScoreBallByBall?: string;
  };
}

const initialState: Record<string, ParScoreDataInitialStateProps> = {};

const scoreCardSlice = createSlice({
  name: "scoreCardSlice",
  initialState,

  reducers: {
    clearScorecardData(state, action) {
      state = initialState;
    },
    clearPlayerStats(state, action) {
      set(state, "ballbyBallProgression", undefined);
      set(state, "runsBreakdown", undefined);
      set(state, "dotBallsPercentage", undefined);
      set(state, "boundaryBallPercentage", undefined);
    },
    clearScoreCardSummaryData(state, action) {
      set(state, "scoreCardSummary", undefined);
    },
    clearDlParscoreBallByBall: (state, action) => {
      set(state, "dlParScoreBallByBall", undefined);
    },
  },

  extraReducers(builder) {
    builder

      .addCase(getBallByBallThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getBallByBallThunk.fulfilled, (state, action) => {
        const { data, id } = action.payload;
        // set(state, "getBallByBallData", action.payload);
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.getBallByBallData = data;

        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getBallByBallThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getScoreCardThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getScoreCardThunk.fulfilled, (state, action) => {
        // set(state, "scoreCardData", action.payload);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.scoreCardData = data?.data;

        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getScoreCardThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getMatchInfoThunk.pending, (state) => {
        set(state, "meta", { matchInfoLoading: true });
      })
      .addCase(getMatchInfoThunk.fulfilled, (state, action) => {
        // set(state, "matchInfo", action.payload);
        const { data, id } = action.payload;

        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.matchInfo = data;

        set(state, "meta", { matchInfoLoading: false, status: "success" });
      })
      .addCase(getMatchInfoThunk.rejected, (state) => {
        set(state, "meta", { matchInfoLoading: false });
      })

      .addCase(getMatchHeadersInfoThunk.pending, (state) => {
        set(state, "meta", { matchInfoHeadersLoading: true });
      })
      .addCase(getMatchHeadersInfoThunk.fulfilled, (state, action) => {
        // set(state, "matchInfoHeaders", action.payload);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.matchInfoHeaders = data;

        set(state, "meta", {
          matchInfoHeadersLoading: false,
          status: "success",
        });
      })
      .addCase(getMatchHeadersInfoThunk.rejected, (state) => {
        set(state, "meta", { matchInfoHeadersLoading: false });
      })

      .addCase(getMatchResultsAtGroundThunk.pending, (state) => {
        set(state, "meta", { matchResultsAtGroundLoading: true });
      })
      .addCase(getMatchResultsAtGroundThunk.fulfilled, (state, action) => {
        // set(state, "matchResultsAtGround", action.payload);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.matchResultsAtGround = data;

        set(state, "meta", {
          matchResultsAtGroundLoading: false,
          status: "success",
        });
      })
      .addCase(getMatchResultsAtGroundThunk.rejected, (state) => {
        set(state, "meta", { matchResultsAtGroundLoading: false });
      })

      .addCase(getRecentFormsThunk.pending, (state) => {
        set(state, "meta", { recentFormsLoading: true });
      })
      .addCase(getRecentFormsThunk.fulfilled, (state, action) => {
        // set(state, "recentForms", action.payload);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.recentForms = data?.data;

        set(state, "meta", {
          recentFormsLoading: false,
          status: "success",
        });
      })
      .addCase(getRecentFormsThunk.rejected, (state) => {
        set(state, "meta", { recentFormsLoading: false });
      })

      .addCase(getPreviousEncountersThunk.pending, (state) => {
        set(state, "meta", { previousEncountersLoading: true });
      })
      .addCase(getPreviousEncountersThunk.fulfilled, (state, action) => {
        // set(state, "previousEncounters", action.payload);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.previousEncounters = data?.data;
        set(state, "meta", {
          previousEncountersLoading: false,
          status: "success",
        });
      })
      .addCase(getPreviousEncountersThunk.rejected, (state) => {
        set(state, "meta", { previousEncountersLoading: false });
      })

      .addCase(getPlayersToWatchOutThunk.pending, (state) => {
        set(state, "meta", { playersToWatchOutLoading: true });
      })
      .addCase(getPlayersToWatchOutThunk.fulfilled, (state, action) => {
        // set(state, "playersToWatchOut", action.payload);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.playersToWatchOut = data?.data;
        set(state, "meta", {
          playersToWatchOutLoading: false,
          status: "success",
        });
      })
      .addCase(getPlayersToWatchOutThunk.rejected, (state) => {
        set(state, "meta", { playersToWatchOutLoading: false });
      })
      .addCase(getOutTypesBreakdownThunk.pending, (state) => {
        set(state, "meta", { outTypesBreakdownLoading: true });
      })
      .addCase(getOutTypesBreakdownThunk.fulfilled, (state, action) => {
        // set(state, "outTypesBreakdown", action.payload);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.outTypesBreakdown = data?.data;

        set(state, "meta", {
          outTypesBreakdownLoading: false,
          status: "success",
        });
      })
      .addCase(getOutTypesBreakdownThunk.rejected, (state) => {
        set(state, "meta", { outTypesBreakdownLoading: false });
      })
      .addCase(getBoundryPercentagePerBallThunk.pending, (state) => {
        set(state, "meta", { boundryPercentagePerBallLoading: true });
      })
      .addCase(getBoundryPercentagePerBallThunk.fulfilled, (state, action) => {
        // set(state, "boundryPercentagePerBall", action.payload);

        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.boundryPercentagePerBall = data?.data;

        set(state, "meta", {
          boundryPercentagePerBallLoading: false,
          status: "success",
        });
      })
      .addCase(getBoundryPercentagePerBallThunk.rejected, (state) => {
        set(state, "meta", { boundryPercentagePerBallLoading: false });
      })
      .addCase(getGalleryImagesThunk.pending, (state) => {
        set(state, "meta", { galleryImagesLoading: true });
      })
      .addCase(getGalleryImagesThunk.fulfilled, (state, action) => {
        // set(state, "galleryImages", action.payload.data);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.galleryImages = data?.data;
        set(state, "meta", {
          galleryImagesLoading: false,
          status: "success",
        });
      })
      .addCase(getGalleryImagesThunk.rejected, (state) => {
        set(state, "meta", { galleryImagesLoading: false });
      })
      .addCase(getBallByBallProgressionThunk.pending, (state) => {
        set(state, "meta", { ballbyBallProgressionLoading: true });
      })
      .addCase(getBallByBallProgressionThunk.fulfilled, (state, action) => {
        // set(state, "ballbyBallProgression", action.payload.data);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.ballbyBallProgression = data?.data;
        set(state, "meta", {
          ballbyBallProgressionLoading: false,
          status: "success",
        });
      })
      .addCase(getBallByBallProgressionThunk.rejected, (state) => {
        set(state, "meta", { ballbyBallProgressionLoading: false });
      })
      .addCase(getRunsBreakdownThunk.pending, (state) => {
        set(state, "meta", { runsBreakdownLoading: true });
      })
      .addCase(getRunsBreakdownThunk.fulfilled, (state, action) => {
        set(state, "runsBreakdown", action.payload?.data);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.runsBreakdown = data?.data;
        set(state, "meta", {
          runsBreakdownLoading: false,
          status: "success",
        });
      })
      .addCase(getRunsBreakdownThunk.rejected, (state) => {
        set(state, "meta", { runsBreakdownLoading: false });
      })
      .addCase(getDotBallPercentageThunk.pending, (state) => {
        set(state, "meta", { dotBallsPercentageLoading: true });
      })
      .addCase(getDotBallPercentageThunk.fulfilled, (state, action) => {
        // set(state, "dotBallsPercentage", action.payload.data);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.dotBallsPercentage = data?.data;
        set(state, "meta", {
          dotBallsPercentageLoading: false,
          status: "success",
        });
      })
      .addCase(getDotBallPercentageThunk.rejected, (state) => {
        set(state, "meta", { dotBallsPercentageLoading: false });
      })
      .addCase(getBoundaryBallPercentageThunk.pending, (state) => {
        set(state, "meta", { boundaryBallPercentageLoading: true });
      })
      .addCase(getBoundaryBallPercentageThunk.fulfilled, (state, action) => {
        // set(state, "boundaryBallPercentage", action.payload.data);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.boundaryBallPercentage = data?.data;
        set(state, "meta", {
          boundaryBallPercentageLoading: false,
          status: "success",
        });
      })
      .addCase(getBoundaryBallPercentageThunk.rejected, (state) => {
        set(state, "meta", { boundaryBallPercentageLoading: false });
      })
      .addCase(getScoreCardSummaryThunk.pending, (state) => {
        set(state, "meta", { scoreCardSummaryLoading: true });
      })
      .addCase(getScoreCardSummaryThunk.fulfilled, (state, action) => {
        // set(state, "scoreCardSummary", action.payload.data);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.scoreCardSummary = data;

        set(state, "meta", {
          scoreCardSummaryLoading: false,
          status: "success",
        });
      })
      .addCase(getScoreCardSummaryThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(dlParScoreBallByBallThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(dlParScoreBallByBallThunk.fulfilled, (state, action) => {
        // set(state, "dlParScoreBallByBall", action.payload.data);
        const { data, id } = action.payload;
        if (!state[id]) {
          state[id] = { data: {} };
        }

        state[id].data.dlParScoreBallByBall = data?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(dlParScoreBallByBallThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {
  clearScorecardData,
  clearPlayerStats,
  clearScoreCardSummaryData,
  clearDlParscoreBallByBall,
} = scoreCardSlice.actions;

export default scoreCardSlice.reducer;
