import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import { getMyMatchesThunk } from "../../api/thunks/myMatchesThunk";
import { MY_MATCHES_SLICE } from "../../utils/strings";

export interface MyMatchDetails {
  clubId: number;
  clubName: string;
  matchId: number;
  matchDate: string;
  matchDateFormated: string;
  day: string;
  isComplete: number;
  overs: number;
  winner: number;
  teamOne: number;
  teamOneName: string;
  teamOneCode: string | null;
  teamTwo: number;
  teamTwoName: string;
  teamTwoCode: string | null;
  t1_logo_file_path: string;
  t2_logo_file_path: string;
  isFollowon: number;
  seriesId: number;
  seriesType: string;
  seriesName: string;
  timeSinceLastUpdate: string;
  lastUpdatedDate: string;
  matchType: string;
  result: string;
  liveStreamLink: string | null;
  location: string | null;
  t1total: number;
  t2total: number;
  t1balls: number;
  t2balls: number;
  t1wickets: number;
  t2wickets: number;
  t1_1total: number;
  t2_1total: number;
  t1_1balls: number;
  t2_1balls: number;
  t1_1wickets: number;
  t2_1wickets: number;
  t1_2total: number;
  t2_2total: number;
  t1_2balls: number;
  t2_2balls: number;
  t1_2wickets: number;
  t2_2wickets: number;
  status: string;
  t2RevisedOvers: number;
  playerRole: string;
  isDls: boolean;
}

interface myMatchesDataInitialStateProps {
  meta: { isLoading: boolean };
  data?: MyMatchDetails[];
  selectedMatch?: MyMatchDetails;
  pagination?: { matchPage: number };
  scorecardSelectedTab?: number;
  isRefreshing: boolean;
}

const initialState: myMatchesDataInitialStateProps = {
  meta: {
    isLoading: false,
  },
  data: [],
  pagination: { matchPage: 0 },
  isRefreshing: false,
};

const myMachesSlice = createSlice({
  name: MY_MATCHES_SLICE,
  initialState,

  reducers: {
    setMyMatchesData: (state, action: PayloadAction<MyMatchDetails[]>) => {
      set(state, "data", action.payload);
    },
    setSelectedMatch: (state, action: PayloadAction<MyMatchDetails>) => {
      set(state, "selectedMatch", action.payload);
    },
    setScorecardSelectedTab: (state, action) => {
      set(state, "scorecardSelectedTab", action.payload);
    },
    setIsRefreshing: (state, action) => {
      set(state, "isRefreshing", action.payload);
    },
  },

  extraReducers(builder) {
    builder

      .addCase(getMyMatchesThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        getMyMatchesThunk.fulfilled,
        (
          state,
          action: PayloadAction<{ data: MyMatchDetails[]; page: number }>
        ) => {
          const payload = action.payload;
          if (payload?.page === 1) {
            set(state, "data", [...(payload?.data ?? [])]);
            set(state, "pagination", { matchPage: payload.page });
          } else {
            if ((state.pagination?.matchPage ?? 0) < payload?.page) {
              set(state, "data", [
                ...(state?.data ?? []),
                ...(payload?.data ?? []),
              ]);
              set(state, "pagination", { matchPage: payload.page });
            }
          }

          set(state, "meta", { isLoading: false });
        }
      )
      .addCase(getMyMatchesThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {
  setIsRefreshing,
  setMyMatchesData,
  setSelectedMatch,
  setScorecardSelectedTab,
} = myMachesSlice.actions;

export default myMachesSlice.reducer;
