import { getChartDataSetsThunk } from "../api/thunks/analyticsThunk";
import {
  getBallByBallThunk,
  getBoundryPercentagePerBallThunk,
  getGalleryImagesThunk,
  getMatchHeadersInfoThunk,
  getMatchInfoThunk,
  getMatchResultsAtGroundThunk,
  getOutTypesBreakdownThunk,
  getPlayersToWatchOutThunk,
  getPreviousEncountersThunk,
  getRecentFormsThunk,
  getScoreCardSummaryThunk,
  getScoreCardThunk,
} from "../api/thunks/scoreCardsThunk";
import { formulaOverToBalls } from "../screens/ScoreCardLiveScreen/ScoreCard.helpers";
import { getMatchScorecardData } from "../screens/ScoreCardScreen/ScoreCardScreen.helpers";

import { setIsRefreshing } from "../store/slices/myMatchesSlice";
import store, { dispatch } from "../store/store";

export class ScoreCardController {
  constructor() {}

  getReduxData() {
    const totalState = store.getState();

    const matchId = totalState.myMatches?.selectedMatch?.matchId;
    const selectedMatch = totalState.myMatches?.selectedMatch;
    const scorecardSelectedTab = totalState.myMatches.scorecardSelectedTab;

    return {
      selectedMatch,
      scorecardSelectedTab,
      matchInfo: getMatchScorecardData({ matchId, key: "matchInfo" }),
      matchInfoHeaders: getMatchScorecardData({
        matchId,
        key: "matchInfoHeaders",
      }),
    };
  }

  getTeamNameByPlayerId(playerId: number): string | null {
    const matchInfo = this.getReduxData().matchInfo;

    if (
      matchInfo?.team1Players?.find(
        (player: any) => player?.playerID === playerId
      )
    ) {
      return matchInfo?.teamOneName;
    }

    if (
      matchInfo?.team2Players?.find(
        (player: any) => player?.playerID === playerId
      )
    ) {
      return matchInfo?.teamTwoName;
    }

    return null;
  }

  formulaOver(balls: any): any {
    if (!balls || balls == 0) {
      return "0.0";
    }

    let retVal = "";
    retVal += Math.floor(balls / 6);
    retVal += "." + (balls % 6);

    return retVal;
  }

  displayInning2Target(ballByBall: any) {
    const { matchInfo, matchInfoHeaders } = this.getReduxData();

    let inning2Target;

    if (matchInfoHeaders?.isDls) {
      inning2Target =
        matchInfoHeaders.t2Target - matchInfoHeaders?.innings2Total?.runs + " ";
      inning2Target += "runs in ";
      let t2Balls = formulaOverToBalls(
        matchInfoHeaders?.innings2Total?.overs as string
      );
      if (matchInfo?.seriesType == "100b") {
        inning2Target += matchInfoHeaders?.t2RevisedOvers - t2Balls + " balls ";
      } else {
        inning2Target +=
          this.formulaOver(matchInfoHeaders?.t2RevisedOvers - t2Balls) +
          " overs ";
      }
    } else {
      inning2Target =
        Math.max(
          0,
          ballByBall?.innings1Balls?.runs - ballByBall?.innings2Balls?.runs + 1
        ) + " ";
      inning2Target += "runs in ";
      if (matchInfo?.seriesType == "100b") {
        inning2Target +=
          matchInfoHeaders?.matchOvers * 5 -
          formulaOverToBalls(ballByBall?.innings2Balls?.overs) +
          " balls ";
      } else {
        inning2Target +=
          this.formulaOver(
            matchInfoHeaders?.matchOvers * 6 -
              formulaOverToBalls(ballByBall?.innings2Balls?.overs)
          ) + " overs ";
      }
    }
    if (matchInfo?.team2Players) {
      // getting error .length of undefined, to fix added if condition
      if (matchInfo?.team2Players?.length > 11) {
        inning2Target +=
          11 - matchInfoHeaders?.innings2Total?.wickets - 1 + " wkts";
      } else {
        inning2Target +=
          matchInfo?.team2Players?.length -
          matchInfoHeaders?.innings2Total?.wickets -
          1 +
          " wkts";
      }
    }

    return inning2Target;
  }

  async refreshScorecard() {
    const { selectedMatch, matchInfo, scorecardSelectedTab } =
      this.getReduxData();
    const clubId = Number(selectedMatch?.clubId);
    const matchId = Number(selectedMatch?.matchId);
    const fixtureId = Number(matchInfo?.fixtureId);

    dispatch(setIsRefreshing(true));

    // Common headers info for all tabs
    await dispatch(getMatchHeadersInfoThunk({ clubId, matchId }));

    // Tab-specific API calls
    switch (scorecardSelectedTab) {
      case 0: // Info screen
        await Promise.all([
          dispatch(getMatchInfoThunk({ clubId, matchId })),
          dispatch(getRecentFormsThunk({ clubId, fixtureId })),
          dispatch(getPreviousEncountersThunk({ clubId, fixtureId })),
          dispatch(getPlayersToWatchOutThunk({ clubId, fixtureId })),
          dispatch(getMatchResultsAtGroundThunk({ clubId, fixtureId })),
        ]);
        break;

      case 1: // Summary screen
        await dispatch(getScoreCardSummaryThunk({ clubId, matchId }));
        break;

      case 2: // Live screen
        await dispatch(getBallByBallThunk({ clubId, matchId }));
        break;

      case 3: // Scorecard screen
        await dispatch(getScoreCardThunk({ clubId, matchId }));
        break;

      case 4: // Analytics
        await Promise.all([
          dispatch(getChartDataSetsThunk({ clubId, matchId })),
          dispatch(getOutTypesBreakdownThunk({ clubId, matchId })),
          dispatch(getBoundryPercentagePerBallThunk({ clubId, matchId })),
        ]);
        break;

      case 5: // MVP
        // No additional API calls needed
        break;

      case 6: // Gallery
        await dispatch(getGalleryImagesThunk({ clubId, matchId }));
        break;
    }

    dispatch(setIsRefreshing(false));
  }
}
