import { createAsyncThunk } from "@reduxjs/toolkit";
import { VERSION_NO } from "../../utils/constants";
import { associationName, customClubId } from "../../utils/customAppUtils";
import {
  GET_AVAILABILITY_STATUS_THUNK,
  MY_SCHEDULES_THUNK,
  UPDATE_PLAYER_AVAILABLE_STATUS_THUNK,
} from "../../utils/strings";
import { getApi, postApi } from "../ApiClient";

export const mySchedulesThunk = createAsyncThunk<any, {}>(
  MY_SCHEDULES_THUNK,
  async ({}, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/player/mygame/my-schedules?v=${VERSION_NO}&X-Auth-Token=${authToken}`;

    if (customClubId > 0) url = url + "&clubId=" + customClubId;
    if (associationName) url = url + "&association=" + associationName;

    const response = await getApi(url);
    return response?.data;
  }
);

export const updatePlayerAvailableStatusThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    fixtureId: number;
    playerAvailabilityStatus: string;
    playerId: number;
  }
>(
  UPDATE_PLAYER_AVAILABLE_STATUS_THUNK,
  async (
    { clubId, fixtureId, playerAvailabilityStatus, playerId },
    thunkAPI
  ) => {
    const authToken = (thunkAPI.getState() as any).login.user;
    const response = await getApi(
      `/player/createUpdatePlayerAvailableStatus?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&fixtureId=${fixtureId}&playerAvailabilityStatus=${playerAvailabilityStatus}&playerId=${playerId}`
    );
    return response?.data;
  }
);

export const getAvailabilityStatusThunk = createAsyncThunk<
  any,
  { clubId: number; fixtureId: number }
>(GET_AVAILABILITY_STATUS_THUNK, async ({ clubId, fixtureId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;
  const response = await getApi(
    `/player/getAvailabilityStatus?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&fixtureId=${fixtureId}`
  );
  return response?.data;
});

export const finalizePlayingXIThunk = createAsyncThunk<
  any,
  { clubId: number; fixtureId: number; data: number[] }
>("finalizePlayingXIThunk", async ({ clubId, fixtureId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;
  const response = await postApi(
    `/player/finalizePlayingXI?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&fixtureId=${fixtureId}`,
    data
  );
  return response?.data;
});
