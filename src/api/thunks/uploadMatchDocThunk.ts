import { createAsyncThunk } from "@reduxjs/toolkit";
import { postApi } from "../ApiClient";

export const uploadMatchDocThunk = createAsyncThunk<
  any,
  { files?: any; leagueId: string; matchId: string }
>("uploadMatchDocThunk", async ({ files, leagueId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `/league/${leagueId}/match/document?token=${authToken}&matchId=${matchId}`,
    files
  );

  return response?.data;
});
