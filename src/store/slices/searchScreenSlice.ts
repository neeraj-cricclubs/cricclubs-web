import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { set } from "lodash";
import { getApi } from "../../api/ApiClient.tsx";
import {
  AcademyList,
  ConnectionSuggestionsProps,
  LeaguesList,
  UserList,
} from "../../interfaces/SearchScreenInterface";
import { SOCIAL_BASE_URL } from "../../utils/constants.tsx";

interface InitialValues {
  meta: { isLoading: boolean };
  suggestionsList?: ConnectionSuggestionsProps[];
  usersList?: UserList[];
  leaguesList?: LeaguesList[];
  academyList?: AcademyList[];
}

const initialValues: InitialValues = {
  meta: { isLoading: false },
  suggestionsList: undefined,
  usersList: undefined,
  leaguesList: undefined,
  academyList: undefined,
};

const getConnectionSuggestionsThunk = createAsyncThunk<any, {}>(
  "getConnectionSuggestionsThunk",
  async ({}, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `${SOCIAL_BASE_URL}/search/getConnectionSuggestions?v=4.0.536&X-Auth-Token=${authToken}`
    );

    return response?.data;
  }
);

const getSearchResultsThunk = createAsyncThunk<
  any,
  { searchText: string; searchCriteria?: string }
>("getSearchResultsThunk", async ({ searchText, searchCriteria }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `${SOCIAL_BASE_URL}/search/getSearchResults?v=4.0.536&X-Auth-Token=${authToken}&searchText=${searchText}`;

  if (searchCriteria) {
    url += `&searchCriteria=${searchCriteria}`;
  }

  const response = await getApi(url);

  return response?.data;
});

export const searchScreenSlice = createSlice({
  name: "searchScreenSlice",
  initialState: initialValues,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(getConnectionSuggestionsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getConnectionSuggestionsThunk.fulfilled, (state, action) => {
        set(state, "suggestionsList", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getConnectionSuggestionsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })
      .addCase(getSearchResultsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getSearchResultsThunk.fulfilled, (state, action) => {
        const data = action.payload?.data;
        set(state, "usersList", data?.usersList);
        set(state, "leaguesList", data?.leaguesList);
        set(state, "academyList", data?.academyList);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getSearchResultsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {} = searchScreenSlice.actions;

export default searchScreenSlice.reducer;
