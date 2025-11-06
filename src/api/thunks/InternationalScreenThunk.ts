import { createAsyncThunk } from "@reduxjs/toolkit";
import { getApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const getInternationalMatchesThunk = createAsyncThunk<any, {}>(
  "getInternationalMatchesThunk",
  async ({}, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/match/getInternationalMatches?v=${VERSION_NO}&X-Auth-Token=${authToken}`
    );

    return response?.data;
  }
);
