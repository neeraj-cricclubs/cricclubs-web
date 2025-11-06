import { createAsyncThunk } from "@reduxjs/toolkit";
import { VERSION_NO } from "../../utils/constants";
import { getApi } from "../ApiClient";

export const getChartDataSetsThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
  }
>("getChartDataSets", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoreCard/getChartDataSets?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return response?.data;
});
