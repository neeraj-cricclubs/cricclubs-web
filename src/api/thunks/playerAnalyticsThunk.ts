import { createAsyncThunk } from "@reduxjs/toolkit";
import { getUrlString } from "../../utils/common";
import { getApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const getAllMatchWiseStatsThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>("getAllMatchWiseStatsThunk", async ({ playerId, filter }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const url = `/player/getAllMatchWiseStats?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}`;

  const response = await getApi(getUrlString({ url, filter }));

  return response?.data;
});

export const getPlayerActiveYearsThunk = createAsyncThunk<
  any,
  { playerId: number }
>("getPlayerActiveYearsThunk", async ({ playerId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/player/getPlayerActiveYears?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}`
  );

  return response?.data;
});

export const getBattingOutTypesThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>("getBattingOutTypesThunk", async ({ playerId, filter }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const url = `/insights/player/batting?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&insight=outtypes`;

  const response = await getApi(getUrlString({ url, filter }));

  return response?.data;
});

export const getBowlingOutTypesThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>("getBowlingOutTypesThunk", async ({ playerId, filter }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const url = `/insights/player/bowling?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&insight=outtypes`;

  const response = await getApi(getUrlString({ url, filter }));

  return response?.data;
});

export const getBatsmanOutVSBallsThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>("getBatsmanOutVSBallsThunk", async ({ playerId, filter }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const url = `/insights/player/batting?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&insight=batsmanOutVSBalls`;

  const response = await getApi(getUrlString({ url, filter }));

  return response?.data;
});

export const getBatsmanOutBetweenRunsThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>("getBatsmanOutBetweenRunsThunk", async ({ playerId, filter }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const url = `/insights/player/batting?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&insight=batsmanOutBetweenRuns`;

  const response = await getApi(getUrlString({ url, filter }));

  return response?.data;
});

export const getBattingPositionThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>("getBattingPositionThunk", async ({ playerId, filter }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;
  const url = `/insights/player/batting?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&insight=battingPosition`;
  const response = await getApi(getUrlString({ url, filter }));

  return response?.data;
});

export const getBatsmanRunsBreakDownThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>("getBatsmanRunsBreakDownThunk", async ({ playerId, filter }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const url = `/insights/player/batting?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&insight=batsmanRunsBreakDown`;

  const response = await getApi(getUrlString({ url, filter }));

  return response?.data;
});

export const getBowlerRunsBreakDownThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>("getBowlerRunsBreakDownThunk", async ({ playerId, filter }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const url = `/insights/player/bowling?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&insight=bowlerRunsBreakDown`;

  const response = await getApi(getUrlString({ url, filter }));

  return response?.data;
});

export const getBowlerPerformVSDiffPhasesThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>(
  "getBowlerPerformVSDiffPhasesThunk",
  async ({ playerId, filter }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;
    const url = `/insights/player/bowling?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&insight=bowlerPerformVSDiffPhases`;

    const response = await getApi(getUrlString({ url, filter }));

    return response?.data;
  }
);

export const getPlayerWicketHaulsThunk = createAsyncThunk<
  any,
  { playerId: number; clubId: number; filter?: string }
>(
  "getPlayerWicketHaulsThunk",
  async ({ playerId, clubId, filter }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const url = `/player/playerWicketHauls?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&clubId=${clubId}`;
    const response = await getApi(getUrlString({ url, filter }));

    return response?.data;
  }
);

export const getBowlerBattingPositionVSWicketsThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>(
  "getBowlerBattingPositionVSWicketsThunk",
  async ({ playerId, filter }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const url = `/insights/player/bowling?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&insight=bowlerBattingPositionVSWickets`;

    const response = await getApi(getUrlString({ url, filter }));

    return response?.data;
  }
);

export const getbowlerExtrasAnalysisThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>("getbowlerExtrasAnalysisThunk", async ({ playerId, filter }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const url = `/insights/player/bowling?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&insight=bowlerExtrasAnalysis`;

  const response = await getApi(getUrlString({ url, filter }));

  return response?.data;
});

export const getBowlerBallByBallExtrasThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>("getBowlerBallByBallExtrasThunk", async ({ playerId, filter }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const url = `/insights/player/bowling?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&insight=bowlerBallByBallExtras`;

  const response = await getApi(getUrlString({ url, filter }));

  return response?.data;
});

export const getBowlerBallByBallWicketsBoundaryThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string }
>(
  "getBowlerBallByBallWicketsBoundaryThunk",
  async ({ playerId, filter }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const url = `/insights/player/bowling?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&insight=bowlerBallByBallWicketsBoundary`;

    const response = await getApi(getUrlString({ url, filter }));

    return response?.data;
  }
);

export const getPlayerBattingWagonWheelThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string; clubId: number }
>(
  "getPlayerBattingWagonWheelThunk",
  async ({ playerId, filter, clubId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const url = `/player/playerBattingWagonWheel?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&clubId=${clubId}`;

    const response = await getApi(getUrlString({ url, filter }));

    return response?.data;
  }
);

export const getPlayerBowlingWagonWheelThunk = createAsyncThunk<
  any,
  { playerId: number; filter?: string; clubId: number }
>(
  "getPlayerBowlingWagonWheelThunk",
  async ({ playerId, filter, clubId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const url = `/player/playerBowlingWagonWheel?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&clubId=${clubId}`;

    const response = await getApi(getUrlString({ url, filter }));

    return response?.data;
  }
);
