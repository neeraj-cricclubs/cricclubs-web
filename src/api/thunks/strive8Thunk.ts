import { createAsyncThunk } from "@reduxjs/toolkit";
import { postApi } from "../ApiClient";

export const strive8Thunk = createAsyncThunk<any, { data: any }>(
  "strive8Thunk",
  async ({ data }, thunkAPI) => {
    let url = `/contact/strive8`;

    const response = await postApi(url, data);

    return response?.data;
  }
);
