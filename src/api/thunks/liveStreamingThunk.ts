import { createAsyncThunk } from "@reduxjs/toolkit";
import { getApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const liveStreamingPriceInfoThunk = createAsyncThunk(
  "live streaming price info",
  async (data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/payment/getStreamingPriceInfo/?v=${VERSION_NO}&X-Auth-Token=${authToken}`
    );

    return response?.data;
  }
);
