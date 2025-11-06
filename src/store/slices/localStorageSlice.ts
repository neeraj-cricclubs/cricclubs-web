import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { MatchData } from "../../screens/LocalStorageScreen/LocalStorageScreen.interface";

interface LocalStorage {
  showLocalStorageInfo: boolean;
  matchExists: boolean;
  matchData?: MatchData | {};
}

const initialState: LocalStorage = {
  showLocalStorageInfo: false,
  matchExists: false,
  matchData: {},
};

export const localStorageSlice = createSlice({
  name: "localStorage",
  initialState,

  reducers: {
    setShowLocalStorageInfo: (state, action: PayloadAction<boolean>) => {
      state.showLocalStorageInfo = action.payload;
    },
    setMatchExists: (state, action: PayloadAction<boolean>) => {
      state.matchExists = action.payload;
    },
    setMatchData: (state, action) => {
      state.matchData = action.payload;
    },
  },
});

export const { setMatchData, setMatchExists, setShowLocalStorageInfo } =
  localStorageSlice.actions;

export default localStorageSlice.reducer;
