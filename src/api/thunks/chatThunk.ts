import { createAsyncThunk } from "@reduxjs/toolkit";
import { BehaviorSubject } from "rxjs";
import { DeleteTypes, MsgTypes } from "../../interfaces/ChatInterface";
import {
  CHAT_BASE_URL,
  SOCIAL_BASE_URL,
  VERSION_NO,
} from "../../utils/constants";
import { getApi, postApi } from "../ApiClient";

const conversationsListBS = new BehaviorSubject([]);

export const getConversationsListValue = () =>
  conversationsListBS?.asObservable();

export const setConversationsListValue = (data) =>
  conversationsListBS?.next(data);

export const getCurrentConversationsValue = () =>
  conversationsListBS?.getValue();

export const getChatConversationsListThunk = createAsyncThunk(
  "getConversationsListThunk",
  async (data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `${CHAT_BASE_URL}/getConversationsList?v=${VERSION_NO}&authToken=${authToken}`
    );

    return response?.data;
  }
);

export const getRecentlyActiveListThunk = createAsyncThunk(
  "getRecentlyActiveListThunk",
  async (data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `${SOCIAL_BASE_URL}/user/getRecentlyActiveList?v=${VERSION_NO}&X-Auth-Token=${authToken}&limit=10`
    );

    return response?.data;
  }
);

export const createConverstionThunk = createAsyncThunk<
  any,
  {
    data: {
      groupName: string;
      groupImage?: "";
      members: number[];
      groupAdmins: number[];
    };
  }
>("createConverstionThunk", async ({ data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `${CHAT_BASE_URL}/createConverstion?v=${VERSION_NO}&X-Auth-Token=${authToken}&authToken=${authToken}`,
    data
  );

  return response?.data;
});

export const muteConversationNotificationsThunk = createAsyncThunk<
  any,
  {
    data: {
      conversationId: string;
      muteTime: "Always" | 0 | "8hours" | "1week";
      unMute?: number;
    };
  }
>("muteConversationNotificationsThunk", async ({ data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `${CHAT_BASE_URL}/muteConversationNotifications?X-Auth-Token=${authToken}`,
    data
  );

  return response?.data;
});

export const blockUnblockUserThunk = createAsyncThunk<
  any,
  { userId: number; action: "BLOCK" | "UNBLOCK" }
>("blockUnblockUserThunk", async ({ userId, action }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${SOCIAL_BASE_URL}/user/blockUnblock?v=${VERSION_NO}&X-Auth-Token=${authToken}&userId=${userId}&action=${action}`
  );

  return response?.data;
});

export const deleteChatForUserThunk = createAsyncThunk<
  any,
  { conversationId: string }
>("deleteChatForUserThunk", async ({ conversationId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${CHAT_BASE_URL}/deleteChatForUser?v=${VERSION_NO}&authToken=${authToken}&conversationId=${conversationId}`
  );

  return response?.data;
});

export const updateMessageStatusThunk = createAsyncThunk<
  any,
  { conversationId: string; status: string }
>("updateMessageStatusThunk", async ({ conversationId, status }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${CHAT_BASE_URL}/updateMessageStatus?v=${VERSION_NO}&authToken=${authToken}&conversationId=${conversationId}&status=${status}`
  );

  return response?.data;
});

export const getMessagesThunk = createAsyncThunk<
  any,
  {
    conversationId: string;
    limit?: number;
    receiverId: number;
    offSet?: number;
  }
>(
  "getMessagesThunk",
  async ({ conversationId, receiverId, limit = 50, offSet }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `${CHAT_BASE_URL}/getMessages?v=${VERSION_NO}`;

    if (authToken) url += `&authToken=${authToken}`;
    if (conversationId) url += `&conversationId=${conversationId}`;
    if (receiverId) url += `&receiver=${receiverId}`;
    if (offSet) url += `&offSet=${offSet}`;
    if (limit) url += `&limit=${limit}`;

    const response = await getApi(url);

    return response?.data;
  }
);

export const getChatMembersThunk = createAsyncThunk<
  any,
  { conversationId: string }
>("getChatMembersThunk", async ({ conversationId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${CHAT_BASE_URL}/getChatMembers?v=${VERSION_NO}&authToken=${authToken}&conversationId=${conversationId}`
  );

  return response?.data;
});

export const getUserStatusAndActivityDateThunk = createAsyncThunk<
  any,
  { receiver: number }
>("getUserStatusAndActivityDateThunk", async ({ receiver }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${SOCIAL_BASE_URL}/user/getUserStatusAndActivityDate?v=${VERSION_NO}&X-Auth-Token=${authToken}&receiver=${receiver}`
  );

  return response?.data;
});

export const getMessagesByIdsThunk = createAsyncThunk<any, { data: string[] }>(
  "getMessagesByIdsThunk",
  async ({ data }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await postApi(
      `${CHAT_BASE_URL}/getMessagesByIds?v=${VERSION_NO}&X-Auth-Token=${authToken}&authToken=${authToken}`,
      data
    );

    return response?.data;
  }
);

export const addRemoveMembersThunk = createAsyncThunk<
  any,
  { conversationId: string; action: "ADD" | "REMOVE"; data: number[] }
>(
  "addRemoveMembersThunk",
  async ({ data, action, conversationId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await postApi(
      `${CHAT_BASE_URL}/addRemoveMembers?v=${VERSION_NO}&X-Auth-Token=${authToken}&authToken=${authToken}&conversationId=${conversationId}&action=${action}`,
      data
    );

    return response?.data;
  }
);

export const reportOffenseThunk = createAsyncThunk<
  any,
  { userId: number; data: any }
>("reportOffenseThunk", async ({ userId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `/chat/reportOffense?v=${VERSION_NO}&X-Auth-Token=${authToken}&authToken=${authToken}&userId=${userId}`,
    data
  );

  return response?.data;
});

export const getUrlMetaDataThunk = createAsyncThunk<
  any,
  { data: { urlStr: string } }
>("getUrlMetaDataThunk", async ({ data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `/media/urlMetaData?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
    data
  );

  return response?.data;
});

export const createMessageThunk = createAsyncThunk<
  any,
  {
    data: {
      text: string;
      receiver?: number;
      msgType: MsgTypes;
      conversationId: string;
      replyMessageId?: string;
    };
  }
>("createMessageThunk", async ({ data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `${CHAT_BASE_URL}/createMessage?v=${VERSION_NO}&X-Auth-Token=${authToken}&authToken=${authToken}`,
    data
  );

  return response?.data;
});

export const deleteMessagesThunk = createAsyncThunk<
  any,
  {
    data: string[];
    deleteType: DeleteTypes;
  }
>("deleteMessagesThunk", async ({ data, deleteType }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `${CHAT_BASE_URL}/deleteMessages?v=${VERSION_NO}&X-Auth-Token=${authToken}&authToken=${authToken}&deleteType=${deleteType}`,
    data
  );

  return response?.data;
});

export const clearAllMessagesThunk = createAsyncThunk<
  any,
  {
    conversationId: string;
  }
>("clearAllMessagesThunk", async ({ conversationId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${CHAT_BASE_URL}/clearAllMessages?&authToken=${authToken}&conversationId=${conversationId}`
  );

  return response?.data;
});

export const uploadVideoThunk = createAsyncThunk<any, { data: any }>(
  "uploadVideoThunk",
  async ({ data }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await postApi(
      `/media/uploadVideo?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
      data
    );

    return response?.data;
  }
);

export const updateUnreadCountOfUserThunk = createAsyncThunk<
  any,
  { conversationId: string }
>("updateUnreadCountOfUserThunk", async ({ conversationId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${CHAT_BASE_URL}/updateUnreadCountOfUser?v=${VERSION_NO}&authToken=${authToken}&X-Auth-Token=${authToken}&conversationId=${conversationId}`
  );

  return response?.data;
});
