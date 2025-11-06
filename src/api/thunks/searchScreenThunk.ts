import { createAsyncThunk } from "@reduxjs/toolkit";
import { SOCIAL_BASE_URL, VERSION_NO } from "../../utils/constants";
import { associationName, customClubId } from "../../utils/customAppUtils";
import { getApi } from "../ApiClient";

export const getConnectionSuggestionsThunk = createAsyncThunk<any, {}>(
  "getConnectionSuggestionsThunk",
  async ({}, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `${SOCIAL_BASE_URL}/search/getConnectionSuggestions?v=${VERSION_NO}&X-Auth-Token=${authToken}`
    );

    return response?.data;
  }
);

export const getSearchResultsThunk = createAsyncThunk<
  any,
  { searchText: string; searchCriteria?: string }
>("getSearchResultsThunk", async ({ searchText, searchCriteria }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `${SOCIAL_BASE_URL}/search/getSearchResults?v=${VERSION_NO}&X-Auth-Token=${authToken}&searchText=${searchText}`;

  if (customClubId > 0) url = url + "&clubId=" + customClubId;
  if (associationName) url = url + "&association=" + associationName;

  if (searchCriteria) {
    url += `&searchCriteria=${searchCriteria}`;
  }

  const response = await getApi(url);

  return response?.data;
});

export const getUserDetailsThunk = createAsyncThunk<any, { userId: string }>(
  "getUserDetailsThunk",
  async ({ userId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/user/getUserDetails?v=${VERSION_NO}&X-Auth-Token=${authToken}&userId=${userId}`
    );

    return response?.data;
  }
);
