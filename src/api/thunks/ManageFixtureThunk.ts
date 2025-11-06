import { createAsyncThunk } from "@reduxjs/toolkit";
import { getApi, postApi, putApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const getGroundsThunk = createAsyncThunk<any, { clubId: string }>(
  "getGroundsThunk",
  async ({ clubId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/ground/getGrounds?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`
    );

    return response?.data;
  }
);

export const getScorersThunk = createAsyncThunk<any, { clubId: string }>(
  "getScorersThunk",
  async ({ clubId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/umpire/scorers?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`
    );

    return response?.data;
  }
);

export const createMatchThunk = createAsyncThunk<
  any,
  { seriesId: string; leagueId: string; data: any }
>("createMatchThunk", async ({ seriesId, leagueId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(`/series/${seriesId}/fixture`, {
    token: authToken,
    leagueId,
    forceProceed: 0,
    ...data,
  });

  return response?.data;
});

export const updateMatchThunk = createAsyncThunk<
  any,
  { seriesId: string; leagueId: string; data: any; fixtureId: string }
>(
  "updateMatchThunk",
  async ({ seriesId, leagueId, data, fixtureId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await putApi(`/series/${seriesId}/fixture/${fixtureId}`, {
      token: authToken,
      leagueId,
      forceProceed: 0,
      ...data,
    });

    return response?.data;
  }
);

export const getMatchThunk = createAsyncThunk<
  any,
  { seriesId: string; fixId: string; leagueId: string }
>("getMatchThunk", async ({ seriesId, fixId, leagueId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/series/${seriesId}/fixture/${fixId}?token=${authToken}&leagueId=${leagueId}`
  );

  return response?.data;
});
