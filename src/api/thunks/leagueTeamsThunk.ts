import { createAsyncThunk } from "@reduxjs/toolkit";
import { UploadType } from "../../components/DetailsHeader/DetailsHeader.interfaces";
import { NewPlayerDetails } from "../../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/CreateTeamPlayers/CreateTeamPlayers.interfaces";
import { getApi, postApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const getTeamThunk = createAsyncThunk<
  any,
  { clubId: number; seriesId: number | string; teamId: number }
>("getTeamThunk", async ({ clubId, seriesId, teamId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/team/getTeam?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&seriesId=${seriesId}&teamId=${teamId}`
  );
  return response?.data;
});

export const getTeamPlayersThunk = createAsyncThunk<
  any,
  { clubId: number; teamId: number }
>("getTeamPlayersThunk", async ({ clubId, teamId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/team/getTeamPlayers?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&teamId=${teamId}`
  );
  return response?.data;
});

export const saveTeamsLogoThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    data: string;
    type: UploadType;
    seriesId: number;
    teamId: number;
  }
>(
  "saveTeamsLogoThunk",
  async ({ clubId, data, type, seriesId, teamId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const uploadType =
      type === "logo" ? "saveTeamLogo" : "saveTeamBackGroundImage";

    const response = await postApi(
      `/media/${uploadType}?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&seriesId=${seriesId}&teamId=${teamId}`,
      { data }
    );

    return response?.data;
  }
);

export const getClubPlayersThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    searchStr: string;
    teamId: string;
  }
>("getClubPlayersThunk", async ({ clubId, searchStr, teamId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/scoring/livescore/getClubPlayers?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`;

  if (teamId) url += `&teamId=${teamId}`;
  if (searchStr?.length >= 0) url += `&searchStr=${searchStr}`;

  const response = await getApi(url);

  return response?.data;
});

export const addPlayerToTeamThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    data: {
      teamId: number;
      clubId: number;
      leagueId: number;
      playerIds: number[];
      newPlayers: NewPlayerDetails[];
    };
  }
>("addPlayerToTeamThunk", async ({ clubId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/admin/addPlayerToTeam?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`;

  const response = await postApi(url, data);

  return response?.data;
});

export const deletePlayerFromTeamThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    teamId: number;
    data: number[];
  }
>("deletePlayerFromTeamThunk", async ({ clubId, teamId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/admin/deletePlayerFromTeam?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&teamId=${teamId}`;

  const response = await postApi(url, data);

  return response?.data;
});
