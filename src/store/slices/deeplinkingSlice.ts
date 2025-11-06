import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import { LEAGUES } from "../../utils/strings";

interface InitialValues {
  deeplinkPath?: string;
  selectedTab?: string;
}

const initialValues: InitialValues = {
  deeplinkPath: undefined,
  selectedTab: LEAGUES,
};

export const deeplinkingSlice = createSlice({
  name: "deeplinking",
  initialState: initialValues,

  reducers: {
    setDeeplinkPath: (state, action: PayloadAction<string | undefined>) => {
      set(state, "deeplinkPath", action.payload);
    },
    setSelectedTabInMyGamesScreen: (
      state,
      action: PayloadAction<string | undefined>
    ) => {
      set(state, "selectedTab", action.payload);
    },
  },
});

export const { setDeeplinkPath, setSelectedTabInMyGamesScreen } =
  deeplinkingSlice.actions;

export default deeplinkingSlice.reducer;
