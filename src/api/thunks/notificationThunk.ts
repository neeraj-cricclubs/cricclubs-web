import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  NotificationPreferences,
  PauseTime,
} from "../../interfaces/NotificationInterface";
import { VERSION_NO } from "../../utils/constants";
import { getApi, postApi } from "../ApiClient";

export const getNotificationsCountThunk = createAsyncThunk(
  "getNotificationsCount",
  async (data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `https://chat-api.cricclubs.com/chat-v1/notification/getNotificationsCount?v=${VERSION_NO}&X-Auth-Token=${authToken}`
    );

    return response?.data;
  }
);

export const getNotificationListThunk = createAsyncThunk(
  "getNotificationList",
  async (data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `https://chat-api.cricclubs.com/chat-v1/notification/v1/getNotificationList?v=${VERSION_NO}&X-Auth-Token=${authToken}`
    );

    return response?.data;
  }
);

export const updateNotificationThunk = createAsyncThunk<
  any,
  {
    notificationId?: string;
    action?: "read" | "clear";
    category?: "matchList" | "socialList";
  }
>(
  "updateNotificationThunk",
  async ({ notificationId, action = "read", category }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `https://chat-api.cricclubs.com/chat-v1/notification/updateNotification?v=${VERSION_NO}&X-Auth-Token=${authToken}`;

    if (action) url += `&action=${action}`;
    if (notificationId) url += `&notificationId=${notificationId}`;
    if (category) url += `&category=${category}`;

    const response = await getApi(url);

    return response?.data;
  }
);

export const getNotificationPauseTimeThunk = createAsyncThunk(
  "getNotificationPauseTimeThunk",
  async (data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `https://social-api-prod-origin.cricclubs.com/CCAPI/user/getNotificationPauseTime?v=${VERSION_NO}&X-Auth-Token=${authToken}`
    );

    return response?.data;
  }
);

export const setNotificationPauseTimeThunk = createAsyncThunk<
  any,
  {
    pauseTime: PauseTime;
  }
>("setNotificationPauseTimeThunk", async ({ pauseTime }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `https://social-api-prod-origin.cricclubs.com/CCAPI/user/setNotificationPauseTime?v=${VERSION_NO}&X-Auth-Token=${authToken}&pauseTime=${pauseTime}`
  );

  return response?.data;
});

export const getNotificationPreferencesThunk = createAsyncThunk(
  "getNotificationPreferencesThunk",
  async (data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `https://social-api-prod-origin.cricclubs.com/CCAPI/user/getNotificationPreferences?v=${VERSION_NO}&X-Auth-Token=${authToken}`
    );

    return response?.data;
  }
);

export const setNotificationPreferencesThunk = createAsyncThunk<
  any,
  { data: NotificationPreferences[] }
>("setNotificationPreferencesThunk", async ({ data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `https://social-api-prod-origin.cricclubs.com/CCAPI/user/setNotificationPreferences?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
    data
  );

  return response?.data;
});

export const sendPushNotificationInfoThunk = createAsyncThunk<
  any,
  { data: any }
>("sendPushNotificationInfoThunk", async ({ data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `/notification/saveRequiredInfoForPushNotification?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
    data
  );

  return response?.data;
});
