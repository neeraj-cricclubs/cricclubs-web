import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  CREATE_MATCH_THUNK,
  MATCH_CREATION_DETAILS_THUNK,
} from "../../utils/strings";
import { getApi, postApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const fetchMatchCreationDetailsThunk = createAsyncThunk<
  any,
  { clubId: number; fixtureId: number }
>(MATCH_CREATION_DETAILS_THUNK, async ({ clubId, fixtureId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoring/livescore/get/details/forLiveMatchCreation?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&fixtureId=${fixtureId}`
  );

  return response?.data;
});

export const createMatchThunk = createAsyncThunk<
  any,
  { clubId: number; fixtureId: number; data: any }
>(CREATE_MATCH_THUNK, async ({ clubId, fixtureId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `/scoring/livescore/createLiveMatch?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&fixtureId=${fixtureId}`,
    data
  );

  return response?.data;
});

export const getUmpiresForSeriesThunk = createAsyncThunk<
  any,
  { searchType: string; clubId: number; seriesId: number; searchString: string }
>(
  "getUmpiresForSeriesThunk",
  async ({ searchType, clubId, seriesId, searchString }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/umpire/getUmpiresForSeries?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&searchType=${searchType}&seriesId=${seriesId}&searchString=${searchString}`
    );

    return response?.data;
  }
);

export const getTeamPlayersThunk = createAsyncThunk<
  any,
  { clubId: number; teamId: number }
>("getTeamPlayersThunk", async ({ clubId, teamId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/team/getTeamPlayers?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&&teamId=${teamId}`
  );

  return response?.data;
});
