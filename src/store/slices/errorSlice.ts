import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import { saveBallsThunk } from "../../api/thunks/continueScoringThunk";
import {
  ERROR,
  SCORER_CHANGED,
  SCORER_CHANGED_FOR_THIS_GAME,
} from "../../utils/strings";

interface InitialValues {
  error: string;
  errorTitle: string;
  isErrorModalOpen: boolean;
}

const initialValues: InitialValues = {
  error: "",
  errorTitle: ERROR,
  isErrorModalOpen: false,
};

export const errorSlice = createSlice({
  name: ERROR,
  initialState: initialValues,

  reducers: {
    setError: (state, action: PayloadAction<string>) => {
      set(state, "error", action.payload);
    },
    setErrorTitle: (state, action: PayloadAction<string>) => {
      set(state, "errorTitle", action.payload);
    },
    setIsErrorModalOpen: (state, action: PayloadAction<boolean>) => {
      set(state, "isErrorModalOpen", action.payload);
    },
  },
  extraReducers(builder) {
    builder.addCase(saveBallsThunk.fulfilled, (state, action) => {
      const response = action?.payload;
      if (response?.errorCode === "IPE500") {
        if (response?.rootCause == "Scorer Changed") {
          state.error = SCORER_CHANGED_FOR_THIS_GAME;
          state.errorTitle = SCORER_CHANGED;
          state.isErrorModalOpen = true;
        } else {
          state.error = "Invalid Input";
          state.isErrorModalOpen = true;
        }
      }
    });
  },
});

export const { setError, setErrorTitle, setIsErrorModalOpen } =
  errorSlice.actions;

export default errorSlice.reducer;
