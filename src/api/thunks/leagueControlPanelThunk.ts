import { createAsyncThunk } from "@reduxjs/toolkit";
import { getApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const getProfileClaimsThunk = createAsyncThunk<
  any,
  {
    clubId: number;
  }
>("getProfileClaimsThunk", async ({ clubId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/admin/getProfileClaims?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`;

  const response = await getApi(url);
  return response?.data;
});

export const getUnApprovedPlayersThunk = createAsyncThunk<
  any,
  {
    clubId: number;
  }
>("getUnApprovedPlayersThunk", async ({ clubId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/admin/getUnApprovedPlayers?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`;

  const response = await getApi(url);
  // const response = await getApi(
  //   `https://core-test-origin.cricclubs.com/core/admin/getUnApprovedPlayers?v=${VERSION_NO}&X-Auth-Token=2c309684-ef3e-45eb-b025-93993d46ea8a&clubId=19323`,
  // );
  return response?.data;
});

export const approveRejectProfileClaimThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    playerId: number;
    action: "approve" | "reject";
  }
>(
  "approveRejectProfileClaimThunk",
  async ({ clubId, action, playerId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/admin/approveRejectProfileClaim?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&playerId=${playerId}&action=${action}`;

    const response = await getApi(url);
    return response?.data;
  }
);

export const approvePlayerThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    playerId: number;
  }
>("approvePlayerThunk", async ({ clubId, playerId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/admin/approvePlayer?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&playerId=${playerId}
`;

  const response = await getApi(url);
  return response?.data;
});

export const removePlayerThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    playerId: number;
  }
>("removePlayerThunk", async ({ clubId, playerId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/admin/deletePlayer?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&playerId=${playerId}
`;

  const response = await getApi(url);
  return response?.data;
});
