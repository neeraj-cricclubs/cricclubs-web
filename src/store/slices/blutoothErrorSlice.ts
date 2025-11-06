import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";

interface InitialValues {
  error: string;
  show: boolean;
}

const initialValues: InitialValues = {
  error: "",
  show: false,
};

export const blutoothErrorSlice = createSlice({
  name: "blutoothErrorSlice",
  initialState: initialValues,

  reducers: {
    setBluetoothError: (
      state,
      action: PayloadAction<{ show: boolean; error: string }>
    ) => {
      set(state, "show", action.payload.show);
      set(state, "error", action.payload.error);
    },
  },
});

export const { setBluetoothError } = blutoothErrorSlice.actions;

export default blutoothErrorSlice.reducer;
