import { createAsyncThunk } from "@reduxjs/toolkit";
import { getApi, putApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const getMatchSummaryDetails = createAsyncThunk<
  any,
  { clubId?: string; matchId: string; fixtureId?: string }
>(
  "getMatchSummaryDetails",
  async ({ matchId, clubId, fixtureId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/match/allSports/matchSummaryDetails?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`;

    if (matchId && matchId !== "0") {
      url += `&matchId=${matchId}`;
    }
    if (fixtureId && fixtureId !== "0") {
      url += `&fixtureId=${fixtureId}`;
    }

    const response = await getApi(url);

    return response?.data;
  }
);

export const updateMatchSummaryThunk = createAsyncThunk<
  any,
  { fixtureId?: string; data: any; leagueId?: string }
>(
  "updateMatchSummaryThunk",
  async ({ fixtureId, data, leagueId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await putApi(`/series/${fixtureId}/scorecard/summary`, {
      token: authToken,
      leagueId,
      data,
    });

    return response?.data;
  }
);
