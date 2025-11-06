import { PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";

import { CountExtraBallsType } from "../../interfaces/commonInterfaces";
import {
  BallObject,
  Batsman,
  BattingStat,
  Bowler,
  BowlingStat,
  InningsDetails,
  MatchData,
  Meta,
  PlayersBattingOrder,
} from "../../interfaces/ScoringInterface";
import { triggerForceUpdateForCreateBall } from "../../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import { createGlSlice } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { CONTINUE_SCORING } from "../../utils/strings";
// import { MyMatch } from "./liveScoringSlice";

import {
  deleteBallThunk,
  getBallsThunk,
  getDLInterruptionsThunk,
  getLiveMatchInfoThunk,
  getPlayerStatsThunk,
  saveBallsThunk,
} from "../../api/thunks/continueScoringThunk";
// import { ActionsData } from "../../store/slices/actionsSlice";
// import {
//   deleteBallThunk,
//   getBallsThunk,
//   getDLInterruptionsThunk,
//   getLiveMatchInfoThunk,
//   saveBallsThunk,
// } from "../../api/thunks/continueScoringThunk";

const goodBallsArr = [
  "Good Ball",
  "Good Wide",
  "Bye",
  "Leg Bye",
  "Good No Ball Bye",
  "Good No Ball Leg Bye",
  "Good No Ball",
  "Good No Ball of Bat",
  "Bowler Count Ball",
];

const goodBallsBatsmanArr = [
  "Good Ball",
  "Good Wide",
  "No Ball",
  "No Ball of Bat",
  "Bye",
  "Leg Bye",
  "Good No Ball",
  "Good No Ball of Bat",
  "No Ball Leg Bye",
  "Good No Ball Leg Bye",
  "No Ball Bye",
  "Good No Ball Bye",
];

const goodBallsBowlerArr = [
  "Good Ball",
  "Good Wide",
  "Bye",
  "Leg Bye",
  "Good No Ball",
  "Good No Ball of Bat",
  "Good No Ball Bye",
  "Good No Ball Leg Bye",
  "Bowler Count Ball",
];

const goodBallsBowlerRunsArr = [
  "Good Ball",
  "Good Wide",
  "No Ball of Bat",
  "No Ball",
  "Wide",
  "Good No Ball",
  "Good No Ball of Bat",
  "Good No Ball Leg Bye",
  "Good No Ball Bye",
];

const goodBallsBowlerMaidensArr = [
  "Good Ball",
  "Wide",
  "No Ball Leg Bye",
  "Good No Ball Leg Bye",
  "No Ball Bye",
  "Good No Ball Bye",
  "No Ball of Bat",
  "Good No Ball of Bat",
];

const noBallsArray = [
  "Good No Ball Bye",
  "Good No Ball Leg Bye",
  "Good No Ball",
  "Good No Ball of Bat",
  "No Ball Bye",
  "No Ball Leg Bye",
  "No Ball",
  "No Ball of Bat",
];

export interface LeagueExtrasInfo {
  extrasAsGoodBalls: boolean;
  noBallAsGoodBalls: boolean;
  oversForExtraConfigToBeApplied: number;
  runsForNoBall: number;
  runsForWide: number;
  wideAsGoodBalls: boolean;
}

export interface BallsData {
  comments: any[];
  inning1Balls: BallObject[];
  inning2Balls: BallObject[];
  inning3Balls: BallObject[];
  inning4Balls: BallObject[];
}

export interface PlayerStats {
  battingStats?: BattingStat[];
  bowlingStats?: BowlingStat[];
  feildingStats?: any;
  playerOtherClubStats?: any;
}

export interface DLInterruptions {
  dlId: number;
  reducedOvers: number;
  interruptionAt: string;
  ballClientId: number;
}

export interface AllInningsDetails {
  firstInningsData: InningsDetails;
  secondInningsData: InningsDetails;
  thirdInningsData: InningsDetails;
  fourthInningsData: InningsDetails;
}

interface ContinueScoringValues {
  meta: Meta;
  liveMatchDetails?: MatchData;
  ballsData: BallsData;
  duplicateBallsData: BallsData;
  striker: Batsman;
  nonStriker: Batsman;
  bowler: Bowler;
  prevBowler: Bowler;
  battingStrike: number;
  outPlayersList: number[];
  currentInningsBalls: BallObject[];
  currentRunningOver: BallObject[];
  currentRunningOverNumber: {
    completeOvers: number;
    completedBallsInCurrentOver: number;
  };
  currentRunningOverAllBalls: BallObject[];
  ballsPerOver: number;
  maxBallsPerOver?: number;
  currentInningsNumber: number;
  battingTeamPlayers: { [key: string]: string };
  bowlingTeamPlayers: { [key: string]: string };
  currentInningsScore: number;
  playerStats?: PlayerStats;
  playersBattingOrder?: PlayersBattingOrder[];
  currentOverMaxBalls: number;
  allInningsData: AllInningsDetails;
  isUndoClicked: boolean;
  showMaxOversPopup: boolean;
  isChangeTossRequested: boolean;
  dlInterruptions?: DLInterruptions[];
  battingTeamName?: string;
  bowlingTeamName?: string;
  ignoreExtrasLastOvers?: number;
  ignoreExtrasGoodBallType?: CountExtraBallsType;
  ignoreWidesLastOvers?: number;
  ignoreNoBallsLastOvers?: number;
  isPlusOneBallClicked?: boolean;
  isSuperOverClicked?: boolean;
  superOverData?: { inning1Balls: BallObject[]; inning2Balls: BallObject[] };
  isBowlerRetired?: boolean;
  showInnings3Under?: string;
  showInnings4Under?: string;
  isLocalDataStored: boolean;
  isContinueFirstInnings: boolean;
  isContinueSecondInnings: boolean;
  isSuperOverClickedAgain: boolean;
  firstInningsSuperOverBallsCount: number;
  updatedBallsInServerClientIds?: number[];
  saveBallInServerLoading?: boolean;
  selectedFixture?: undefined;
  actionsData?: undefined;
  deleteBallIds?: number[];
  actionsBeforeBall?: string[];
  serverDeleteBallSuccessActions?: string[];
}

export const scroingInitialValues: ContinueScoringValues = {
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
  currentRunningOverAllBalls: [],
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

export const continueScoringSlice = createGlSlice({
  name: CONTINUE_SCORING,
  initialState: scroingInitialValues,

  reducers: {
    setCurrentInningsNumber: (state, action: PayloadAction<number>) => {
      set(state, "currentInningsNumber", action.payload);
    },
    setOutPlayersList: (state, action) => {
      set(state, "outPlayersList", action.payload);
    },
    setCurrentInningsBalls: (state, action: PayloadAction<BallObject[]>) => {
      set(state, "currentInningsBalls", action.payload);
    },
    setCurrentRunningOver: (state, action) => {
      set(state, "currentRunningOver", action.payload);
    },
    setCurrentRunningOverNumber: (state, action) => {
      set(state, "currentRunningOverNumber", action.payload);
    },
    setCurrentRunningOverAllBalls: (state, action) => {
      set(state, "currentRunningOverAllBalls", action.payload);
    },
    setStriker: (state, action) => {
      set(state, "striker", { ...state.striker, ...action.payload });
    },
    setNonStriker: (state, action) => {
      set(state, "nonStriker", { ...state.nonStriker, ...action.payload });
    },
    setBowler: (state, action) => {
      set(state, "bowler", action.payload);
    },
    setPrevBowler: (state, action) => {
      set(state, "prevBowler", action.payload);
    },
    setBattingStrike: (state, action) => {
      set(state, "battingStrike", action.payload);
    },
    setBattingTeamPlayers: (state, action) => {
      set(state, "battingTeamPlayers", action.payload);
    },
    setBowlingTeamPlayers: (state, action) => {
      set(state, "bowlingTeamPlayers", action.payload);
    },
    setCurrentInningsScore: (state, action: PayloadAction<number>) => {
      set(state, "currentInningsScore", action.payload);
    },
    setBallsPerOver: (state, action: PayloadAction<number>) => {
      set(state, "ballsPerOver", action.payload);
    },
    setPlayersBattingOrder: (
      state,
      action: PayloadAction<PlayersBattingOrder[]>
    ) => {
      set(state, "playersBattingOrder", action.payload);
    },
    setCurrentOverMaxBalls: (state, action: PayloadAction<number>) => {
      set(state, "currentOverMaxBalls", action.payload);
    },
    setAllInningsData: (state, action: PayloadAction<AllInningsDetails>) => {
      set(state, "allInningsData", action.payload);
    },
    setBallsData: (state, action: PayloadAction<BallsData>) => {
      set(state, "ballsData", action.payload);
    },
    updateInningState: (state, action: PayloadAction<{}>) => {
      const innings = [1, 2, 3, 4];

      innings?.map((inningsNumber) => {
        const data = state.ballsData?.[`inning${inningsNumber}Balls`];

        if (
          (inningsNumber === 1 && data?.length >= 0) ||
          (inningsNumber !== 1 && data?.length > 0)
        ) {
          const lastBallObject = data?.[data?.length - 1];
          let matchRunningOver = lastBallObject?.over;

          // Creating `currentOverArray` without `.filter()`
          const currentOverArray = [];
          if (data) {
            for (let i = 0; i < data.length; i++) {
              const item = data[i];
              if (
                item?.over === matchRunningOver &&
                item?.ballType !== "Auto Comment Ball"
              ) {
                currentOverArray.push(item);
              }
            }

            // Sorting `currentOverArray`
            currentOverArray.sort((a, b) => (a?.ball ?? 0) - (b?.ball ?? 0));
          }

          state.currentRunningOverNumber = {
            completeOvers: lastBallObject?.over,
            completedBallsInCurrentOver: lastBallObject?.ball,
          };

          state.currentRunningOver = currentOverArray;
          state.currentInningsBalls = data;
        }
      });
    },

    updateBallState: (
      state,
      action: PayloadAction<{
        clientIds: string[];
        clientIdBallId: Record<string, number>;
      }>
    ) => {
      const { clientIdBallId, clientIds } = action.payload;
      const innings = [1, 2, 3, 4];

      set(state, "meta", { isLoading: false });
      set(state, "saveBallInServerLoading", false);

      innings.forEach((inningsNumber) => {
        const ballsKey = `inning${inningsNumber}Balls`;
        const ballsData = state?.ballsData?.[ballsKey];

        if (!ballsData || ballsData.length === 0) return; // Return early if no data

        let isUpdated = false;
        const ballsDataMap = new Map<string, any>();

        // Convert to Map using a loop (avoiding unnecessary map calls)
        for (let i = 0; i < ballsData.length; i++) {
          const item = ballsData[i];
          if (item?.clientId) ballsDataMap.set(item.clientId.toString(), item);
        }

        // Update items if clientId exists in ballsData
        for (let i = 0; i < clientIds.length; i++) {
          const clientIdStr = clientIds[i].toString();
          const item = ballsDataMap.get(clientIdStr);
          if (item) {
            item.isSaved = true;
            item.ballId = clientIdBallId?.[clientIds[i]];
            isUpdated = true;
          }
        }

        if (isUpdated) {
          state.ballsData[ballsKey] = Array.from(ballsDataMap.values());
        }

        // Combine innings balls into a single array
        const allBalls = [
          ...state?.ballsData?.inning1Balls,
          ...state?.ballsData?.inning2Balls,
          ...state?.ballsData?.inning3Balls,
          ...state?.ballsData?.inning4Balls,
        ];

        // Extract updated IDs
        const ids: number[] = [];
        for (let i = 0; i < allBalls.length; i++) {
          if (allBalls[i].isSaved) {
            ids.push(allBalls[i].clientId);
          }
        }

        if (!state.updatedBallsInServerClientIds) {
          state.updatedBallsInServerClientIds = ids;
        } else {
          state.updatedBallsInServerClientIds.length = 0;
          state.updatedBallsInServerClientIds.push(...ids);
        }

        if (
          (inningsNumber === 1 && ballsData.length >= 0) ||
          (inningsNumber !== 1 && ballsData.length > 0)
        ) {
          const lastBallObject = ballsData[ballsData.length - 1];
          const matchRunningOver = lastBallObject?.over;

          const currentOverArray: any[] = [];
          for (let i = 0; i < ballsData.length; i++) {
            const item = ballsData[i];
            if (
              item?.over === matchRunningOver &&
              item?.ballType !== "Auto Comment Ball"
            ) {
              currentOverArray.push(item);
            }
          }

          // Sort using in-place sorting
          currentOverArray.sort((a, b) => (a.ball ?? 0) - (b.ball ?? 0));

          state.currentRunningOverNumber = {
            completeOvers: lastBallObject?.over,
            completedBallsInCurrentOver: lastBallObject?.ball,
          };

          state.currentRunningOver = currentOverArray;
          state.currentInningsBalls = ballsData;
        }
      });
    },

    setDuplicatesBallsData: (state, action: PayloadAction<BallsData>) => {
      set(state, "duplicateBallsData", action.payload);
    },
    setIsUndoClicked: (state, action: PayloadAction<boolean>) => {
      set(state, "isUndoClicked", action.payload);
    },
    setShowMaxOversPopup: (state, action: PayloadAction<boolean>) => {
      set(state, "showMaxOversPopup", action.payload);
    },
    setClearData: (state, action) => {
      set(state, "isSuperOverClicked", false);
      set(state, "isSuperOverClickedAgain", false);
      state = action.payload;
    },
    setChangeTossState: (state, action) => {
      set(state, "isChangeTossRequested", action.payload);
    },
    setBattingTeamName: (state, action) => {
      set(state, "battingTeamName", action.payload);
    },
    setBowlingTeamName: (state, action) => {
      set(state, "bowlingTeamName", action.payload);
    },
    setMaxBallsPerOver: (state, action) => {
      set(state, "maxBallsPerOver", action.payload);
    },
    setIsPlusOneBallClicked: (state, action: PayloadAction<boolean>) => {
      set(state, "isPlusOneBallClicked", action.payload);
    },
    setIsSuperOverClicked: (state, action: PayloadAction<boolean>) => {
      set(state, "isSuperOverClicked", action.payload);
    },
    setSuperOverData: (state, action) => {
      set(state, "superOverData", action.payload);
    },
    setIsBowlerRetired: (state, action: PayloadAction<boolean>) => {
      set(state, "isBowlerRetired", action.payload);
    },
    setShowInnings3Under: (state, action: PayloadAction<string>) => {
      set(state, "showInnings3Under", action.payload);
    },
    setShowInnings4Under: (state, action: PayloadAction<string>) => {
      set(state, "showInnings4Under", action.payload);
    },
    setIsLocalDataStored: (state, action: PayloadAction<boolean>) => {
      set(state, "isLocalDataStored", action.payload);
    },
    setIsContinueFirstInnings: (state, action: PayloadAction<boolean>) => {
      set(state, "isContinueFirstInnings", action.payload);
    },
    setIsContinueSecondInnings: (state, action: PayloadAction<boolean>) => {
      set(state, "isContinueSecondInnings", action.payload);
    },
    setIsSuperOverClickedAgain: (state, action: PayloadAction<boolean>) => {
      set(state, "isSuperOverClickedAgain", action.payload);
    },
    setFirstInningsSuperOverBallsCount: (
      state,
      action: PayloadAction<number>
    ) => {
      set(state, "firstInningsSuperOverBallsCount", action.payload);
    },
    setupdatedBallsInServerClientIds: (
      state,
      action: PayloadAction<number[]>
    ) => {
      if (!state.updatedBallsInServerClientIds) {
        state.updatedBallsInServerClientIds = action.payload;
        return;
      }

      // Highly optimized array update without reallocation
      state.updatedBallsInServerClientIds.splice(
        0,
        state.updatedBallsInServerClientIds.length,
        ...action.payload
      );
    },

    setSaveBallInServerLoading: (state, action: PayloadAction<boolean>) => {
      set(state, "meta", { isLoading: action.payload });
      set(state, "saveBallInServerLoading", action.payload);
    },
    setSelectedFixtureInStore: (state, action) => {
      set(state, "selectedFixture", action.payload);
    },
    clearLiveMatchDetails: (state, action) => {
      set(state, "liveMatchDetails", {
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
      });
    },
    clearDataContinueScoringData: (state, action) => {
      set(state, "isSuperOverClicked", false);
      set(state, "isContinueFirstInnings", false);
      set(state, "isSuperOverClickedAgain", false);
      state = scroingInitialValues;
    },
    setMaxBallsAndBallsPerOver: (
      state,
      action: PayloadAction<{
        currentOverMaxBalls: number;
        ballsPerOver: number;
      }>
    ) => {
      const { ballsPerOver, currentOverMaxBalls } = action.payload;
      set(state, "currentOverMaxBalls", currentOverMaxBalls);
      set(state, "ballsPerOver", ballsPerOver);
    },
    setStateAfterBowlerSelection: (
      state,
      action: PayloadAction<{
        isBolwerMaxOvers: boolean;
        bowler: Bowler;
        strikeChangeCondition: boolean;
      }>
    ) => {
      const {
        isBolwerMaxOvers,
        bowler: bolwerData,
        strikeChangeCondition,
      } = action.payload;
      const {
        isSuperOverClicked,
        currentInningsNumber,
        ballsData,
        currentInningsBalls,
        liveMatchDetails: matchData,
        striker,
        nonStriker,
        isBowlerRetired,
        bowler,
        ballsPerOver,
      } = state;

      if (
        isBolwerMaxOvers &&
        matchData?.seriesType !== "Test" &&
        !isSuperOverClicked
      ) {
        set(state, "showMaxOversPopup", true);
      } else {
        if (strikeChangeCondition) {
          set(state, "striker", { ...state.striker, ...(nonStriker ?? {}) });
          set(state, "nonStriker", { ...state.nonStriker, ...(striker ?? {}) });
        }

        set(state, "isPlusOneBallClicked", false);
        !state?.isBowlerRetired && set(state, "currentRunningOver", []);
        set(state, "prevBowler", bowler);
        set(state, "currentOverMaxBalls", ballsPerOver);
        set(state, "bowler", bolwerData);
        set(state, "isBowlerRetired", false);
      }
    },
    setDeleteBallIds: (state, action) => {
      set(state, "deleteBallIds", [
        ...(state.deleteBallIds ?? []),
        ...(action.payload ?? []),
      ]);
    },
    setActionsBeforeBall: (state, action: PayloadAction<string>) => {
      state.actionsBeforeBall = [
        ...(state?.actionsBeforeBall ?? []),
        action.payload,
      ];
    },
    clearActionsBeforeBall: (state, action) => {
      state.actionsBeforeBall = [];
    },
  },

  extraReducers(builder) {
    // const {
    //   getBallsThunk,
    //   saveBallsThunk,
    //   getLiveMatchInfoThunk,
    //   getPlayerStatsThunk,
    //   deleteBallThunk,
    //   getDLInterruptionsThunk,
    // } = require("../../api/thunks/continueScoringThunk.ts");

    // if (
    //   getBallsThunk &&
    //   saveBallsThunk &&
    //   getLiveMatchInfoThunk &&
    //   getPlayerStatsThunk &&
    //   deleteBallThunk &&
    //   getDLInterruptionsThunk
    // ) {
    builder

      .addCase(getLiveMatchInfoThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        getLiveMatchInfoThunk.fulfilled,
        (state, action: PayloadAction<{ data: MatchData }>) => {
          set(state, "liveMatchDetails", action.payload?.data);
          set(state, "meta", { isLoading: false, status: "success" });
        }
      )
      .addCase(getLiveMatchInfoThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getBallsThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        getBallsThunk.fulfilled,
        (state, action: PayloadAction<{ data: BallsData }>) => {
          set(state, "ballsData", action.payload?.data);
          set(state, "duplicateBallsData", action.payload?.data);
          set(state, "meta", { isLoading: false, status: "success" });
        }
      )
      .addCase(getBallsThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getPlayerStatsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
        triggerForceUpdateForCreateBall();
      })
      .addCase(getPlayerStatsThunk.fulfilled, (state, action) => {
        set(state, "playerStats", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getPlayerStatsThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(saveBallsThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
        triggerForceUpdateForCreateBall();
      })
      .addCase(saveBallsThunk.fulfilled, (state, action) => {
        set(state, "meta", { isLoading: false, status: "success" });
        set(state, "saveBallInServerLoading", false);
        action?.payload?.clearActionsBeforeBall &&
          set(state, "actionsBeforeBall", []);

        const response = action?.payload;

        if (response?.responseState && response?.data) {
          const clientIds = Object.keys(response.data);

          const clientIdBallId = response.data;

          const innings = [1, 2, 3, 4];

          innings.forEach((inningsNumber) => {
            const ballsKey = `inning${inningsNumber}Balls`;
            const ballsData = state?.ballsData?.[ballsKey];

            if (!ballsData || ballsData.length === 0) return; // Return early if no data

            let isUpdated = false;
            const ballsDataMap = new Map<string, any>();

            // Convert to Map using a loop (avoiding unnecessary map calls)
            for (let i = 0; i < ballsData.length; i++) {
              const item = ballsData[i];
              if (item?.clientId)
                ballsDataMap.set(item.clientId.toString(), item);
            }

            // Update items if clientId exists in ballsData
            for (let i = 0; i < clientIds.length; i++) {
              const clientIdStr = clientIds[i].toString();
              const item = ballsDataMap.get(clientIdStr);
              if (item) {
                item.isSaved = true;
                item.ballId = clientIdBallId?.[clientIds[i]];
                isUpdated = true;
              }
            }

            if (isUpdated) {
              state.ballsData[ballsKey] = Array.from(ballsDataMap.values());
            }

            // Combine innings balls into a single array
            const allBalls = [
              ...state?.ballsData?.inning1Balls,
              ...state?.ballsData?.inning2Balls,
              ...state?.ballsData?.inning3Balls,
              ...state?.ballsData?.inning4Balls,
            ];

            // Extract updated IDs
            const ids: number[] = [];
            for (let i = 0; i < allBalls.length; i++) {
              if (allBalls[i].isSaved) {
                ids.push(allBalls[i].clientId);
              }
            }

            if (!state.updatedBallsInServerClientIds) {
              state.updatedBallsInServerClientIds = ids;
            } else {
              state.updatedBallsInServerClientIds.length = 0;
              state.updatedBallsInServerClientIds.push(...ids);
            }

            if (
              (inningsNumber === 1 && ballsData.length >= 0) ||
              (inningsNumber !== 1 && ballsData.length > 0)
            ) {
              const lastBallObject = ballsData[ballsData.length - 1];
              const matchRunningOver = lastBallObject?.over;

              const currentOverArray: any[] = [];
              for (let i = 0; i < ballsData.length; i++) {
                const item = ballsData[i];
                if (
                  item?.over === matchRunningOver &&
                  item?.ballType !== "Auto Comment Ball"
                ) {
                  currentOverArray.push(item);
                }
              }

              // Sort using in-place sorting
              currentOverArray.sort((a, b) => (a.ball ?? 0) - (b.ball ?? 0));

              state.currentRunningOverNumber = {
                completeOvers: lastBallObject?.over,
                completedBallsInCurrentOver: lastBallObject?.ball,
              };

              state.currentRunningOver = currentOverArray;
              state.currentInningsBalls = ballsData;
            }
          });
        }
      })
      .addCase(saveBallsThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
        triggerForceUpdateForCreateBall();
      })

      .addCase(deleteBallThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
        triggerForceUpdateForCreateBall();
      })
      .addCase(deleteBallThunk.fulfilled, (state, action) => {
        set(state, "meta", { isLoading: false, status: "success" });
        triggerForceUpdateForCreateBall();
      })
      .addCase(deleteBallThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
        set(state, "isUndoClicked", false);
        triggerForceUpdateForCreateBall();
      })

      .addCase(getDLInterruptionsThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getDLInterruptionsThunk.fulfilled, (state, action) => {
        set(state, "dlInterruptions", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getDLInterruptionsThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {
  setStriker,
  setNonStriker,
  setBowler,
  setPrevBowler,
  setBattingStrike,
  setOutPlayersList,
  setCurrentInningsBalls,
  setCurrentRunningOver,
  setCurrentRunningOverAllBalls,
  setCurrentRunningOverNumber,
  setCurrentInningsNumber,
  setBattingTeamPlayers,
  setBowlingTeamPlayers,
  setCurrentInningsScore,
  setBallsPerOver,
  setDuplicatesBallsData,
  setPlayersBattingOrder,
  setCurrentOverMaxBalls,
  setAllInningsData,
  setBallsData,
  setIsUndoClicked,
  setShowMaxOversPopup,
  setClearData,
  setChangeTossState,
  setBattingTeamName,
  setBowlingTeamName,
  setMaxBallsPerOver,
  setIsPlusOneBallClicked,
  setIsSuperOverClicked,
  setSuperOverData,
  setIsBowlerRetired,
  setShowInnings3Under,
  setShowInnings4Under,
  setIsLocalDataStored,
  setIsContinueFirstInnings,
  setIsContinueSecondInnings,
  setIsSuperOverClickedAgain,
  setFirstInningsSuperOverBallsCount,
  setupdatedBallsInServerClientIds,
  setSaveBallInServerLoading,
  setSelectedFixtureInStore,
  updateBallState,
  updateInningState,
  clearLiveMatchDetails,
  clearDataContinueScoringData,
  setMaxBallsAndBallsPerOver,
  setStateAfterBowlerSelection,
  setDeleteBallIds,
  setActionsBeforeBall,
  clearActionsBeforeBall,
} = continueScoringSlice.actions;

export default continueScoringSlice.reducer;
