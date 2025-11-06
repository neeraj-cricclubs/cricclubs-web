import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";

interface InitialValues {
  redirectionUrl: string;
  isMultiSportSupportModalOpen: boolean;
}

const initialValues: InitialValues = {
  redirectionUrl: "",
  isMultiSportSupportModalOpen: false,
};

export const multiSportSupportSlice = createSlice({
  name: "multiSportSupport",
  initialState: initialValues,

  reducers: {
    setRedirectionUrl: (state, action: PayloadAction<string>) => {
      set(state, "redirectionUrl", action.payload);
    },
    setIsMultiSportSupportModalOpen: (
      state,
      action: PayloadAction<boolean>
    ) => {
      set(state, "isMultiSportSupportModalOpen", action.payload);
    },
  },
});

export const { setRedirectionUrl, setIsMultiSportSupportModalOpen } =
  multiSportSupportSlice.actions;

export default multiSportSupportSlice.reducer;
