import { createAsyncThunk } from "@reduxjs/toolkit";
import { MyMatch } from "../../store/slices/liveScoringSlice";
import { VERSION_NO } from "../../utils/constants";
import { getApi } from "../ApiClient";

export const createLiveMatchThunk = createAsyncThunk<
  any,
  { match: MyMatch; deviceId?: string }
>("live streaming", async ({ match, deviceId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let paramString = "&fixtureId=" + match.fixtureId + "&clubId=" + match.clubId;
  if (match.channel) {
    paramString = paramString + "&channel=" + match.channel;
  }
  if (deviceId) {
    paramString = paramString + "&deviceId=" + deviceId;
    paramString = paramString + "&clearBackGround=" + 1;
  }

  const response = await getApi(
    `/scoring/livestream/create-youtube-stream/?v=${VERSION_NO}&X-Auth-Token=${authToken}${paramString}`
  );

  return response?.data;
});

export const continueLiveMatchThunk = createAsyncThunk<
  any,
  { match: MyMatch; deviceId?: string }
>("continue streaming", async ({ match, deviceId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let paramString = "&fixtureId=" + match.fixtureId + "&clubId=" + match.clubId;
  if (match.channel) {
    paramString = paramString + "&channel=" + match.channel;
  }
  if (match.streamKey) {
    paramString = paramString + "&streamKey=" + match.streamKey;
  }
  if (deviceId) {
    paramString = paramString + "&deviceId=" + deviceId;
  }

  const response = await getApi(
    `/scoring/livestream/continue-youtube-stream/?v=${VERSION_NO}&X-Auth-Token=${authToken}${paramString}`
  );

  return response?.data;
});

export const deleteLiveMatchThunk = createAsyncThunk<any, { match: MyMatch }>(
  "continue streaming",
  async ({ match }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let paramString = "&clubId=" + match?.clubId;
    if (match?.fixtureId) paramString += "&fixtureId=" + match?.fixtureId;
    if (match?.matchId) paramString += "&matchId=" + match?.matchId;

    const response = await getApi(
      `/match/deleteLiveMatchLink/?v=${VERSION_NO}&X-Auth-Token=${authToken}${paramString}`
    );

    return response?.data;
  }
);
