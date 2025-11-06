import { createAsyncThunk } from "@reduxjs/toolkit";
import { getApi, postApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const getCaptainReport = createAsyncThunk<
  any,
  { fixtureId: string; leagueId?: string; clubId: string; matchId: string }
>(
  "getCaptainReport",
  async ({ fixtureId, leagueId, clubId, matchId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const captainId = (thunkAPI.getState() as any).login.loginDetails?.playerId;

    // const response = await getApi(
    //   `/series/fixture/${fixtureId}/captain/report?token=${authToken}&leagueId=${leagueId}&captainId=${encrypt(
    //     String(captainId)
    //   )}`
    // );

    // old API

    const response = await getApi(
      `/match/getCaptainMatchReport?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}&fixtureId=${fixtureId}`
    );

    return response?.data;
  }
);

export const submitCaptainMatchReportThunk = createAsyncThunk<
  any,
  {
    fixtureId?: string;
    leagueId?: string;
    data: any;
    clubId?: string;
    matchId: string;
  }
>(
  "submitCaptainMatchReportThunk",
  async ({ fixtureId, leagueId, clubId, matchId, data }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const captainId = (thunkAPI.getState() as any).login.loginDetails?.playerId;

    const { u1, u2, ...remaining } = data;

    // const response = await postApi(
    //   `/series/fixture/${fixtureId}/captain/${encrypt(
    //     String(captainId)
    //   )}/report`,
    //   {
    //     token: authToken,
    //     leagueId,
    //     data: { u1, u2 },
    //     ...remaining,
    //   }
    // );

    const response = await postApi(
      `/match/saveCaptainMatchReport?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`,
      data
    );

    return response?.data;
  }
);
