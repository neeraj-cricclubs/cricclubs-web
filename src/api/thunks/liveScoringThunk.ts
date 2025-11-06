import { createAsyncThunk } from "@reduxjs/toolkit";
import { Mode } from "../../interfaces/commonInterfaces";
import { SOCIAL_BASE_URL, VERSION_NO } from "../../utils/constants";
import { associationName, customClubId } from "../../utils/customAppUtils";
import { CLUB_LIST_THUNK, SCHEDULES_THUNK } from "../../utils/strings";
import { getApi, postApi } from "../ApiClient";
import { createGlAsyncThunk } from "../../utils/perf-improvement/gl-redux/gl-redux";

export const fetchClubsListThunk = createGlAsyncThunk(
  CLUB_LIST_THUNK,
  async ({ isClubsList = false }: { isClubsList?: boolean }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = "";

    if ((customClubId > 0 || associationName) && isClubsList) {
      url += `/league/getClubList?v=${VERSION_NO}&X-Auth-Token=${authToken}`;
    } else {
      url += `/player/mygame/my-clubs?v=${VERSION_NO}&X-Auth-Token=${authToken}`;
    }

    if (customClubId > 0) url = url + "&clubId=" + customClubId;

    if (associationName) url = url + "&association=" + associationName;

    const response = await getApi(url);

    return response?.data;
  }
);

export const fetchSchedulesThunk = createGlAsyncThunk<
  any,
  { clubId: number; type?: Mode }
>(SCHEDULES_THUNK, async ({ clubId, type = "scoring" }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const schedulesType = type === "scoring" ? "livescore" : "livestream";

  const response = await getApi(
    `/scoring/${schedulesType}/schedules?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`
  );

  return response?.data;
});

export const fetchSeriesList = createGlAsyncThunk<any, { clubId: number }>(
  "seriesList",
  async ({ clubId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/series/getSeriesList?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&limit=100`
    );

    return response?.data;
  }
);

export const getSearchUsersThunk = createGlAsyncThunk<
  any,
  { clubId: number; searchStr: string }
>("getSearchUsersThunk", async ({ clubId, searchStr }, thunkAPI) => {
  const response = await getApi(
    `${SOCIAL_BASE_URL}/user/getSearchUsers?v=${VERSION_NO}&searchStr=${searchStr}&clubId=${clubId}`
  );

  return response?.data;
});

export const saveChangeScorerThunk = createGlAsyncThunk<
  any,
  { clubId: number; matchId: number; scorer: number }
>("saveChangeScorerThunk", async ({ clubId, matchId, scorer }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoring/livescore/saveChangeScorer?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}&scorer=${scorer}`
  );

  return response?.data;
});

export const saveDrsReviewThunk = createGlAsyncThunk<
  any,
  {
    clubId: number;
    data: {
      matchID: number;
      inningNum: number;
      ballClientId: number;
      reviewType: string;
      wicketType?: string;
      extraType: string;
      onFieldDecision: string;
      thirdUmpireDecision: string;
      reviewBy: string;
    };
  }
>("saveChangeScorerThunk", async ({ clubId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `/scoring/livescore/saveDrsReview?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`,
    data
  );

  return response?.data;
});
