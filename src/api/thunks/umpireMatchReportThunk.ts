import { createAsyncThunk } from "@reduxjs/toolkit";
import { VERSION_NO } from "../../utils/constants";
import { getApi, postApi } from "../ApiClient";

export const getUmpireReport = createAsyncThunk<
  any,
  { fixtureId: string; leagueId?: string; matchId: string; clubId: string }
>(
  "getUmpireReport",
  async ({ fixtureId = 0, leagueId, clubId, matchId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    // const umpireId = (thunkAPI.getState() as any).login.loginDetails?.userId;

    // const response = await getApi(
    //   `/series/fixture/${fixtureId}/umpire/report?token=${authToken}&leagueId=${leagueId}&umpireId=${encrypt(
    //     String(umpireId)
    //   )}`
    // );

    const response = await getApi(
      `/match/getUmpireMatchReport?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}&fixtureId=${fixtureId}`
    );

    return response?.data;
  }
);

export const submitUmpireMatchThunk = createAsyncThunk<
  any,
  {
    fixtureId: string;
    leagueId?: string;
    data: any;
    clubId: string;
    matchId: string;
  }
>(
  "submitUmpireMatchThunk",
  async ({ fixtureId = "", leagueId, data, clubId, matchId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    // const response = await postApi(`/series/fixture/${fixtureId}/umpire/report`, {
    //   token: authToken,
    //   leagueId,
    //   data,
    // });

    const response = await postApi(
      `/match/saveUmpireMatchReport?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}&fixtureId=${fixtureId}`,
      data
    );

    return response?.data;
  }
);
