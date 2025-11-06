import { BallObject } from "../../interfaces/ScoringInterface";
// import { clearActionsSliceData } from "../../store/slices/actionsSlice";
// import { setClearData } from "../../store/slices/continueScoringSlice";
// import { dispatch, ReducerState } from "../../store/store";
// import {
//   ACTION_LOGS,
//   addActionsBeforeBallSave,
// } from "../../utils/actionsBeforeBallUtils";
import { VERSION_NO } from "../../utils/constants";
import { get1SecondTimeoutFetchSignal } from "../../utils/networkUtils";
import { createGlAsyncThunk } from "../../utils/perf-improvement/gl-redux/gl-redux";
import {
  DELETE_BALLS,
  END_SCORING,
  GET_BALLS,
  GET_STATS,
  SAVE_BALLS,
  SAVE_LIVE_MATCH_INFO,
} from "../../utils/strings";
import { getApi, postApi } from "../ApiClient";

export const continueScoringInitialValues = {
  meta: {
    isLoading: false,
    error: "",
  },
  liveMatchDetails: {
    allOutPoints: 0,
    battingFirst: 0,
    bonusRaidPoints: 0,
    canAddPlayers: false,
    clubStructure: false,
    gameTime: 0,
    impactPlayerTeam1Out: 0,
    impactPlayerTeam2Out: 0,
    isComplete: 0,
    isCustomFormat: false,
    isDls: false,
    isFollowon: 0,
    leagueExtrasInfo: undefined,
    matchDate: "",
    matchExtrasInfo: undefined,
    matchId: 0,
    maximumPlayers: 0,
    noOfInnings: 0,
    noOfSets: 0,
    noOfTurns: 0,
    nonPlayingPlayers1: undefined,
    nonPlayingPlayers2: undefined,
    otherDivePoints: 0,
    overs: 0,
    oversPerPair: "",
    players1: undefined,
    players1BattingOrder: [],
    players2: undefined,
    players2BattingOrder: [],
    poleDivePoints: 0,
    raidPoints: 0,
    runsGainPerWicket: "",
    runsLostPerWicket: "",
    scorer: 0,
    seriesName: "",
    seriesType: "",
    skyDivePoints: 0,
    startingScore: "",
    status: "",
    strikeChange: 0,
    t2RevisedOvers: 0,
    t2Target: 0,
    tacklePoints: 0,
    team1WicketKeeper: 0,
    team2WicketKeeper: 0,
    teamOne: 0,
    teamOneName: "",
    teamTwo: 0,
    teamTwoName: "",
    tossWon: 0,
    totalPointsPerSet: 0,
    touchPoints: 0,
  },
  ballsData: {
    comments: [],
    inning1Balls: [],
    inning2Balls: [],
    inning3Balls: [],
    inning4Balls: [],
  },
  duplicateBallsData: {
    comments: [],
    inning1Balls: [],
    inning2Balls: [],
    inning3Balls: [],
    inning4Balls: [],
  },
  striker: { id: null, name: "", balls: 0, runs: 0, "4s": 0, "6s": 0, sr: 0.0 },
  nonStriker: {
    id: null,
    name: "",
    balls: 0,
    runs: 0,
    "4s": 0,
    "6s": 0,
    sr: 0.0,
  },
  bowler: {
    id: null,
    name: "",
    balls: 0,
    maiden: 0,
    runs: 0,
    wickets: 0,
    economy: "0.00",
  },
  prevBowler: {
    id: null,
    name: "",
    balls: 0,
    maiden: 0,
    runs: 0,
    wickets: 0,
    economy: "0.00",
  },
  battingStrike: null,
  outPlayersList: [],
  currentInningsBalls: [],
  currentRunningOver: [],
  currentRunningOverNumber: {
    completeOvers: 0,
    completedBallsInCurrentOver: 0,
  },
  ballsPerOver: 6,
  currentInningsNumber: 1,
  battingTeamName: "",
  bowlingTeamName: "",
  battingTeamPlayers: {},
  bowlingTeamPlayers: {},
  currentInningsScore: 0,
  playerStats: {},
  maxBallsPerOver: undefined,
  playersBattingOrder: [],
  currentOverMaxBalls: 6,
  allInningsData: {
    firstInningsData: { overs: "0.0", score: 0, wickets: 0 },
    secondInningsData: {},
    thirdInningsData: {},
    fourthInningsData: {},
  },
  isUndoClicked: false,
  showMaxOversPopup: false,
  isChangeTossRequested: false,
  ignoreExtrasGoodBallType: undefined,
  ignoreExtrasLastOvers: undefined,
  ignoreWidesLastOvers: undefined,
  ignoreNoBallsLastOvers: undefined,
  isPlusOneBallClicked: false,
  isSuperOverClicked: false,
  superOverData: {
    inning1Balls: [],
    inning2Balls: [],
  },
  isBowlerRetired: false,
  showInnings3Under: "",
  showInnings4Under: "",
  isLocalDataStored: false,
  isContinueFirstInnings: false,
  isContinueSecondInnings: false,
  isSuperOverClickedAgain: false,
  firstInningsSuperOverBallsCount: 0,
  updatedBallsInServerClientIds: [],
  saveBallInServerLoading: false,
  selectedFixture: undefined,
  actionsData: {},
  deleteBallIds: [],
  actionsBeforeBall: [],
};

export const actionsInitialValues = {
  meta: {
    isLoading: false,
    error: "",
  },
  actionsData: {
    enablePitchMap: true,
    enableDirections: true,
    enableOnStrikePopup: true,
    wideAsGoodBall: false,
    noBallAsGoodBall: false,
    noballRuns: 1,
    wideBallRuns: 1,
    ballsPerOver: 6,
    maxBallsPerOver: undefined,
    ignoreExtrasLastOvers: undefined,
    ignoreWidesLastOvers: undefined,
    ignoreNoBallsLastOvers: undefined,
    ignoreExtrasGoodBallType: undefined,
  },
  isEndMatchClicked: false,
  isSecondInningsClicked: false,
  isThirdInningsClicked: false,
  isFourthInningsClicked: false,
  retireBowLerClicked: false,
  addRemoveType: "Add",
};

export const getLiveMatchInfoThunk = createGlAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
  }
>(SAVE_LIVE_MATCH_INFO, async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;
  // glDispatch(setClearData(continueScoringInitialValues));
  // glDispatch(clearActionsSliceData(actionsInitialValues));

  const response = await getApi(
    `/scoring/livescore/getLiveMatchInfo?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return response?.data;
});

export const getBallsThunk = createGlAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
  }
>(GET_BALLS, async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoring/livescore/getBalls?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return response?.data;
});

export const getPlayerStatsThunk = createGlAsyncThunk<
  any,
  { playerId: number; seriesType: string }
>(GET_STATS, async ({ playerId, seriesType }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/player/getStats?v=${VERSION_NO}&X-Auth-Token=${authToken}&playerId=${playerId}&seriesType=${seriesType}`
  );

  return response?.data;
});

export const saveBallsThunk = createGlAsyncThunk<
  any,
  {
    clubId: number;
    matchId: number;
    data: BallObject[];
    clearActionsBeforeBall?: boolean;
  }
>(
  SAVE_BALLS,
  async (
    { clubId, matchId, data, clearActionsBeforeBall = true },
    thunkAPI
  ) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await postApi(
      `/scoring/livescore/saveBalls?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`,
      data,
      get1SecondTimeoutFetchSignal()
    );

    return { ...(response?.data ?? {}), clearActionsBeforeBall };
  }
);

export const deleteBallThunk = createGlAsyncThunk<
  any,
  {
    clubId: number;
    data: number[];
    offlineController?: any;
    deletionAfterNetworkRestore?: boolean;
  }
>(
  DELETE_BALLS,
  async (
    { clubId, data, offlineController, deletionAfterNetworkRestore = false },
    thunkAPI
  ) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await postApi(
      `/scoring/livescore/deleteBalls?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`,
      data,
      get1SecondTimeoutFetchSignal()
    );

    const value = response?.data;

    if (value?.responseState && value?.data) {
      for (const id in value?.data) {
        if (value?.data[id]) {
          const msg = value?.data[id];
          if (msg == "1 Ball Deleted" || msg == "0 Ball Deleted") {
            // addActionsBeforeBallSave(
            //   deletionAfterNetworkRestore
            //     ? `clubId - ${clubId} , ${ACTION_LOGS.DELETE_BALLS_IN_SERVER_AFTER_NETWORK_RESTORE} - clientId : ${id}`
            //     : `clubId - ${clubId} , ${ACTION_LOGS.DELETE_BALLS_IN_SERVER} - clientId : ${id}`
            // );

            // remove object from array match by clientId
            offlineController?.removeDeletedBalls([Number(id)]);
          }
        }
      }
    }

    return { ...(response?.data ?? {}), id: data };
  }
);

export const endScoringThunk = createGlAsyncThunk<
  any,
  { clubId: number; matchId: number }
>(END_SCORING, async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoring/livescore/endScorerSession?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return response?.data;
});

export const getManOfTheMatchThunk = createGlAsyncThunk<
  any,
  { clubId: number; matchId: number }
>("getManOfTheMatchInfo", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoring/livescore/getManOfTheMatchInfo?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return response?.data;
});

export const updateManOfTheMatchThunk = createGlAsyncThunk<
  any,
  { clubId: number; matchId: number; playerId: number }
>("updateManOfTheMatch", async ({ clubId, matchId, playerId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoring/livescore/updateManOfTheMatch?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}&playerId=${playerId}`
  );

  return response?.data;
});

export const getDLInterruptionsThunk = createGlAsyncThunk<
  any,
  { clubId: number; matchId: number }
>("getDLInterruptions", async ({ clubId, matchId }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/scoring/livescore/getDLInterruptions?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}`
  );

  return response?.data;
});

export const saveDLInterruptionsThunk = createGlAsyncThunk<
  any,
  {
    clubId: number;
    data: {
      matchID?: number;
      inningNum?: number;
      action?: string;
      id?: number;
      interruptionAt?: string;
      ballClientId?: number;
      oversLost?: string;
    };
  }
>("saveDLInterruption", async ({ clubId, data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `/scoring/livescore/saveDLInterruption?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}`,
    data
  );

  return response?.data;
});

export const dlTargetInning1Thunk = createGlAsyncThunk<
  any,
  { clubId: number; matchId: number; t1FinalScore: number }
>(
  "dlTargetInning1Thunk",
  async ({ clubId, matchId, t1FinalScore }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/scoring/livescore/dlTargetInning1?v=${VERSION_NO}&X-Auth-Token=${authToken}&clubId=${clubId}&matchId=${matchId}&t1FinalScore=${t1FinalScore}`
    );

    return response?.data;
  }
);
