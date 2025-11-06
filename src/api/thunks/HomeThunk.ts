import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import {
  Poll,
  PollResponse,
  Post,
} from "../../screens/HomeScreen/HomeScreen.interface";
import { getContentToken } from "../../utils/common";
import { SOCIAL_BASE_URL, VERSION_NO } from "../../utils/constants";
import { associationName, customClubId } from "../../utils/customAppUtils";
import { getApi, postApi } from "../ApiClient";

export const getAllLiveStreamingMatchesThunk = createAsyncThunk<
  any,
  { limit: number; page?: number }
>("getAllLiveStreamingMatchesThunk", async ({ limit, page }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/scoring/livestream/getAllLiveStreamingMatches/?v=${VERSION_NO}&X-Auth-Token=${authToken}&limit=${limit}`;

  if (customClubId > 0) url = url + "&clubId=" + customClubId;

  if (associationName) url = url + "&association=" + associationName;

  if (page && page !== 1) {
    url += `&offSet=${((page ?? 0) - 1) * limit}`;
  }

  const response = await getApi(url);

  return { data: response?.data, page };
});

export const pollDetailsHandlerThunk = createAsyncThunk<
  any,
  { pollIds: number[] }
>("pollDetailsHandlerThunk", async ({ pollIds }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;
  const loggedInUserId = (thunkAPI.getState() as any).login?.loginDetails
    ?.userId;

  if (pollIds?.length > 0) {
    const [pollsResponse, pollPercentageResponse] = await Promise.all([
      await postApi(
        `/poll/getPolls?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
        pollIds
      ),
      await postApi(
        `/poll/getPollPercentages?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
        pollIds
      ),
    ]);

    const pollsData = pollsResponse?.data?.data;
    const pollPercentageData = pollPercentageResponse?.data?.data;

    return pollsData?.map((item: Poll) => {
      let pollRes =
        item?.status === 1 ||
        (item?.pollVotes > 0 && item?.createdBy === loggedInUserId)
          ? {}
          : undefined;
      pollPercentageData?.map((item2: PollResponse) => {
        if (
          item?.status === 1 ||
          (item?.pollVotes > 0 && item?.createdBy === loggedInUserId)
        ) {
          pollRes = { ...pollRes, [item2.optionSelected]: item2 };
        }
      });

      return { pollsData: item, pollsResponse: pollRes };
    });
  }
});

const pollsDataHandler = async ({
  data,
  authToken,
  loggedInUserId,
}: {
  data: any;
  authToken: string;
  loggedInUserId: number;
}) => {
  const pollIds = data
    ?.map((item: any) => item?.pollId)
    ?.filter((item: any) => item !== 0);

  if (pollIds?.length > 0) {
    const [pollsResponse, pollPercentageResponse] = await Promise.all([
      await postApi(
        `/poll/getPolls?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
        pollIds
      ),
      await postApi(
        `/poll/getPollPercentages?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
        pollIds
      ),
    ]);

    const pollsData = pollsResponse?.data?.data;
    const pollPercentageData = pollPercentageResponse?.data?.data;

    pollsData?.map((item: Poll) => {
      data = data?.map((item1: Post) => {
        if (item?.id === item1?.pollId) {
          let pollRes =
            item?.status === 1 ||
            (item?.pollVotes > 0 && item?.createdBy === loggedInUserId)
              ? {}
              : undefined;
          pollPercentageData?.map((item2: PollResponse) => {
            if (
              (item?.status === 1 && item1?.pollId === item2.pollId) ||
              (item?.pollVotes > 0 &&
                item?.createdBy === loggedInUserId &&
                item1?.pollId === item2.pollId)
            ) {
              pollRes = { ...pollRes, [item2.optionSelected]: item2 };
            }
          });
          return { ...item1, pollsData: item, pollsResponse: pollRes };
        }
        return { ...item1 };
      });
    });
  }

  return data;
};

export const getPostsByHashTagThunk = createAsyncThunk<
  any,
  { hashTag: string; offset: number; isRefresh?: boolean }
>(
  "getPostsByHashTagThunk",
  async ({ hashTag, offset, isRefresh }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;
    const loggedInUserId = (thunkAPI.getState() as any).login?.loginDetails
      ?.userId;

    let url = `${SOCIAL_BASE_URL}/post/getPostsByHashTag?v=${VERSION_NO}&X-Auth-Token=${authToken}&hashTag=${encodeURIComponent(
      hashTag
    )}&limit=100&offset=${offset}`;

    const response = await getApi(url);

    let data = [...(response?.data?.data ?? [])];

    data = await pollsDataHandler({ data, authToken, loggedInUserId });

    return { data, isRefresh };
  }
);

export const getHomePageFeedThunk = createAsyncThunk<
  any,
  { offSet: number; isRefresh: boolean }
>("getHomePageFeedThunk", async ({ offSet, isRefresh }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;
  const loggedInUserId = (thunkAPI.getState() as any).login?.loginDetails
    ?.userId;
  const limit = 10;

  let url = `${SOCIAL_BASE_URL}/post/get/homePageFeed?v=${VERSION_NO}&X-Auth-Token=${authToken}&limit=${limit}&offSet=${offSet}`;

  if (customClubId > 0 || associationName)
    url = url + `&defaultAssociation=${associationName}`;
  else url = url + `&defaultAppName=Cricclubs`;

  const response = await getApi(url);

  let data = [...(response?.data?.data ?? [])];

  data = await pollsDataHandler({ data, authToken, loggedInUserId });

  return { data, isRefresh };
});

export const getPollsThunk = createAsyncThunk<any, { pollIds: number[] }>(
  "getPollsThunk",
  async ({ pollIds }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/poll/getPolls?v=${VERSION_NO}&X-Auth-Token=${authToken}`;

    const response = await postApi(url, pollIds);

    return response?.data;
  }
);

export const voteForPollThunk = createAsyncThunk<
  any,
  { pollId: number; optionSelected: number }
>("voteForPollThunk", async ({ pollId, optionSelected }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/poll/voteForPoll?v=${VERSION_NO}&X-Auth-Token=${authToken}&pollId=${pollId}&optionSelected=${optionSelected}`;

  const response = await getApi(url);

  const pollPercentageResponse = await postApi(
    `/poll/getPollPercentages?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
    [pollId]
  );

  const pollPercentageData = pollPercentageResponse?.data?.data;

  let data = {};

  pollPercentageData?.map((item: PollResponse) => {
    data = { ...data, [item.optionSelected]: item };
  });

  return { data, pollId };
});

export const postLikeThunk = createAsyncThunk<
  any,
  { postId: string; likeOrDislike: 1 | 0 }
>("postLikeThunk", async ({ postId, likeOrDislike }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${SOCIAL_BASE_URL}/post/like?v=${VERSION_NO}&X-Auth-Token=${authToken}&postId=${postId}&likeDislike=${likeOrDislike}`
  );

  return response?.data;
});

export const removeLikeThunk = createAsyncThunk<
  any,
  { postId: string; likeOrDislike: 1 | 0 }
>("removeLikeThunk", async ({ postId, likeOrDislike }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${SOCIAL_BASE_URL}/post/like/remove?v=${VERSION_NO}&X-Auth-Token=${authToken}&postId=${postId}&likeDislike=${likeOrDislike}`
  );

  return response?.data;
});

export const sharePostThunk = createAsyncThunk<any, { postId: string }>(
  "sharePostThunk",
  async ({ postId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `${SOCIAL_BASE_URL}/post/sharePost?v=${VERSION_NO}&X-Auth-Token=${authToken}&postId=${postId}`
    );

    return response?.data;
  }
);

export const createPostThunk = createAsyncThunk<any, { data: any }>(
  "createPostThunk",
  async ({ data }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await postApi(
      `${SOCIAL_BASE_URL}/post/create?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
      data
    );

    return response?.data;
  }
);

export const editPostThunk = createAsyncThunk<
  any,
  { postId: string; data: any }
>("editPostThunk", async ({ postId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `${SOCIAL_BASE_URL}/post/edit?v=${VERSION_NO}&X-Auth-Token=${authToken}&postId=${postId}`,
    data
  );

  return response?.data;
});

export const createEditPollThunk = createAsyncThunk<
  any,
  { pollId?: number; data: any }
>("createEditPollThunk", async ({ data, pollId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/poll/createEditPoll?v=${VERSION_NO}&X-Auth-Token=${authToken}`;

  if (pollId) url += `&pollId=${pollId}`;

  const response = await postApi(url, data);

  return response?.data;
});

export const deletePollThunk = createAsyncThunk<any, { pollId?: number }>(
  "deletePollThunk",
  async ({ pollId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/poll/deletePoll?v=${VERSION_NO}&X-Auth-Token=${authToken}&pollId=${pollId}`
    );

    return response?.data;
  }
);

export const deletePostThunk = createAsyncThunk<any, { postId?: string }>(
  "deletePostThunk",
  async ({ postId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `${SOCIAL_BASE_URL}/post/delete?v=${VERSION_NO}&X-Auth-Token=${authToken}&postId=${postId}`
    );

    return response?.data;
  }
);

export const getPostByIdThunk = createAsyncThunk<
  any,
  { postId?: string; fromPostDetails?: boolean }
>("deletePollThunk", async ({ postId, fromPostDetails = false }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${SOCIAL_BASE_URL}/post/getPostById?v=${VERSION_NO}&X-Auth-Token=${authToken}&postId=${postId}`
  );

  return { ...(response?.data ?? {}), fromPostDetails };
});

export const userBlockUnblockThunk = createAsyncThunk<any, { userId?: string }>(
  "userBlockUnblockThunk",
  async ({ userId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `${SOCIAL_BASE_URL}/user/blockUnblock?v=${VERSION_NO}&X-Auth-Token=${authToken}&userId=${userId}&action=BLOCK`
    );

    return response?.data;
  }
);

export const reportPostThunk = createAsyncThunk<any, { postId?: string }>(
  "reportPostThunk",
  async ({ postId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `${SOCIAL_BASE_URL}/post/reportPost?v=${VERSION_NO}&X-Auth-Token=${authToken}&postId=${postId}`
    );

    return response?.data;
  }
);

export const commentsThunk = createAsyncThunk<any, { postId?: string }>(
  "commentsThunk",
  async ({ postId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `${SOCIAL_BASE_URL}/comment/comments?v=${VERSION_NO}&X-Auth-Token=${authToken}&postId=${postId}`
    );

    return response?.data;
  }
);

export const likeDisLikecommentsThunk = createAsyncThunk<
  any,
  { postId: string; commentId: string; addLike?: 1; removeLike?: 1 }
>(
  "likeDisLikecommentsThunk",
  async ({ postId, commentId, addLike, removeLike }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `${SOCIAL_BASE_URL}/comment/like?v=${VERSION_NO}&X-Auth-Token=${authToken}&commentId=${commentId}&postId=${postId}`;

    if (addLike) url += `&addLike=1`;
    if (removeLike) url += `&removeLike=1`;

    const response = await getApi(url);

    return response?.data;
  }
);

export const createCommentsThunk = createAsyncThunk<
  any,
  { postId: string; data: any }
>("createCommentsThunk", async ({ postId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `${SOCIAL_BASE_URL}/comment/create?v=${VERSION_NO}&X-Auth-Token=${authToken}&postId=${postId}`;

  const response = await postApi(url, data);

  return response?.data;
});

export const deleteCommentsThunk = createAsyncThunk<
  any,
  { postId: string; commentId: string }
>("deleteCommentsThunk", async ({ postId, commentId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `${SOCIAL_BASE_URL}/comment/delete?v=${VERSION_NO}&X-Auth-Token=${authToken}&commentId=${commentId}&postId=${postId}`;

  const response = await getApi(url);

  return response?.data;
});

export const editCommentsThunk = createAsyncThunk<
  any,
  { postId: string; commentId: string; data: { content: string } }
>("editCommentsThunk", async ({ postId, commentId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `${SOCIAL_BASE_URL}/comment/edit?v=${VERSION_NO}&X-Auth-Token=${authToken}&commentId=${commentId}&postId=${postId}`;

  const response = await postApi(url, data);

  return response?.data;
});

export const createReplyCommentsThunk = createAsyncThunk<
  any,
  { postId: string; commentId: string; data: any }
>("createReplyCommentsThunk", async ({ postId, commentId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let config = {
    method: "post",
    maxBodyLength: Infinity,
    url: `${SOCIAL_BASE_URL}/comment/replycomment?v=${VERSION_NO}&X-Auth-Token=${authToken}&commentId=${commentId}&postId=${postId}`,
    headers: {
      accept: "application/json, text/plain, */*",
      "x-content-token": getContentToken(),
      "content-type": "text/plain",
    },
    data,
  };

  try {
    const response = await axios.request(config);
    return response.data;
  } catch (error) {
    console.error("Error sending OTP:", error);
    throw error;
  }
});
