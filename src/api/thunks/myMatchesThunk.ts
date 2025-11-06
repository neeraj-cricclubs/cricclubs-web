import { createAsyncThunk } from "@reduxjs/toolkit";
import { VERSION_NO } from "../../utils/constants";
import { associationName, customClubId } from "../../utils/customAppUtils";
import { GET_MY_MATCHES } from "../../utils/strings";
import { getApi } from "../ApiClient";

export const getMyMatchesThunk = createAsyncThunk<any, { page: number }>(
  GET_MY_MATCHES,
  async ({ page }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const limit = 50;

    const offset = ((page ?? 0) - 1) * limit;

    let url = `/player/mygame/my-matches-all?v=${VERSION_NO}&X-Auth-Token=${authToken}&limit=${limit}&offSet=${offset}`;

    if (customClubId > 0) url = url + "&clubId=" + customClubId;

    if (associationName) url = url + "&association=" + associationName;

    const response = await getApi(url);

    return { data: response?.data?.data?.cricketMatches, page };
  }
);
