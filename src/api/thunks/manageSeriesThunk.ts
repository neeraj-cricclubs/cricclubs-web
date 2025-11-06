import { createAsyncThunk } from "@reduxjs/toolkit";
import { SeriesPayload } from "../../screens/ManageSeriesScreen/ManageSeriesScreen.interface";
import { deleteApi, getApi, postApi, putApi } from "../ApiClient";

export const getLeagueTagsThunk = createAsyncThunk<any, { leagueId?: string }>(
  "getLeagueTagsThunk",
  async ({ leagueId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/league/${leagueId}/tags?token=${authToken}`
    );

    return response?.data;
  }
);

export const createStandardSeriesThunk = createAsyncThunk<
  any,
  { payload?: SeriesPayload; leagueId: string }
>("createStandardSeriesThunk", async ({ payload, leagueId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(`/league/${leagueId}/series/standard`, {
    token: authToken,
    ...payload,
  });

  return response?.data;
});

export const updateStandardSeriesThunk = createAsyncThunk<
  any,
  { payload?: SeriesPayload; seriesId: string }
>("updateStandardSeriesThunk", async ({ payload, seriesId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await putApi(`/league/series/${seriesId}/standard`, {
    token: authToken,
    ...payload,
  });

  return response?.data;
});

export const deleteStandardSeriesThunk = createAsyncThunk<
  any,
  { seriesId: string; leagueId: string }
>("deleteStandardSeriesThunk", async ({ seriesId, leagueId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await deleteApi(
    `/series/${seriesId}?token=${authToken}&leagueId=${leagueId}`
  );
  return response?.data;
});

export const getSeriesDetailsThunk = createAsyncThunk<
  any,
  { seriesId?: string; leagueId: string }
>("getSeriesDetailsThunk", async ({ seriesId, leagueId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/league/${leagueId}/series/${seriesId}/details?token=${authToken}`
  );

  return response?.data?.data;
});

export const deletePoweplayThunk = createAsyncThunk<
  any,
  { seriesId?: string; powerplayId: string; leagueId?: string }
>(
  "deletePoweplayThunk",
  async ({ seriesId, powerplayId, leagueId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await deleteApi(
      `/series/${seriesId}/powerplay/${powerplayId}?leagueId=${leagueId}&token=${authToken}`
    );

    return response?.data;
  }
);

export const createProSeriesDivisionsThunk = createAsyncThunk<
  any,
  { data: any; seriesId: string; leagueId: string }
>(
  "createProSeriesDivisionsThunk",
  async ({ data, seriesId, leagueId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await postApi(`/series/${seriesId}/pro/divisions`, {
      token: authToken,
      sameSettings: "true",
      leagueId,
      divisionData: data,
    });

    return response?.data;
  }
);

export const getDivisionDetailsThunk = createAsyncThunk<
  any,
  { divisionId: string; seriesId: string; leagueId: string }
>(
  "getDivisionDetailsThunk",
  async ({ divisionId, seriesId, leagueId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/league/${leagueId}/series/${seriesId}/division/${divisionId}/details?token=${authToken}`
    );

    return response?.data?.data;
  }
);

export const createDivisionThunk = createAsyncThunk<
  any,
  { data: any; seriesId: string; leagueId: string }
>("createDivisionThunk", async ({ data, seriesId, leagueId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(`/series/${seriesId}/pro/division`, {
    token: authToken,
    leagueId,
    divisionData: data,
  });

  return response?.data;
});

export const updateDivisionThunk = createAsyncThunk<
  any,
  { data: any; seriesId: string; leagueId: string; divisionId: string }
>(
  "updateDivisionThunk",
  async ({ data, seriesId, leagueId, divisionId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await putApi(
      `/series/${seriesId}/pro/division/${divisionId}`,
      {
        token: authToken,
        leagueId,
        divisionData: data,
      }
    );

    return response?.data;
  }
);

export const deleteDivisionThunk = createAsyncThunk<
  any,
  { seriesId: string; leagueId: string; divisionId: string }
>(
  "deleteDivisionThunk",
  async ({ divisionId, seriesId, leagueId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await deleteApi(
      `/series/${seriesId}/division/${divisionId}?leagueId=${leagueId}&token=${authToken}`
    );

    return response?.data;
  }
);
