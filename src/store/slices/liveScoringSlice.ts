import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import {
  fetchClubsListThunk,
  fetchSchedulesThunk,
  fetchSeriesList,
} from "../../api/thunks/liveScoringThunk";
import { Meta } from "../../interfaces/ScoringInterface";
import { LIVE_SCORING_SLICE } from "../../utils/strings";
import { SeriesType } from "../../utils/common";
import { createGlSlice } from "../../utils/perf-improvement/gl-redux/gl-redux";

export interface Club {
  allowPlayerCustomId: number;
  clubId: number;
  clubName: string;
  isAcademy: number;
  location: string;
  logo_file_path: string;
  role: string;
  sport: string;
  status: any;
}

export interface Schedule {
  upcomingSessions?: any[];
  inProgressSessions?: any[];
  othersInProgressSessions?: any[];
  myMatches?: MyMatch[];
  otherInprogressMatches?: OtherInprogressMatch[];
  matchesReadyToStart?: MatchesReadyToStart[];
  myStreams?: FixtureDetails[];
  readyToStream?: FixtureDetails[];
  otherInprogressStreams?: FixtureDetails[];

  message: string;
  canUpdate: number;
}

export interface MyMatch {
  fixtureId?: number;
  teamOne?: number;
  teamTwo?: number;
  teamOneName?: string;
  teamTwoName?: string;
  t1_logo_file_path?: string;
  t2_logo_file_path?: string;
  date?: string;
  formatedDate?: string;
  time?: string;
  matchType?: string;
  seriesId?: number;
  seriesName?: string;
  scorerId?: number;
  seriesType?: SeriesType;
  clubId?: number;
  clubName?: string;
  streamKey?: any;
  feedUrl?: any;
  streamStartedFrom?: any;
  youtubePublicUrl?: any;
  matchId?: number;
  streamingStarted?: boolean;
  channel?: string;
  server?: string;
}

export interface FixtureDetails {
  fixtureId: number;
  teamOne: number; // ID of team one
  teamTwo: number; // ID of team two
  teamOneName: string; // Name of team one
  teamTwoName: string; // Name of team two
  t1_logo_file_path: string; // Logo file path for team one
  t2_logo_file_path: string; // Logo file path for team two
  date: string; // Match date in "MM/DD/YYYY" format
  formatedDate: string; // Match date in "MMM-DD-YYYY" format
  time: string; // Match time (e.g., "6:21 PM")
  matchType: string; // Match type (e.g., "l" for league)
  seriesId: number; // ID of the series
  seriesName: string; // Name of the series
  scorerId: number; // ID of the scorer, if any
  seriesType: string; // Type of series (e.g., "Twenty20")
  clubId: number; // ID of the club
  clubName: string; // Name of the club
  streamKey: string | null; // Stream key, if any
  feedUrl: string | null; // Feed URL for live streaming
  streamStartedFrom: string | null; // Information about when streaming started
  youtubePublicUrl: string | null; // Public YouTube URL for live streaming
  matchId: number; // ID of the match
  streamingStarted: boolean; // Whether streaming has started
}

export interface OtherInprogressMatch {
  fixtureId: number;
  teamOne: number;
  teamTwo: number;
  teamOneName: string;
  teamTwoName: string;
  t1_logo_file_path: string;
  t2_logo_file_path: string;
  date: string;
  formatedDate: string;
  time: string;
  matchType: string;
  seriesId: number;
  seriesName: string;
  scorerId: number;
  seriesType: string;
  clubId: number;
  clubName: string;
  streamKey: any;
  feedUrl: any;
  streamStartedFrom: any;
  youtubePublicUrl: any;
  matchId: number;
  streamingStarted: boolean;
}

export interface MatchesReadyToStart {
  fixtureId: number;
  teamOne: number;
  teamTwo: number;
  teamOneName: string;
  teamTwoName: string;
  t1_logo_file_path: string;
  t2_logo_file_path: string;
  date: string;
  formatedDate: string;
  time: string;
  matchType: string;
  seriesId: number;
  seriesName: string;
  scorerId: number;
  seriesType: string;
  clubId: number;
  clubName: string;
  streamKey: any;
  feedUrl: any;
  streamStartedFrom: any;
  youtubePublicUrl: any;
  matchId: number;
  streamingStarted: boolean;
}

export interface SeriesList {
  seriesID: number;
  seriesName: string;
  seriesType: string;
  parentSeriesId: number;
  parentSeriesName: string;
  canUpdate: number;
  canDelete: number;
  year: string;
}

interface LiveScoringInitials {
  meta: Meta;
  clubsList: Club[];
  selectedClub?: Club;
  seriesList?: {
    canCreate: number;
    seriesList: SeriesList[];
  };
  schedules?: Schedule;
  selectedFixtureDetails: MyMatch;
  isClubAlreadyFetched: boolean;
}

const initialState: LiveScoringInitials = {
  meta: {
    isLoading: false,
    error: "",
    clubsLoading: false,
  },
  clubsList: [],
  selectedFixtureDetails: {},
  isClubAlreadyFetched: false,
};

const liveScoringSlice = createGlSlice({
  name: LIVE_SCORING_SLICE,
  initialState,
  reducers: {
    storeClubDetails: (state, action) => {
      state.selectedClub = action.payload;
    },
    setSelectedFixtureDetails: (state, action: PayloadAction<MyMatch>) => {
      set(state, "selectedFixtureDetails", action.payload);
    },
    setIsClubAlreadyFetched: (state, action) => {
      set(state, "isClubAlreadyFetched", action.payload);
    },
  },

  extraReducers(builder) {
    builder
      .addCase(fetchClubsListThunk.pending, (state, action) => {
        set(state, "meta", { clubsLoading: true });
      })
      .addCase(
        fetchClubsListThunk.fulfilled,
        (state, action: PayloadAction<{ data: Club[] }>) => {
          set(state, "clubsList", action.payload?.data);
          set(state, "meta", { clubsLoading: false, status: "success" });
        }
      )
      .addCase(fetchClubsListThunk.rejected, (state, action) => {
        set(state, "meta", { clubsLoading: false });
      })

      .addCase(fetchSchedulesThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        fetchSchedulesThunk.fulfilled,
        (state, action: PayloadAction<{ data: Schedule }>) => {
          set(state, "schedules", action.payload?.data);
          set(state, "meta", { isLoading: false, status: "success" });
        }
      )
      .addCase(fetchSchedulesThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(fetchSeriesList.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        fetchSeriesList.fulfilled,
        (state, action: PayloadAction<{ data: Schedule }>) => {
          set(state, "seriesList", action.payload?.data);
          set(state, "meta", { isLoading: false, status: "success" });
        }
      )
      .addCase(fetchSeriesList.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {
  storeClubDetails,
  setSelectedFixtureDetails,
  setIsClubAlreadyFetched,
} = liveScoringSlice.actions;

export default liveScoringSlice.reducer;
