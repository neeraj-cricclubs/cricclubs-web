import { createAsyncThunk } from "@reduxjs/toolkit";
import { UPDATE_REVISED_DL_DETAILS } from "../../utils/strings";
import { getApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";
import { createGlAsyncThunk } from "../../utils/perf-improvement/gl-redux/gl-redux";

export const updateRevisedDlDetailsThunk = createGlAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
    revisedTarget: number;
    revisedOvers: number;
  }
>(
  UPDATE_REVISED_DL_DETAILS,
  async ({ clubId, matchId, revisedTarget, revisedOvers }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/scoring/livescore/updateRevisedDlDetails?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}&revisedTarget=${revisedTarget}&revisedOvers=${revisedOvers}`
    );

    return response?.data;
  }
);
