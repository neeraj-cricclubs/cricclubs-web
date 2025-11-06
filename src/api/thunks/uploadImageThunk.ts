import { createAsyncThunk } from "@reduxjs/toolkit";
import { postApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const uploadImageThunk = createAsyncThunk<any, { data?: string }>(
  "uploadImageThunk",
  async ({ data }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await postApi(
      `/media/uploadImage?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
      data
    );

    return response?.data;
  }
);

export const uploadDocumentsThunk = createAsyncThunk<any, { data?: string }>(
  "uploadDocumentsThunk",
  async ({ data }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await postApi(
      `/media/uploadDocument?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
      data
    );

    return response?.data;
  }
);
