import { unwrapResult } from "@reduxjs/toolkit";
import { Share } from "react-native";
import { MMKV } from "../../App";
import {
  deleteBallThunk,
  getBallsThunk,
  saveBallsThunk,
} from "../api/thunks/continueScoringThunk";
import { BallObject } from "../interfaces/ScoringInterface";
import { MatchData } from "../screens/LocalStorageScreen/LocalStorageScreen.interface";
import { setSessionExpired } from "../store/slices/LoginSlice";
import {
  setError,
  setErrorTitle,
  setIsErrorModalOpen,
} from "../store/slices/errorSlice";
import {
  setMatchData,
  setMatchExists,
  setNoNetwork,
} from "../store/slices/localStorageSlice";
import store, { dispatch } from "../store/store";
import { getStoredValueForKey, storeValueForKey } from "../utils/LocalStorage";
import { triggerForceUpdateForCreateBall } from "../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import { glDispatch, glUnwrapResult } from "../utils/perf-improvement/gl-redux/gl-redux";
import {
  ALL_BALLS_UPLOADED,
  AUTH,
  BALLS_UPLOADED,
  DATA_UPDATED_SUCCESSFULLY,
  NO_FIXTURE_WITH_ID,
  OFFLINE_BALLS_MESSAGE,
  OOPS,
  SCORER_UPLOADED,
} from "../utils/strings";

export class LocalStorageController {
  constructor() { }

  getReduxData() {
    const totalState = store.getState();

    const matchData = totalState.localStorage.matchData;
    const matchExists = totalState.localStorage.matchExists;
    const noNetwork = totalState.netInfo.isConnected;

    return {
      matchData,
      matchExists,
      noNetwork,
    };
  }

  async getLocalStorage() {
    let localMatches: Record<string, any> = {};
    let firstRecordFetched = false;

    try {
      const keys = await MMKV.indexer.getKeys();

      for (const key of keys) {
        if (key.includes("match") && !key.includes("deleted-balls")) {
          const matchData = await getStoredValueForKey(key); // use getNumber/getBuffer if needed

          const isEmptyObject =
            typeof matchData === "object" &&
            !Array.isArray(matchData) &&
            Object.keys(matchData).length === 0;

          if (
            matchData &&
            !(Array.isArray(matchData) && matchData.length === 0) &&
            !isEmptyObject
          ) {
            localMatches[key] = matchData;

            if (!firstRecordFetched) {
              this.getMatchDetails(matchData);
              firstRecordFetched = true;
            }
          }
        }
      }

      return localMatches;
    } catch (error) {
      console.error("Error getting local storage:", error);
      return {};
    }
  }

  getMatchDetails(match: MatchData) {
    dispatch(setMatchExists(false));
    dispatch(setMatchData(match));

    // set match details

    const ballsData = {
      comments: match?.comments,
      inning1Balls: match?.inning1Balls,
      inning2Balls: match?.inning2Balls,
      inning3Balls: match?.inning3Balls,
      inning4Balls: match?.inning4Balls,
    };

    const unsavedBalls = this.getUnsavedBalls(ballsData);
    if (unsavedBalls && unsavedBalls.length > 0) {
      let unsavedBallsMessage = OFFLINE_BALLS_MESSAGE;
    } else {
      let unsavedBallsMessage = "";
    }
    // get balls list
    this.getBallsData();
  }

  async getBallsData(callback?: any) {
    const matchData = this.getReduxData().matchData;

    const response = glUnwrapResult(
      await glDispatch(
        getBallsThunk({
          clubId: matchData?.clubId,
          matchId: matchData?.matchId,
        })
      )
    );

    if (response?.responseState && !!response?.data) {
      dispatch(setMatchExists(true));
      if (callback) {
        callback(true);
      }
    } else {
      dispatch(setMatchExists(false));
      if (callback) {
        callback(false);
      }
    }
  }

  async uploadData() {
    const authToken = await getStoredValueForKey(AUTH);

    if (this.getReduxData().matchExists) {
      if (authToken) {
        this.saveBalls();
      } else {
        // this.showLoginAlert();

        dispatch(setSessionExpired(true));
      }
    } else if (this.getReduxData().noNetwork) {
      this.getBallsData((isSuccess) => {
        if (isSuccess) {
          if (authToken) {
            this.saveBalls();
          } else {
            dispatch(setSessionExpired(true));
          }
        }
      });
    } else {
      dispatch(setError(NO_FIXTURE_WITH_ID));
      dispatch(setErrorTitle(OOPS));
      dispatch(setIsErrorModalOpen(true));
    }
  }

  async saveBalls(callback?) {
    // store this ball-data in local storage too

    const keys = await MMKV.indexer.getKeys();

    const { matchData } = this.getReduxData();

    let localStorageKey =
      "match-" + matchData?.clubId + "-" + matchData?.matchId;

    storeValueForKey(localStorageKey + "save-balls", JSON.stringify(matchData));

    const ballsData = {
      comments: matchData?.comments,
      inning1Balls: matchData?.inning1Balls,
      inning2Balls: matchData?.inning2Balls,
      inning3Balls: matchData?.inning3Balls,
      inning4Balls: matchData?.inning4Balls,
    };

    // find unsaved balls and save it to server
    const unsavedBalls = this.getUnsavedBalls(ballsData);

    if (unsavedBalls && unsavedBalls.length) {
      // call save ball API to save ball details

      const response = glUnwrapResult(
        await glDispatch(
          saveBallsThunk({
            clubId: matchData?.clubId,
            matchId: matchData?.matchId,
            data: unsavedBalls,
          }, {
            // Send this param to ensure that glRedux dispatches full response and not .data to the fulfilled actions
            sendFullResponseInFulfilledAction: true
          })
        )
      );

      if (response?.responseState && !!response?.data) {
        const clientIds = Object.keys(response?.data);
        // mark isSaved true for all saved balls
        // iterate all 4 inning balls to update isSaved:true

        const updateBall = (ball) => {
          const clientId = ball?.clientId?.toString();
          if (clientId && clientIds.includes(clientId)) {
            return {
              ...ball,
              ballId: response.data[clientId],
              isSaved: true,
            };
          }
          return ball;
        };

        ballsData.inning1Balls = ballsData.inning1Balls.map(updateBall);
        ballsData.inning2Balls = ballsData.inning2Balls.map(updateBall);
        ballsData.inning3Balls = ballsData.inning3Balls.map(updateBall);
        ballsData.inning4Balls = ballsData.inning4Balls.map(updateBall);

        // update this ball-data in local storage too
        const storeBallsData = {
          clubId: matchData.clubId,
          matchId: matchData.matchId,
          matchDate: matchData.matchDate,
          teamOneId: matchData.teamOneId,
          teamOneName: matchData.teamOneName,
          teamTwoId: matchData.teamTwoId,
          teamTwoName: matchData.teamTwoName,
          ...ballsData,
        };

        dispatch(setMatchData(storeBallsData));
        storeValueForKey(
          localStorageKey + "save-balls",
          JSON.stringify(storeBallsData)
        );

        dispatch(setError(DATA_UPDATED_SUCCESSFULLY));
        dispatch(setErrorTitle(SCORER_UPLOADED));
        dispatch(setIsErrorModalOpen(true));

        console.log("Balls uploaded successfully!!");

        // call callback - balls are stored
        if (callback) {
          callback(true);
        }
      } else {
        console.log("Failed to call API");

        // call callback - balls are stored
        if (callback) {
          callback(false);
        }
      }
    } else {
      dispatch(setError(ALL_BALLS_UPLOADED));
      dispatch(setErrorTitle(BALLS_UPLOADED));
      dispatch(setIsErrorModalOpen(true));
    }

    const deletedBalls = await getStoredValueForKey(
      localStorageKey + "delete-balls"
    );
    if (deletedBalls && deletedBalls.length > 0) {
      this.deleteBallsFromServer(deletedBalls);
    }
  }

  async deleteBallsFromServer(deletedBalls: any) {
    // call save ball API to save ball details

    const { matchData } = this.getReduxData();

    const response = await glUnwrapResult(
      await glDispatch(
        deleteBallThunk({ clubId: matchData?.clubId, data: deletedBalls })
      )
    );

    if (response.responseState && response.data) {
      console.log("response", response);
    } else {
      console.log("Failed to call API");
    }

    triggerForceUpdateForCreateBall();
  }

  getUnsavedBalls(ballsData) {
    let unsavedBalls: BallObject[] = [];
    // check if inning4Balls have any data
    if (ballsData?.inning4Balls && ballsData.inning4Balls.length > 0) {
      // find objects of balls having isSaved equal to false
      const arr = ballsData.inning4Balls.filter((o) => o.isSaved == false);
      if (Array.isArray(arr)) {
        // merge two arrays
        unsavedBalls = [...unsavedBalls, ...arr];
      } else {
        // push an object to array
        unsavedBalls.push(arr);
      }
    }
    if (ballsData?.inning3Balls && ballsData.inning3Balls.length > 0) {
      // find objects of balls having isSaved equal to false
      const arr = ballsData.inning3Balls.filter((o) => o.isSaved == false);
      if (Array.isArray(arr)) {
        // merge two arrays
        unsavedBalls = [...unsavedBalls, ...arr];
      } else {
        // push an object to array
        unsavedBalls.push(arr);
      }
    }
    if (ballsData?.inning2Balls && ballsData.inning2Balls.length > 0) {
      // find objects of balls having isSaved equal to false
      const arr = ballsData.inning2Balls.filter((o) => o.isSaved == false);
      if (Array.isArray(arr)) {
        // merge two arrays
        unsavedBalls = [...unsavedBalls, ...arr];
      } else {
        // push an object to array
        unsavedBalls.push(arr);
      }
    }
    if (ballsData?.inning1Balls && ballsData.inning1Balls.length > 0) {
      // find objects of balls having isSaved equal to false
      const arr = ballsData.inning1Balls.filter((o) => o.isSaved == false);
      if (Array.isArray(arr)) {
        // merge two arrays
        unsavedBalls = [...unsavedBalls, ...arr];
      } else {
        // push an object to array
        unsavedBalls.push(arr);
      }
    }
    return unsavedBalls;
  }

  async shareData({ matchData }: { matchData: MatchData }) {
    let title =
      matchData.teamOneName +
      "-" +
      matchData.teamTwoName +
      "-" +
      matchData.matchDate;
    let message = title + JSON.stringify(matchData);

    await Share.share({
      title,
      message,
    })
      .then((result) => console.log(result))
      .catch((error) => console.log(error));
  }
}
