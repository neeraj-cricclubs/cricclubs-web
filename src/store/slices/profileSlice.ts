import { createSlice } from "@reduxjs/toolkit";

interface profileState {
  meta: {
    isLoading: boolean;
  };
}

const initialState: profileState = {
  meta: {
    isLoading: false,
  },
};

const profileSlice = createSlice({
  name: "profile slice",
  initialState,

  reducers: {},

  extraReducers(builder) {
    builder;
  },
});

export const {} = profileSlice.actions;

export default profileSlice.reducer;
