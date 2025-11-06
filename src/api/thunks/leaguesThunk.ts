import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { UploadType } from "../../components/DetailsHeader/DetailsHeader.interfaces";
import { StringOrNumber } from "../../interfaces/ScoringInterface";
import { SOCIAL_BASE_URL, VERSION_NO } from "../../utils/constants";
import { associationName, customClubId } from "../../utils/customAppUtils";
import { getStoredValueForKey } from "../../utils/LocalStorage";
import { LOGIN_DETAILS } from "../../utils/strings";
import { getApi, postApi } from "../ApiClient";

export const getleaguesDetailsThunk = createAsyncThunk<any, { clubId: number }>(
  "getleaguesDetailsThunk",
  async ({ clubId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/league/getLeagueDetails?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`
    );

    return response?.data;
  }
);

export const deleteFixtureThunk = createAsyncThunk<
  any,
  { clubId: number; fixtureId: number }
>("deleteFixtureThunk", async ({ clubId, fixtureId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/admin/deleteFixture?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&fixtureId=${fixtureId}`
  );

  return response?.data;
});

export const getleaguesThunk = createAsyncThunk(
  "getleaguesThunk",
  async (data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = "";

    if (customClubId > 0 || associationName) {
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

export const getNewsThunk = createAsyncThunk<
  any,
  { clubId: number; limit?: number; offSet?: number }
>("getNewsThunk", async ({ clubId, limit = 10, offSet }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/media/getNews?v=${VERSION_NO}`;

  if (authToken) url += `&authToken=${authToken}`;
  if (clubId) url += `&clubId=${clubId}`;
  if (limit) url += `&limit=${limit}`;
  if (offSet) url += `&offSet=${offSet}`;

  const response = await getApi(url);

  return { data: response?.data };
});

export const getInternationalNewsThunk = createAsyncThunk<
  any,
  { clubId: number; limit?: number; offSet?: number }
>(
  "getInternationalNewsThunk",
  async ({ clubId, limit = 10, offSet }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/media/getNews?v=${VERSION_NO}`;

    if (authToken) url += `&authToken=${authToken}`;
    if (clubId) url += `&clubId=${clubId}`;
    if (limit) url += `&limit=${limit}`;
    if (offSet) url += `&offSet=${offSet}`;

    const response = await getApi(url);

    return response?.data;
  }
);

export const getArticlesThunk = createAsyncThunk<
  any,
  { clubId: number; limit?: number }
>("getArticlesThunk", async ({ clubId, limit = 10 }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/media/getArticles?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&limit=${limit}`
  );

  return response?.data;
});

export const getPostsByLeaguePageThunk = createAsyncThunk<
  any,
  { clubId: number; limit?: number }
>("getPostsByLeaguePageThunk", async ({ clubId, limit = 10 }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `${SOCIAL_BASE_URL}/league/getPostsByLeaguePage?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&limit=${limit}`
  );

  return response?.data;
});

export const getNumbersThunk = createAsyncThunk<
  any,
  { clubId: number; seriesId: number }
>("getNumbersThunk", async ({ clubId, seriesId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/series/getNumbers?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&seriesId=${seriesId}`
  );

  return response?.data;
});

export const getSponsorThunk = createAsyncThunk<any, { clubId: number }>(
  "getSponsorThunk",
  async ({ clubId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/sponsor/getAll?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`
    );

    return response?.data;
  }
);

export const getLeagueSocialThunk = createAsyncThunk<any, { clubId: number }>(
  "getLeagueSocialThunk",
  async ({ clubId }, thunkAPI) => {
    const res = await getStoredValueForKey(LOGIN_DETAILS);
    const userId = res?.userId;
    let url = `${SOCIAL_BASE_URL}/social/getLeagueSocialData?v=${VERSION_NO}&clubId=${clubId}`;
    if (userId) url += `&userId=${userId}`;
    try {
      const response = await axios({
        method: "get",
        url,
        headers: {
          "Content-Type": "application/json",
        },
      });
      return response?.data?.data;
    } catch (err) {
      console.log({ err });
    }
  }
);

export const getPointsTableThunk = createAsyncThunk<
  any,
  { clubId: number; seriesId: number; teamId: StringOrNumber }
>("getPointsTableThunk", async ({ clubId, seriesId, teamId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    !!teamId
      ? `/team/getPointsTable?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&seriesId=${seriesId}&teamId=${teamId}`
      : `/team/getPointsTable?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&seriesId=${seriesId}`
  );

  return response?.data;
});

export const followUnfollowThunk = createAsyncThunk<
  any,
  { pageIdToFollow: string; action: "UNFOLLOWED" | "FOLLOWED" }
>("followUnfollowThunk", async ({ pageIdToFollow, action }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;
  try {
    const response = await axios({
      method: "get",
      url: `${SOCIAL_BASE_URL}/league/followUnfollow?v=${VERSION_NO}&X-Auth-Token=${authToken}&pageIdToFollow=${pageIdToFollow}&action=${action}`,
      headers: {
        "Content-Type": "application/json",
      },
    });

    return response?.data?.data;
  } catch (err) {
    console.log({ err });
  }
});

export const saveClubsLogoThunk = createAsyncThunk<
  any,
  { clubId: number; data: string; type: UploadType }
>("followUnfollowThunk", async ({ clubId, data, type }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const uploadType =
    type === "logo" ? "saveClubLogo" : "saveClubBackGroundImage";

  const response = await postApi(
    `/media/${uploadType}?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`,
    { data }
  );

  return response?.data;
});

export const getSeriesListThunk = createAsyncThunk<any, { clubId: number }>(
  "getSeriesListThunk",
  async ({ clubId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/series/getSeriesList?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&limit=1000`
    );


    return response?.data;
  }
);

export const getTeamsListThunk = createAsyncThunk<
  any,
  { clubId: number; seriesID: number }
>("getTeamsListThunk", async ({ clubId, seriesID }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/team/getTeamsList?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`;

  if (seriesID) url += `&seriesId=${seriesID}`;

  const response = await getApi(url);

  return response?.data;
});

export const getLeagueMatchesThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    seriesId: number | string;
    teamId?: StringOrNumber;
    limit?: number;
    offSet?: number;
  }
>(
  "getLeagueMatchesThunk",
  async ({ clubId, seriesId, teamId, limit = 50, offSet }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/match/getMatches?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`;

    if (seriesId) url += `&seriesId=${seriesId}`;
    if (teamId) url += `&teamId=${teamId}`;
    if (limit) url += `&limit=${limit}`;
    if (offSet) url += `&offSet=${offSet}`;

    const response = await getApi(url);

    return response?.data;
  }
);

export const getLeagueSchedulesThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    seriesId: number | string;
    year?: number;
    teamId?: number;
    limit?: number;
    offSet?: number;
  }
>(
  "getLeagueSchedulesThunk",
  async ({ clubId, seriesId, year, teamId, limit = 50, offSet }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/match/getSchedule?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`;

    if (seriesId) url += `&seriesId=${seriesId}`;
    if (teamId) url += `&teamId=${teamId}`;
    if (limit) url += `&limit=${limit}`;
    if (year) url += `&year=${year}`;
    if (offSet) url += `&offSet=${offSet}`;

    const response = await getApi(url);

    return response?.data;
  }
);

export const getAlbumsThunk = createAsyncThunk<
  any,
  { clubId: number; teamId: number }
>("getAlbumsThunk", async ({ clubId, teamId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const baseUrl = `/media/getAlbums?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`;

  const url = teamId ? `${baseUrl}&teamId=${teamId}` : baseUrl;

  const response = await getApi(url);

  return response?.data;
});

export const getAlbumByIdThunk = createAsyncThunk<
  any,
  { clubId: number; albumId: number }
>("getAlbumByIdThunk", async ({ clubId, albumId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/media/getAlbumById?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&albumId=${albumId}`
  );
  return response?.data;
});

export const getDocumentsThunk = createAsyncThunk<any, { clubId: number }>(
  "getDocumentsThunk",
  async ({ clubId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/user/getDocuments?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`
    );
    return response?.data;
  }
);

export const getPlayerStatsThunk = createAsyncThunk<
  any,
  { clubId: number; seriesId: number | string; teamId: number | string }
>("getPlayerStatsThunk", async ({ clubId, seriesId, teamId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/stats/getAllTopStats?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&seriesId=${seriesId}`;
  if (teamId) {
    url += `&teamId=${teamId}`;
  }

  const response = await getApi(url);
  return response?.data;
});

export const getPlayerRankingsThunk = createAsyncThunk<
  any,
  { clubId: number; seriesId: number | string; teamId: number | string }
>("getPlayerRankingsThunk", async ({ clubId, seriesId, teamId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/league/getPlayerRankings?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&seriesId=${seriesId}`;

  if (teamId) url += `&teamId=${teamId}`;

  const response = await getApi(url);
  return response?.data;
});

export const getBattingStatsThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    seriesId: StringOrNumber;
    teamId: StringOrNumber;
    powerplay: number;
  }
>(
  "getBattingStatsThunk",
  async ({ clubId, seriesId, teamId, powerplay }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/stats/getBattingStats?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&seriesId=${seriesId}`;

    if (teamId) url += `&teamId=${teamId}`;
    if (powerplay) url += `&powerPlay=${powerplay}`;

    const response = await getApi(url);
    return response?.data;
  }
);

export const getBowlingStatsThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    seriesId: StringOrNumber;
    teamId: StringOrNumber;
    powerplay: number;
  }
>(
  "getBowlingStatsThunk",
  async ({ clubId, seriesId, teamId, powerplay }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/stats/getBowlingStats?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&seriesId=${seriesId}`;

    if (teamId) url += `&teamId=${teamId}`;
    if (powerplay) url += `&powerPlay=${powerplay}`;

    const response = await getApi(url);
    return response?.data;
  }
);

export const getFeildingStatsThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    seriesId: StringOrNumber;
    teamId: StringOrNumber;
    powerplay: number;
  }
>(
  "getFeildingStatsThunk",
  async ({ clubId, seriesId, teamId, powerplay }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/stats/getFeildingStats?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&seriesId=${seriesId}`;

    if (teamId) url += `&teamId=${teamId}`;
    if (powerplay) url += `&powerPlay=${powerplay}`;

    const response = await getApi(url);
    return response?.data;
  }
);

export const deleteTeamThunk = createAsyncThunk<
  any,
  {
    clubId: number;
    teamId: StringOrNumber;
  }
>("deleteTeamThunk", async ({ clubId, teamId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/admin/deleteTeam?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&teamId=${teamId}`;

  const response = await getApi(url);
  return response?.data;
});
