import { createAsyncThunk } from "@reduxjs/toolkit";
import { getApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const getStatsThunk = createAsyncThunk<any, { playerId: number }>(
  "getStatsThunk",
  async ({ playerId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/player/getStats?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}`
    );

    return response?.data;
  }
);

export const getPlayerBattingStatsThunk = createAsyncThunk<
  any,
  { playerId: number }
>("getPlayerBattingStatsThunk", async ({ playerId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/player/getPlayerBattingStats?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}`
  );

  return response?.data;
});

export const getPlayerBowlingStatsThunk = createAsyncThunk<
  any,
  { playerId: number }
>("getPlayerBowlingStatsThunk", async ({ playerId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/player/getPlayerBowlingStats?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}`
  );

  return response?.data;
});
