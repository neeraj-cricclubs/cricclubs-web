import { createAsyncThunk } from "@reduxjs/toolkit";
import { PARSCORE_THUNK } from "../../utils/strings";
import { getApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const parScoreThunk = createAsyncThunk<
  any,
  { clubId: number; matchId: number }
>(PARSCORE_THUNK, async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoring/livescore/getParScoreData?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return response?.data;
});
