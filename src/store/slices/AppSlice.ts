import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ReducerState } from "../store";

interface InitialValues {
  isScreenReady: boolean;
}

const initialValues: InitialValues = {
  isScreenReady: false,
};

export const appSlice = createSlice({
  name: "appSlice",
  initialState: initialValues,

  reducers: {
    setScreenReady: (state, action: PayloadAction<boolean>) => {
      state.isScreenReady = action.payload;
    },
  },
});

export const { setScreenReady } = appSlice.actions;

export const selectIsScreenReady = (state: ReducerState) => state.app.isScreenReady;

export default appSlice.reducer;
