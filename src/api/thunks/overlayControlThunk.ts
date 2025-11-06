import { createAsyncThunk } from "@reduxjs/toolkit";
import { UPDATE_OVERLAY_CONTROLS } from "../../utils/strings";
import { getApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const updateOverlayControlsThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
    viewId: number;
  }
>(UPDATE_OVERLAY_CONTROLS, async ({ clubId, matchId, viewId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/match/matchOverlayConfig?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}&viewId=${viewId}`
  );

  return response?.data;
});
