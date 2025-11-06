import { createAsyncThunk } from "@reduxjs/toolkit";
import { UploadType } from "../../components/DetailsHeader/DetailsHeader.interfaces";
import { StringOrNumber } from "../../interfaces/ScoringInterface";
import { SOCIAL_BASE_URL, VERSION_NO } from "../../utils/constants";
import { associationName, customClubId } from "../../utils/customAppUtils";
import { getApi, postApi } from "../ApiClient";

export const getUserDetailsThunk = createAsyncThunk<
  any,
  { playerId?: number; userId?: number }
>("getUserDetailsThunk", async ({ playerId, userId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/user/getUserDetails?v=${VERSION_NO}&X-Auth-Token=${authToken}`;

  if (playerId) url += `&playerId=${playerId}`;
  else if (userId) url += `&userId=${userId}`;

  const response = await getApi(url);
  return response?.data;
});

export const getUserProfileDetailsThunk = createAsyncThunk(
  "getUserProfileDetailsThunk",
  async (data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/user/getUserDetails?v=${VERSION_NO}&X-Auth-Token=${authToken}`;

    const response = await getApi(url);
    return response?.data;
  }
);

export const getUserSocialDataThunk = createAsyncThunk<
  any,
  { playerId: number }
>("getUserSocialDataThunk", async ({ playerId }, thunkAPI) => {
  const loggedInUserId = (thunkAPI.getState() as any).login.loginDetails
    ?.userId;

  let url = `${SOCIAL_BASE_URL}/social/getUserSocialData?v=${VERSION_NO}&otherUserId=${playerId}`;

  if (loggedInUserId) url += `&loggedInUserId=${loggedInUserId}`;

  const response = await getApi(url);
  return response?.data;
});

export const getStatsThunk = createAsyncThunk<any, { playerId: number }>(
  "getStatsThunk",
  async ({ playerId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/player/getStats?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}`
    );
    return response?.data;
  }
);

export const getMyClubsThunk = createAsyncThunk<any, { playerId: number }>(
  "getMyClubsThunk",
  async ({ playerId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/player/mygame/my-clubs?v=${VERSION_NO}&X-Auth-Token=${authToken}&userId=${playerId}`;

    if (customClubId > 0) url = url + "&clubId=" + customClubId;

    if (associationName) url = url + "&association=" + associationName;

    const response = await getApi(url);

    return response?.data;
  }
);

export const claimYourProfileThunk = createAsyncThunk<
  any,
  { playerId: number }
>("claimYourProfile", async ({ playerId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/user/claimYourProfile?v=${VERSION_NO}&X-Auth-Token=${authToken}&userId=${playerId}`
  );
  return response?.data;
});

export const getConnectionsListThunk = createAsyncThunk<
  any,
  { playerId?: number; userId?: number }
>("getConnectionsListThunk", async ({ playerId, userId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let baseUrl = `${SOCIAL_BASE_URL}/user/getConnectionsList?v=${VERSION_NO}&X-Auth-Token=${authToken}`;
  if (playerId) baseUrl += `&playerId=${playerId}`;
  else if (userId) baseUrl += `&userId=${userId}`;

  const response = await getApi(baseUrl);
  return response?.data;
});

export const getFollowersListThunk = createAsyncThunk<
  any,
  { playerId: number }
>("getFollowersListThunk", async ({ playerId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${SOCIAL_BASE_URL}/user/getFollowersList?v=${VERSION_NO}&userId=${playerId}&X-Auth-Token=${authToken}&limit=100`
  );
  return response?.data;
});

export const followUnFollowThunk = createAsyncThunk<
  any,
  { userId: number; follow: string }
>("followUnFollowThunk", async ({ userId, follow }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${SOCIAL_BASE_URL}/user/followUnFollow?v=${VERSION_NO}&X-Auth-Token=${authToken}&followUserId=${userId}&action=${follow}`
  );
  return response?.data;
});

export const connectDisConnectUserThunk = createAsyncThunk<
  any,
  { userId: number; status: string }
>("connectDisConnectUserThunk", async ({ userId, status }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${SOCIAL_BASE_URL}/user/connetDisconnectUser?v=${VERSION_NO}&X-Auth-Token=${authToken}&connectUserId=${userId}&action=${status}`
  );
  return response?.data;
});

export const sendConnectionRequestThunk = createAsyncThunk<
  any,
  { userId: number; status: string }
>("sendConnectionRequestThunk", async ({ userId, status }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${SOCIAL_BASE_URL}/user/sendConnectionRequest?v=${VERSION_NO}&X-Auth-Token=${authToken}&userIdToConnect=${userId}&action=${status}`
  );
  return response?.data;
});

export const getPlayerMatchesThunk = createAsyncThunk<
  any,
  { playerId: number; offset: StringOrNumber }
>("getPlayerMatchesThunk", async ({ playerId, offset }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = offset
    ? `/player/mygame/my-matches-all?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&limit=50&offSet=${offset}`
    : `/player/mygame/my-matches-all?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&limit=50`;

  // if (customClubId > 0) url = url + "&clubId=" + customClubId;

  // if (associationName) url = url + "&association=" + associationName;

  const response = await getApi(url);
  return response?.data;
});

export const saveUserLogoThunk = createAsyncThunk<
  any,
  {
    data: string;
    type: UploadType;
  }
>("saveTeamsLogoThunk", async ({ data, type }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const uploadType =
    type === "logo" ? "saveUserProfileImage" : "saveUserBackGroundImage";

  const response = await postApi(
    `/media/${uploadType}?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
    { data }
  );

  return response?.data;
});
