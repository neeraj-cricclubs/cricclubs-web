import { createAsyncThunk } from "@reduxjs/toolkit";
import { PlayerType } from "../../interfaces/commonInterfaces";
import { getApi, postApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const getBallByBallThunk = createAsyncThunk<
  any,
  { clubId: number; matchId: number }
>("getBallByBall", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoreCard/getBallByBall?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return { data: response?.data?.data, id: matchId };
});

export const getMatchInfoThunk = createAsyncThunk<
  any,
  { clubId: number; matchId: number }
>("getMatchInfo", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/match/getMatchInfo?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return { data: response?.data?.data, id: matchId };
});

export const getMatchHeadersInfoThunk = createAsyncThunk<
  any,
  { clubId: number; matchId: number }
>("getMatchHeadersInfo", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/match/getMatchInfoHeaders?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return { data: response?.data?.data, id: matchId };
});

export const getMatchResultsAtGroundThunk = createAsyncThunk<
  any,
  { clubId: number; fixtureId: number }
>("getMatchResultsAtGround", async ({ clubId, fixtureId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoreCard/getMatchResultsAtGround?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&fixtureId=${fixtureId}`
  );

  return { data: response?.data?.data, id: fixtureId };
});

export const getRecentFormsThunk = createAsyncThunk<
  any,
  { clubId: number; fixtureId: number }
>("getRecentForms", async ({ clubId, fixtureId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoreCard/recentForms?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&fixtureId=${fixtureId}&limit=5`
  );

  return { data: response?.data, id: fixtureId };
});

export const getPreviousEncountersThunk = createAsyncThunk<
  any,
  { clubId: number; fixtureId: number }
>("getPreviousEncounters", async ({ clubId, fixtureId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoreCard/previousEncounters?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&fixtureId=${fixtureId}`
  );

  return { data: response?.data, id: fixtureId };
});

export const getPlayersToWatchOutThunk = createAsyncThunk<
  any,
  { clubId: number; fixtureId: number }
>("getPlayersToWatchOut", async ({ clubId, fixtureId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoreCard/getPlayersToWatch?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&fixtureId=${fixtureId}&limit=2`
  );

  return { data: response?.data, id: fixtureId };
});

export const getScoreCardThunk = createAsyncThunk<
  any,
  { clubId: number; matchId: number }
>("getScoreCard", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoreCard/getScoreCard?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return { data: response?.data, id: matchId };
});

export const getOutTypesBreakdownThunk = createAsyncThunk<
  any,
  { clubId: number; matchId: number }
>("getOutTypesBreakdown", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/insights/match/bowling?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}&insight=outTypesBreakdown`
  );

  return { data: response?.data, id: matchId };
});

export const getBoundryPercentagePerBallThunk = createAsyncThunk<
  any,
  { clubId: number; matchId: number }
>("getBoundryPercentagePerBall", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/insights/match/batting?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}&insight=boundryPercentagePerBall`
  );

  return { data: response?.data, id: matchId };
});

export const getGalleryImagesThunk = createAsyncThunk<
  any,
  { clubId: number; matchId: number }
>("getGalleryImages", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/media/getImages?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return { data: response?.data, id: matchId };
});

export const saveGalleryImageThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
    payload: { title: string; description: string; data: string };
  }
>("saveGalleryImage", async ({ clubId, matchId, payload }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `/media/saveGalleryImage?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`,
    payload
  );

  return response?.data;
});

export const deleteGalleryImageThunk = createAsyncThunk<
  any,
  {
    imageId: number;
  }
>("deleteGalleryImage", async ({ imageId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/media/deleteGalleryImage?v=${VERSION_NO}&X-Auth-Token=${authToken}&imageId=${imageId}`
  );

  return response?.data;
});

export const getPlayerStats = async ({
  authToken,
  clubId,
  matchId,
  playerId,
  insight,
  playerType,
}: {
  authToken: string;
  clubId: number;
  matchId: number;
  playerId: number;
  insight: string;
  playerType?: PlayerType;
}) => {
  const statsType = playerType === "batter" ? "batting" : "bowling";
  const response = await getApi(
    `/insights/match/${statsType}?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}&playerId=${playerId}&insight=${insight}`
  );

  return { data: response?.data, id: matchId };
};

export const getBallByBallProgressionThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
    playerId: number;
    insight: string;
    playerType?: PlayerType;
  }
>(
  "ballByBallProgressionOfBatter",
  async ({ clubId, insight, matchId, playerId, playerType }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    return await getPlayerStats({
      clubId,
      authToken,
      insight,
      matchId,
      playerId,
      playerType,
    });
  }
);

export const getRunsBreakdownThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
    playerId: number;
    insight: string;
  }
>(
  "getRunsBreakdown",
  async ({ clubId, insight, matchId, playerId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    return await getPlayerStats({
      clubId,
      authToken,
      insight,
      matchId,
      playerId,
      playerType: "batter",
    });
  }
);

export const getDotBallPercentageThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
    playerId: number;
    insight: string;
    playerType?: PlayerType;
  }
>(
  "getDotBallPercentage",
  async ({ clubId, insight, matchId, playerId, playerType }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    return await getPlayerStats({
      clubId,
      authToken,
      insight,
      matchId,
      playerId,
      playerType,
    });
  }
);

export const getBoundaryBallPercentageThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
    playerId: number;
    insight: string;
    playerType?: PlayerType;
  }
>(
  "getBoundaryBallPercentage",
  async ({ clubId, insight, matchId, playerId, playerType }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    return await getPlayerStats({
      clubId,
      authToken,
      insight,
      matchId,
      playerId,
      playerType,
    });
  }
);

export const getScoreCardSummaryThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
  }
>("getScoreCardSummary", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoreCard/getScoreCardSummary?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return { data: response?.data?.data, id: matchId };
});

export const deleteScoreCardThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
  }
>("deleteScoreCardThunk", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/admin/deleteScoreCard?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return response?.data;
});

export const dlParScoreBallByBallThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
  }
>("dlParScoreBallByBallThunk", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoring/livescore/dlParScoreBallByBall?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return { data: response?.data, id: matchId };
});
