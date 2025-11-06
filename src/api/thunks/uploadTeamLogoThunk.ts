import {createAsyncThunk} from '@reduxjs/toolkit';
import {postApi} from '../ApiClient';

export const uploadTeamLogoThunk = createAsyncThunk<
  any,
  {leagueId?: string; data: any}
>('uploadTeamLogoThunk', async ({leagueId, data}, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `/media/league/${leagueId}?token=${authToken}&entity=TEAM&entityId=${leagueId}`,
    data,
  );

  return response?.data;
});
