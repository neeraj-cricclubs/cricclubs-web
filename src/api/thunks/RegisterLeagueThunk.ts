import { createAsyncThunk } from "@reduxjs/toolkit";
import { postApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const createUpdateLeagueThunk = createAsyncThunk<any, { data: any }>(
  "getBallByBall",
  async ({ data }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await postApi(
      `/league/createUpdateLeague?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
      data
    );

    return response?.data;
  }
);
