import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";

import {
  createMatchThunk,
  fetchMatchCreationDetailsThunk,
} from "../../api/thunks/createMatchThunk";
import { AddNewPlayers } from "../../components/AddNewPlayersComponent";
import {
  IdValuePair,
  MatchDetails,
  Meta,
  StringOrNumber,
} from "../../interfaces/ScoringInterface";
import { CREATE_MATCH_THUNK } from "../../utils/strings";

export interface MatchInitialValues {
  meta: Meta;
  searchBy?: string | null;
  matchDetails?: MatchDetails;
  team1Captain: IdValuePair | null;
  team2Captain: IdValuePair | null;
  createMatch?: { [key: string]: any };
  team1PlayingEleven: StringOrNumber[];
  team2PlayingEleven: StringOrNumber[];
  team1NewPlayersList?: AddNewPlayers[];
  team2NewPlayersList?: AddNewPlayers[];
  noOfOvers: { id: string; value: number };
  umpire1: { id: number; value: string } | null;
  umpire2: { id: number; value: string } | null;
  umpire1TeamId: { id: number; value: string } | null;
  umpire2TeamId: { id: number; value: string } | null;
  team1WicketKeeperDetails: IdValuePair | null;
  team2WicketKeeperDetails: IdValuePair | null;
  playersBattingPositions?: { [key: string]: number } | undefined;
  isLoaded: boolean;
  showClubPlayers?: boolean;
  playersFromClub?: {
    1: { [key: string]: string };
    2: { [key: string]: string };
  };
}

const initialValues: MatchInitialValues = {
  meta: {
    isLoading: false,
    error: "",
  },
  umpire1: null,
  umpire2: null,
  searchBy: null,
  createMatch: {},
  team1Captain: null,
  team2Captain: null,
  umpire1TeamId: null,
  umpire2TeamId: null,
  team1PlayingEleven: [],
  team2PlayingEleven: [],
  team1NewPlayersList: [],
  team2NewPlayersList: [],
  team1WicketKeeperDetails: null,
  team2WicketKeeperDetails: null,
  noOfOvers: { id: "20", value: 20 },
  isLoaded: false,
  showClubPlayers: false,
  playersFromClub: undefined,
};

const createMatchSlice = createSlice({
  name: CREATE_MATCH_THUNK,
  initialState: initialValues,
  reducers: {
    setTeam1Captain: (state, action: PayloadAction<IdValuePair | null>) => {
      state.team1Captain = action.payload;
    },
    setTeam1WicketKeeper: (
      state,
      action: PayloadAction<IdValuePair | null>
    ) => {
      state.team1WicketKeeperDetails = action.payload;
    },
    setTeam2Captain: (state, action: PayloadAction<IdValuePair | null>) => {
      state.team2Captain = action.payload;
    },
    setTeam2WicketKeeper: (
      state,
      action: PayloadAction<IdValuePair | null>
    ) => {
      state.team2WicketKeeperDetails = action.payload;
    },
    setTeam1NewPlayersList: (state, action: PayloadAction<AddNewPlayers[]>) => {
      state.team1NewPlayersList = action.payload;
    },
    setTeam2NewPlayersList: (state, action: PayloadAction<AddNewPlayers[]>) => {
      state.team2NewPlayersList = action.payload;
    },
    resetTeam1NewPlayersList: (state) => {
      state.team1NewPlayersList = [];
    },
    resetTeam2NewPlayersList: (state) => {
      state.team2NewPlayersList = [];
    },
    setPlayersBattingPositions: (
      state,
      action: PayloadAction<{ [key: string]: number }>
    ) => {
      state.playersBattingPositions = action.payload;
    },
    setOvers: (state, action: PayloadAction<{ id: string; value: number }>) => {
      state.noOfOvers = action.payload;
    },
    clearNewPlayers: (state) => {
      state.team1NewPlayersList = [];
      state.team2NewPlayersList = [];
    },
    setTeam1PlayingEleven: (state, action: PayloadAction<StringOrNumber[]>) => {
      state.team1PlayingEleven = action.payload;
    },
    setTeam2PlayingEleven: (state, action: PayloadAction<StringOrNumber[]>) => {
      state.team2PlayingEleven = action.payload;
    },
    setUmpire1: (
      state,
      action: PayloadAction<{ id: number; value: string } | null>
    ) => {
      state.umpire1 = action.payload;
    },
    setUmpire2: (
      state,
      action: PayloadAction<{ id: number; value: string } | null>
    ) => {
      state.umpire2 = action.payload;
    },
    setUmpire1TeamId: (
      state,
      action: PayloadAction<{ id: number; value: string } | null>
    ) => {
      state.umpire1TeamId = action.payload;
    },
    setUmpire2TeamId: (
      state,
      action: PayloadAction<{ id: number; value: string } | null>
    ) => {
      state.umpire2TeamId = action.payload;
    },
    setSearchByInRedux: (state, action: PayloadAction<string | null>) => {
      state.searchBy = action.payload;
    },
    setIsLoaded: (state, action: PayloadAction<boolean>) => {
      state.isLoaded = action.payload;
    },
    clearMatchDetails: (state, action: PayloadAction<{}>) => {
      state.matchDetails = undefined;
    },
    setShowClubPlayers: (state, action: PayloadAction<boolean>) => {
      state.showClubPlayers = action.payload;
    },
    setPlayersFromClub: (
      state,
      action: PayloadAction<{
        1: { [key: string]: string };
        2: { [key: string]: string };
      }>
    ) => {
      state.playersFromClub = action.payload;
    },
  },

  extraReducers(builder) {
    builder
      .addCase(fetchMatchCreationDetailsThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        fetchMatchCreationDetailsThunk.fulfilled,
        (state, action: PayloadAction<{ data: MatchDetails }>) => {
          set(state, "matchDetails", action.payload?.data);
          set(state, "meta", { isLoading: false, status: "success" });
        }
      )
      .addCase(fetchMatchCreationDetailsThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(createMatchThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        createMatchThunk.fulfilled,
        (state, action: PayloadAction<{ [key: string]: any }>) => {
          set(state, "createMatch", action.payload);
          set(state, "meta", { isLoading: false, status: "success" });
        }
      )
      .addCase(createMatchThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {
  setOvers,
  setUmpire1,
  setUmpire2,
  setIsLoaded,
  clearNewPlayers,
  setTeam1Captain,
  setTeam2Captain,
  setUmpire1TeamId,
  setUmpire2TeamId,
  setSearchByInRedux,
  setTeam1WicketKeeper,
  setTeam2WicketKeeper,
  setTeam1PlayingEleven,
  setTeam2PlayingEleven,
  setTeam1NewPlayersList,
  setTeam2NewPlayersList,
  resetTeam1NewPlayersList,
  resetTeam2NewPlayersList,
  setPlayersBattingPositions,
  clearMatchDetails,
  setShowClubPlayers,
  setPlayersFromClub,
} = createMatchSlice.actions;

export default createMatchSlice.reducer;
