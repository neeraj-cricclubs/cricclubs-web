import { createAsyncThunk } from "@reduxjs/toolkit";
import { StringOrNumber } from "../../interfaces/ScoringInterface";
import { SAVE_LIVE_MATCH_INFO } from "../../utils/strings";
import { postApi } from "../ApiClient";
import { AddNewPlayers } from "../../components/AddNewPlayersComponent";
import { VERSION_NO } from "../../utils/constants";
import { createGlAsyncThunk } from "../../utils/perf-improvement/gl-redux/gl-redux";

export const saveLiveMatchInfoThunk = createGlAsyncThunk<
  any,
  {
    clubId: number;
    matchId?: number;
    fixtureId?: number;
    data: {
      matchID?: number;
      matchId?: number;
      tossWon?: number;
      battingFirst?: number;
      players1?: StringOrNumber[];
      players2?: StringOrNumber[];
      isComplete?: number;
      impactPlayerIn?: string;
      impactPlayerOut?: string;
      teamId?: number;
      overs?: string;
      team1WicketKeeper?: string;
      team2WicketKeeper?: string;
      newPlayers1?: AddNewPlayers[];
      newPlayers2?: AddNewPlayers[];
      isFollowon?: number;
      isFollowonStr?: string;
      status?: string;
      abandoneType?: string;
      winner?: number;
    };
  }
>(
  SAVE_LIVE_MATCH_INFO,
  async ({ clubId, matchId, fixtureId, data }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let url = `/scoring/livescore/saveLiveMatchInfo?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`;

    if (matchId) url += `&matchId=${matchId}`;
    if (fixtureId) url += `&fixtureId=${fixtureId}`;

    const response = await postApi(url, data);

    return response?.data;
  }
);
