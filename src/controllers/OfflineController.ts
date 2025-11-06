import { BallsData, setBallsData } from "../store/slices/continueScoringSlice";
import { inningsKeys } from "../utils/constants";
import { getStoredValueForKey, storeValueForKey } from "../utils/LocalStorage";
import {
  getGlReduxState,
  glDispatch,
} from "../utils/perf-improvement/gl-redux/gl-redux";

/**
 * Expects
 * - a game controller that implements IOfflineableController and
 * - a settings controller that implements IOfflineableController
 */
export class OfflineController {
  /**
   * For now, passing in game and settings controllers
   *
   * This approach can be extended to support any number of controllers that follow/implement IOfflineableController
   *
   * //TODO Priority can be added too for each controller data to decide the sync order
   */
  // offlineableGameController: IOfflineableController,
  // settingsController: IOfflineableController,

  //   constructor() {
  //     super();
  //   }

  getReduxData() {
    // const totalState = store.getState();
    // Swap with glRedux state
    const totalState = getGlReduxState();

    const matchData = totalState.continueScoring.liveMatchDetails;
    const ballsData = totalState.continueScoring.ballsData;
    const ballsPerOver = totalState.continueScoring.ballsPerOver;
    const battingStrike = totalState.continueScoring.battingStrike;
    const battingTeamPlayers = totalState.continueScoring.battingTeamPlayers;
    const bowlingTeamPlayers = totalState.continueScoring.bowlingTeamPlayers;
    const striker = totalState.continueScoring.striker;
    const nonStriker = totalState.continueScoring.nonStriker;
    const bowler = totalState.continueScoring.bowler;
    const prevBowler = totalState.continueScoring.prevBowler;
    const inningsNumber = totalState.continueScoring.currentInningsNumber;
    const currentOverNumber =
      totalState.continueScoring.currentRunningOverNumber;
    const currentRunningOver = totalState.continueScoring.currentRunningOver;
    const currentInningsBalls = totalState.continueScoring.currentInningsBalls;
    const matchInningsData = totalState.continueScoring.allInningsData;
    const currentInningScore = totalState.continueScoring.currentInningsScore;
    const outPlayersList = totalState.continueScoring.outPlayersList;
    const selectedMatchDetails = totalState.liveScoring.selectedClub;
    const playerStats = totalState.continueScoring.playerStats;
    const noballRuns = Number(
      totalState?.actions?.actionsData?.noballRuns ?? 1
    );
    const maxBallsPerOver =
      Number(totalState?.actions?.actionsData?.maxBallsPerOver) ?? 6;
    const selectedFixtureDetails =
      totalState.liveScoring.selectedFixtureDetails;

    return {
      matchData,
      ballsData,
      ballsPerOver,
      battingStrike,
      battingTeamPlayers,
      bowlingTeamPlayers,
      striker,
      nonStriker,
      bowler,
      inningsNumber,
      currentOverNumber,
      currentRunningOver,
      currentInningsBalls,
      matchInningsData,
      currentInningScore,
      outPlayersList,
      selectedMatchDetails,
      playerStats,
      prevBowler,
      noballRuns,
      maxBallsPerOver,
      selectedFixtureDetails,
    };
  }

  getSavedBallsLocalStorageKey() {
    return `match-${this.getReduxData().selectedFixtureDetails?.clubId}-${
      this.getReduxData().selectedFixtureDetails?.matchId
    }save-balls`;
  }

  getStoreDeletedBallKey() {
    return `match-${this.getReduxData().selectedFixtureDetails?.clubId}-${
      this.getReduxData().selectedFixtureDetails?.matchId
    }deleted-balls`;
  }

  getSavedBalls() {
    return getStoredValueForKey(this.getSavedBallsLocalStorageKey());
  }

  getDeletedBalls() {
    return getStoredValueForKey(this.getStoreDeletedBallKey());
  }

  removeDeletedBalls(ballIds: number[]) {
    const ids = this.getDeletedBalls();
    const updatedIds = ids?.filter((id: number) => !ballIds.includes(id));
    storeValueForKey(this.getStoreDeletedBallKey(), JSON.stringify(updatedIds));
  }

  storeDeletedBall(ballIds: number[]) {
    storeValueForKey(
      this.getStoreDeletedBallKey(),
      JSON.stringify([
        ...(new Set([...(this.getDeletedBalls() ?? []), ...(ballIds ?? [])]) ??
          []),
      ])
    );
  }

  storeBallsInLocalStorage(data?: BallsData) {
    storeValueForKey(
      this.getSavedBallsLocalStorageKey(),
      JSON.stringify({
        ...(data ?? this.getReduxData().ballsData),
        matchId: this.getReduxData().selectedFixtureDetails?.matchId,
        clubId: this.getReduxData().selectedFixtureDetails?.clubId,
        isComplete: this.getReduxData().matchData?.isComplete,
        matchDate: this.getReduxData().selectedFixtureDetails?.date,
        teamOneId: this.getReduxData().matchData?.teamOne,
        teamOneName: this.getReduxData().matchData?.teamOneName,
        teamTwoId: this.getReduxData().matchData?.teamTwo,
        teamTwoName: this.getReduxData().matchData?.teamTwoName,
      })
    );
  }

  async deleteBallFromInnings({ inningsKey, clientId }) {
    const data = await this.getSavedBalls();
    if (data) {
      const updatedData = {
        ...data,
        [inningsKey]: data?.[inningsKey]?.filter(
          (item) => item?.clientId !== clientId
        ),
      };
      storeValueForKey(
        this.getSavedBallsLocalStorageKey(),
        JSON.stringify(updatedData)
      );
    }
  }

  async getUnSavedBalls() {
    const data = await this.getSavedBalls();
    const unSavedBalls = [];

    if (data) {
      inningsKeys?.map((key) => {
        data[key]?.map((inning) => {
          if (!inning?.isSaved) unSavedBalls.push(inning);
        });
      });
    }

    return unSavedBalls;
  }

  async checkIsServerAhead() {
    const ballsData = this.getReduxData().ballsData;
    const ballsDataFromLocalStorage = await this.getSavedBalls();
    let isServerDataAhead = false;

    if (ballsData && ballsDataFromLocalStorage) {
      inningsKeys?.map((key) => {
        if (
          ballsData?.[key]?.length > ballsDataFromLocalStorage?.[key]?.length
        ) {
          isServerDataAhead = true;
          return;
        }
      });
    }

    return isServerDataAhead;
  }

  async deleteUnSavedBalls(clientIds) {
    const data = await this.getSavedBalls();
    let modifiedData = { ...data };
    if (data) {
      inningsKeys?.map((key) => {
        modifiedData[key] = data[key]?.filter(
          (ball) => !clientIds?.includes(ball?.clientId)
        );
      });
    }
    storeValueForKey(
      this.getSavedBallsLocalStorageKey(),
      JSON.stringify(modifiedData)
    );
    glDispatch(setBallsData(modifiedData));
  }

  hasPendingItemsSync() {}

  /** Returns whether this controller has any pending items sync */
  // hasPendingItemsSync (IOfflineableController) {

  // },

  /**
   * Updates the list of offline items in the offline controller from game/settings controllers
   */
  updatePendingItemsSync(IOfflineableController) {}

  /**
   * 1. Calls offlineableGameController.getOfflineDataAndActions
   * 2. Performs syncItem/syncItems based on the data type (i.e. if Array syncItems, else syncItem)
   */
  startOrResumePendingItemsSync() {}

  pauseSyncPendingItems() {}
}
