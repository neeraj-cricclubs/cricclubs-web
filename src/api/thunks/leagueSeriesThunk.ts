import { createAsyncThunk } from "@reduxjs/toolkit";
import { UploadType } from "../../components/DetailsHeader/DetailsHeader.interfaces";
import { getApi, postApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const getSeriesDetailsThunk = createAsyncThunk<
  any,
  { clubId: number; seriesId: number }
>("getSeriesDetailsThunk", async ({ clubId, seriesId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/series/getSeriesDetails?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&seriesId=${seriesId}`
  );
  return response?.data;
});

export const saveSeriesLogoThunk = createAsyncThunk<
  any,
  { clubId: number; data: string; type: UploadType; seriesId: number }
>("saveSeriesLogoThunk", async ({ clubId, data, type, seriesId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const uploadType =
    type === "logo" ? "saveSeriesLogo" : "saveSeriesBackGroundImage";

  const response = await postApi(
    `/media/${uploadType}?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&seriesId=${seriesId}`,
    { data }
  );

  return response?.data;
});
