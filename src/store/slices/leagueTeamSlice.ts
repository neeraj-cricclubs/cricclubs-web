import { createSlice } from "@reduxjs/toolkit";
import { set } from "lodash";
import {
  getTeamPlayersThunk,
  getTeamThunk,
} from "../../api/thunks/leagueTeamsThunk";
import {
  TeamDetails,
  TeamPlayerData,
} from "../../interfaces/LeagueTeamsInterface";

interface InitialValues {
  selectedTeam?: number;
  meta: { isLoading: boolean };
  [key: number]: {
    data: {
      selectedSeries?: number;
      selectedClubId?: number;
      teamDetails?: TeamDetails;
      teamPlayersList?: TeamPlayerData;
      selectedTeamDetails?: TeamDetails;
    };
  };
  showShareActionSheetForTeam?: boolean;
}

const getSelectedTeam = (state: InitialValues) => state?.selectedTeam ?? 0;

const initialValues: InitialValues = {
  meta: { isLoading: false },
  selectedTeam: undefined,
  showShareActionSheetForTeam: false,

  // selectedSeries: undefined,
  // teamDetails: undefined,
  // teamPlayersList: undefined,
  // selectedClubId: undefined,
  // selectedTeamDetails: undefined,
};

export const leaguesSlice = createSlice({
  name: "leagueTeamSlice",
  initialState: initialValues,

  reducers: {
    clearLeaguesData: (state, action) => {
      state = {};
    },
    setSelectedTeam: (state, action) => {
      state.selectedTeam = action.payload;
    },
    setShowShareActionSheetForTeam: (state, action) => {
      state.showShareActionSheetForTeam = action.payload;
    },
    setSelectedTeamDetails: (state, action) => {
      const teamId = getSelectedTeam(state);

      if (!state[teamId]) {
        state[teamId] = { data: {} };
      }
      state[teamId].data.selectedTeamDetails = action.payload;
    },
    setSelectedSeries: (state, action) => {
      const teamId = getSelectedTeam(state);

      if (!state[teamId]) {
        state[teamId] = { data: {} };
      }
      state[teamId].data.selectedSeries = action.payload;
    },
    setSelectedClubId: (state, action) => {
      const teamId = getSelectedTeam(state);

      if (!state[teamId]) {
        state[teamId] = { data: {} };
      }
      state[teamId].data.selectedClubId = action.payload;
    },
  },
  extraReducers(builder) {
    builder

      .addCase(getTeamThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getTeamThunk.fulfilled, (state, action) => {
        const teamId = getSelectedTeam(state);

        if (!state[teamId]) {
          state[teamId] = { data: {} };
        }

        state[teamId].data.teamDetails = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getTeamThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getTeamPlayersThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getTeamPlayersThunk.fulfilled, (state, action) => {
        const teamId = getSelectedTeam(state);

        if (!state[teamId]) {
          state[teamId] = { data: {} };
        }
        state[teamId].data.teamPlayersList = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getTeamPlayersThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {
  setSelectedTeam,
  clearLeaguesData,
  setSelectedSeries,
  setSelectedClubId,
  setSelectedTeamDetails,
  setShowShareActionSheetForTeam,
} = leaguesSlice.actions;

export default leaguesSlice.reducer;
