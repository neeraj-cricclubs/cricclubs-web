import { createAsyncThunk } from "@reduxjs/toolkit";
import { encrypt } from "../../utils/common";
import { VERSION_NO } from "../../utils/constants";
import { associationName, customClubId } from "../../utils/customAppUtils";
import { getApi, postApi, putApi } from "../ApiClient";

export const getMyTeamsThunk = createAsyncThunk(
  "getMyTeamsThunk",
  async (data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/player/mygame/my-teams?v=${VERSION_NO}&X-Auth-Token=${authToken}&limit=50&offSet=50`;

    if (customClubId > 0) url = url + "&clubId=" + customClubId;

    if (associationName) url = url + "&association=" + associationName;

    const response = await getApi(url);

    return response?.data;
  }
);

export const getTeamsListThunk = createAsyncThunk<
  any,
  { seriesId: number; leagueId: number; year?: number }
>("getTeamsListThunk", async ({ year = "", seriesId, leagueId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const encryptedLeagueId = encrypt(String(leagueId ?? ""));
  const encryptedSeriesId = encrypt(String(seriesId ?? ""));

  const response = await getApi(
    `/series/${encryptedSeriesId}/teams?token=${authToken}&year=${year}&leagueId=${encryptedLeagueId}`
  );

  return response?.data;
});

export const getSeriesInTeamsThunk = createAsyncThunk<
  any,
  { leagueId: number; seriesId: number; year?: number }
>(
  "getSeriesInTeamsThunk",
  async ({ leagueId, seriesId, year = "" }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const encryptedLeagueId = encrypt(String(leagueId ?? ""));
    const encryptedSeriesId = encrypt(String(seriesId ?? ""));

    const response = await getApi(
      `/league/${encryptedLeagueId}/series?token=${authToken}&year=${year}&seriesId=${encryptedSeriesId}`
    );

    return response?.data;
  }
);

export const createTeamThunk = createAsyncThunk<
  any,
  { seriesId: number; divisionId?: number; data: any }
>("createTeamThunk", async ({ divisionId, seriesId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = divisionId
    ? `/series/division/${divisionId}/team`
    : `/series/${seriesId}/team`;

  const response = await postApi(url, { ...data, token: authToken });

  return response?.data;
});

export const editTeamThunk = createAsyncThunk<
  any,
  { seriesId: number; divisionId?: number; data: any; teamId: string }
>("editTeamThunk", async ({ divisionId, teamId, seriesId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = divisionId
    ? `/series/division/${divisionId}/team/${teamId}`
    : `/series/${seriesId}/team/${teamId}`;

  const response = await putApi(url, { ...data, token: authToken });

  return response?.data;
});
