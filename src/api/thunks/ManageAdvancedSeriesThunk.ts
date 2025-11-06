import {createAsyncThunk} from '@reduxjs/toolkit';
import {postApi, putApi} from '../ApiClient';

export const createProSeriesThunk = createAsyncThunk<any, {data: any}>(
  'createProSeriesThunk',
  async ({data}, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await postApi(`/series/pro`, {token: authToken, ...data});

    return response?.data;
  },
);

export const updateProSeriesThunk = createAsyncThunk<
  any,
  {data: any; seriesId: string}
>('updateProSeriesThunk', async ({data, seriesId}, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await putApi(`/series/${seriesId}/pro`, {
    token: authToken,
    ...data,
  });

  return response?.data;
});
