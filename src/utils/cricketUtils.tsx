import { t } from "i18next";
import {
  BallObject,
  IdValue,
  KeyValue,
  PlayersBattingOrder,
} from "../interfaces/ScoringInterface";
import { ActionsData } from "../store/slices/actionsSlice";
import { BallsData } from "../store/slices/continueScoringSlice";
import {
  noInternetInitialValues,
  NoInternetInitialValues,
  setNoInternetInfo,
} from "../store/slices/noInternetSlice";
import store, { dispatch } from "../store/store";
import {
  convertObjectToArray,
  customRound,
  outTypes,
  runsForNoBall,
  runsForWide,
} from "./common";
import { getGlReduxState } from "./perf-improvement/gl-redux/gl-redux";

export const strikerNonStrikerInitialValues = {
  id: 0,
  name: "",
  balls: 0,
  runs: 0,
  "4s": 0,
  "6s": 0,
  sr: 0,
};

export const calculateBallsInOver = (balls: number) => {
  const ballsPerOver = getGlReduxState().continueScoring.ballsPerOver ?? 6;
  if (!balls || balls == 0) {
    return "0.0";
  }

  let retVal = "";
  retVal += Math.floor(balls / ballsPerOver);
  retVal += "." + (balls % ballsPerOver);

  return retVal;
};

export const calculateRunsForExtras = ({
  ballType,
  runs,
  outMethod,
}: {
  ballType: string;
  runs: number;
  outMethod?: string;
}) => {
  if (
    (ballType === "Wide" || ballType === "Good Wide") &&
    (outMethod === "obf" || outMethod === "ro" || outMethod === "rt")
  ) {
    return `W,wd${runs - runsForWide}`;
  } else if (
    ballType !== "Wide" &&
    ballType !== "Good Wide" &&
    (outMethod === "obf" || outMethod === "ro" || outMethod === "rt")
  ) {
    return runs > 0 ? `W,${runs}` : "W";
  } else if (ballType === "Good Ball") {
    if (outTypes.includes(outMethod)) return "W";
    else if (outMethod === "rt")
      return runs < 0 ? `W,${Math.abs(runs)}-` : `W,${runs}`;
    return runs < 0 ? `-${Math.abs(runs)}` : runs;
  } else if (ballType === "Bye") {
    return `b${runs}`;
  } else if (ballType === "Leg Bye") {
    return `lb${runs}`;
  } else if (ballType === "Wide") {
    if (outMethod === "st" || outMethod == "ht") return "W,wd0";
    return runs - runsForWide > 0 ? `wd${runs - runsForWide}` : "wd";
  } else if (ballType === "Good Wide") {
    if (outMethod === "st") return "W,wd0";
    return runs - runsForWide > 0 ? `wd${runs - runsForWide}` : "wd";
  } else if (ballType === "No Ball" || ballType === "Good No Ball") {
    return runs - runsForNoBall > 0 ? `nb${runs - runsForNoBall}` : "nb";
  } else if (
    ballType === "No Ball of Bat" ||
    ballType === "Good No Ball of Bat"
  ) {
    return `rn${runs - runsForNoBall}`;
  } else if (ballType === "No Ball Bye") {
    return `nb b${runs - runsForNoBall}`;
  } else if (ballType === "Good No Ball Bye") {
    return `rn${runs - runsForNoBall}`;
  } else if (ballType === "No Ball Leg Bye") {
    return `nb lb${runs - runsForNoBall}`;
  } else if (ballType === "Good No Ball Leg Bye") {
    return `rn${runs - runsForNoBall}`;
  } else if (ballType === "Add Penalties") {
    return `+p${Math.abs(runs)}`;
  } else if (ballType === "Remove Penalties") {
    return `-p${Math.abs(runs)}`;
  } else if (ballType === "No Count Ball") {
    if (outTypes.includes(outMethod)) return "W";
    return "C";
  } else {
    return runs;
  }
};

export const battingAverage = ({
  runsScored,
  innings,
  notOuts,
}: {
  runsScored: number;
  innings: number;
  notOuts: number;
}): string => {
  if (runsScored == 0) {
    return "0.00";
  } else if (innings - notOuts == 0) {
    return "--.--";
  } else {
    let value: any;
    value = runsScored / (innings - notOuts);
    value = value.toFixed(2);
    return value;
  }
};

export const getAvailableBattingTeamPlayers = ({
  playersBattingOrder,
  outPlayersList,
  strikerId,
  nonStrikerId,
  jerseyNumbers
}: {
  playersBattingOrder: PlayersBattingOrder[];
  outPlayersList: number[];
  strikerId: number;
  nonStrikerId: number;
  jerseyNumbers?: any
}) => {
  return transformPlayerArray(playersBattingOrder, jerseyNumbers).filter(
    (item) =>
      ![...outPlayersList, strikerId, nonStrikerId].includes(Number(item.id))
  );
};

export const transformPlayerArray = (
  players: PlayersBattingOrder[],
  jerseyNumbers?: any
): IdValue[] => {
  return players.map((player) => ({
    id: `${player.playerId}`,
    value: `${player.name} (${jerseyNumbers?.[player.playerId]})`,
  }));
};

export const getAvailableBowlingTeamPlayers = ({
  players,
  bowlerId,
  jerseyNumbers
}: {
  players: KeyValue;
  bowlerId: number | undefined;
  jerseyNumbers?: any
}) => {
  if (bowlerId)
    return convertObjectToArray(appendJerseyNumbersToPlayers(players, jerseyNumbers))?.filter(
      (item) => ![bowlerId]?.includes(Number(item?.id))
    );
  else return convertObjectToArray(appendJerseyNumbersToPlayers(players, jerseyNumbers));
};

export const appendJerseyNumbersToPlayers = (players:any, jerseyNumbers:any) => {
  const result:any = {};
  for (const id in players) {
    const name = players[id];
    const jersey = jerseyNumbers[id] || "0";
    result[id] = `${name} (${jersey})`;
  }
  return result;
}

export const calculateRemainingOvers = ({
  totalOvers,
  totalBallsBowled,
  seriesType,
}: {
  totalOvers: number;
  totalBallsBowled: number;
  seriesType: string;
}): { remainingBalls: number; remainingOvers: string } => {
  let ballsPerOver = seriesType == "100b" ? 5 : 6;
  let totalBalls: number;

  const res = totalOvers?.toString().split(".");

  if (res?.length == 1) {
    totalBalls = Number(res?.[0]) * ballsPerOver;
  } else {
    totalBalls = Number(res?.[0]) * ballsPerOver + (Number(res?.[1]) ?? 0);
  }

  const remainingBalls = totalBalls - totalBallsBowled;

  const remainingOvers = Math.floor(remainingBalls / ballsPerOver);
  const remainingBallsInOver = remainingBalls % ballsPerOver;

  return {
    remainingBalls: remainingBalls,
    remainingOvers: `${remainingOvers}.${remainingBallsInOver}`,
  };
};

export const checkIsSuperOverBallsPresent = ({
  data,
}: {
  data: BallObject[];
}) => {
  return data?.filter((item) => item?.isSuperOver == 1);
};

export const getBallsPerOverSeriesType = ({
  seriesType,
}: {
  seriesType: string;
}) => {
  if (seriesType == "100b") return 5;
  else return 6;
};

const calculateOverNumberFor100Balls = ({
  inningsKey,
  ballsData,
  goodBallsArr,
  isSuperOver,
}: {
  inningsKey: string;
  ballsData: BallsData;
  goodBallsArr: string[];
  noOfOvers?: number;
  actionsData: ActionsData;
  isSuperOver?: boolean;
}) => {
  let firstInningsSuperOverBalls = checkIsSuperOverBallsPresent({
    data: ballsData?.inning1Balls,
  });

  let secondInningsSuperOverBalls = checkIsSuperOverBallsPresent({
    data: ballsData?.inning2Balls,
  });

  if (inningsKey == "firstInningsData") {
    if (ballsData?.inning1Balls?.length > 0) {
      const lastBallObject = isSuperOver
        ? firstInningsSuperOverBalls?.[firstInningsSuperOverBalls?.length - 1]
        : ballsData?.inning1Balls?.[ballsData?.inning1Balls?.length - 1];

      const ballsWithoutIncludingCurrentOver = (lastBallObject?.over ?? 0) * 5;

      let currentOverGoodBalls;
      if (isSuperOver) {
        currentOverGoodBalls = firstInningsSuperOverBalls?.filter(
          (item) =>
            goodBallsArr.includes(item?.ballType) &&
            item?.over == lastBallObject?.over
        );
      } else {
        currentOverGoodBalls = ballsData?.inning1Balls?.filter(
          (item) =>
            item?.over == lastBallObject?.over &&
            goodBallsArr?.includes(item?.ballType)
        );
      }

      const currentOverLength =
        currentOverGoodBalls?.length >= 5 ? 5 : currentOverGoodBalls?.length;

      return ballsWithoutIncludingCurrentOver + currentOverLength;
    } else {
      return 0;
    }
  } else if (inningsKey == "secondInningsData") {
    if (ballsData?.inning2Balls?.length > 0) {
      const lastBallObject = isSuperOver
        ? secondInningsSuperOverBalls?.[secondInningsSuperOverBalls?.length - 1]
        : ballsData?.inning2Balls?.[ballsData?.inning2Balls?.length - 1];

      const ballsWithoutIncludingCurrentOver = (lastBallObject?.over ?? 0) * 5;

      let currentOverGoodBalls;

      if (isSuperOver) {
        currentOverGoodBalls = secondInningsSuperOverBalls?.filter(
          (item) =>
            goodBallsArr.includes(item?.ballType) &&
            item?.over == lastBallObject?.over
        );
      } else {
        currentOverGoodBalls = ballsData?.inning2Balls?.filter(
          (item) =>
            item?.over == lastBallObject?.over &&
            goodBallsArr?.includes(item?.ballType)
        );
      }

      const currentOverLength =
        currentOverGoodBalls?.length >= 5 ? 5 : currentOverGoodBalls?.length;
      return ballsWithoutIncludingCurrentOver + currentOverLength;
    } else {
      return 0;
    }
  }
};

export const getOverNumber = ({
  inningsKey,
  actionsData,
  ballsData,
  goodBallsArr,
  isSuperOver,
  seriesType,
  noOfOvers,
}: {
  inningsKey: string;
  actionsData: ActionsData;
  ballsData: BallsData;
  goodBallsArr: string[];
  isSuperOver?: boolean;
  seriesType?: string;
  noOfOvers?: number;
}) => {
  if (seriesType == "100b") {
    return calculateOverNumberFor100Balls({
      ballsData,
      noOfOvers,
      inningsKey,
      isSuperOver,
      actionsData,
      goodBallsArr,
    });
  } else {
    let lastBallObject: BallObject;
    let latestOver: BallObject[];
    const ballsPerOver = actionsData?.ballsPerOver;
    let firstInningsSuperOverBalls = checkIsSuperOverBallsPresent({
      data: ballsData?.inning1Balls,
    });
    let secondInningsSuperOverBalls = checkIsSuperOverBallsPresent({
      data: ballsData?.inning2Balls,
    });

    if (inningsKey == "firstInningsData") {
      lastBallObject = isSuperOver
        ? firstInningsSuperOverBalls?.[firstInningsSuperOverBalls?.length - 1]
        : ballsData?.inning1Balls?.[ballsData?.inning1Balls?.length - 1];

      if (isSuperOver) {
        latestOver = firstInningsSuperOverBalls?.filter(
          (item) =>
            goodBallsArr.includes(item?.ballType) &&
            item?.over == lastBallObject?.over
        );
      } else {
        latestOver = ballsData?.inning1Balls?.filter(
          (item) =>
            goodBallsArr.includes(item?.ballType) &&
            item?.over == lastBallObject?.over
        );
      }
    } else if (inningsKey == "secondInningsData") {
      lastBallObject = isSuperOver
        ? secondInningsSuperOverBalls?.[secondInningsSuperOverBalls?.length - 1]
        : ballsData?.inning2Balls?.[ballsData?.inning2Balls?.length - 1];

      if (isSuperOver) {
        latestOver = secondInningsSuperOverBalls?.filter(
          (item) =>
            goodBallsArr.includes(item?.ballType) &&
            item?.over == lastBallObject?.over
        );
      } else {
        latestOver = ballsData?.inning2Balls?.filter(
          (item) =>
            goodBallsArr.includes(item?.ballType) &&
            item?.over == lastBallObject?.over
        );
      }
    } else if (inningsKey == "thirdInningsData") {
      lastBallObject =
        ballsData?.inning3Balls?.[ballsData?.inning3Balls?.length - 1];

      latestOver = ballsData?.inning3Balls?.filter(
        (item) =>
          goodBallsArr.includes(item?.ballType) &&
          item?.over == lastBallObject?.over
      );
    } else if (inningsKey == "fourthInningsData") {
      lastBallObject =
        ballsData?.inning4Balls?.[ballsData?.inning4Balls?.length - 1];

      latestOver = ballsData?.inning4Balls?.filter(
        (item) =>
          goodBallsArr.includes(item?.ballType) &&
          item?.over == lastBallObject?.over
      );
    }

    const currentOverNumber = lastBallObject?.over ?? 0;
    const ballsInCurrentOver =
      latestOver?.length == 0
        ? 0
        : latestOver
            ?.slice()
            .reverse()
            .find((ball) => goodBallsArr.includes(ball.ballType))?.ball;

    if (ballsInCurrentOver >= (ballsPerOver ?? 6)) {
      if (isSuperOver) return `1.0`;
      return `${currentOverNumber + 1}.0`;
    } else
      return `${isSuperOver ? 0 : currentOverNumber}.${ballsInCurrentOver}`;
  }
};

export const getMatchDataOvers = ({
  isDls,
  overs,
  seriesType,
  inningsKey,
  revisedOvers,
  ballsPerOver,
  isSuperOverClicked,
}: {
  isDls?: boolean;
  isSuperOverClicked: boolean;
  seriesType: string;
  overs: number;
  revisedOvers: number;
  inningsKey?: string;
  ballsPerOver?: number;
}) => {
  if (!overs) {
    return "";
  }

  if (isSuperOverClicked) {
    if (seriesType === "100b") return `/ 5`;
    return `/ 1`;
  } else if (seriesType == "100b") {
    if (inningsKey === "secondInningsData" && isDls) {
      return `/ ${customRound(revisedOvers) * (ballsPerOver ?? 5)}b`;
    }
    return `/ ${overs * (ballsPerOver ?? 5)}b`;
  } else if (seriesType == "Test") return "";
  else if (isDls && !!revisedOvers && inningsKey !== "firstInningsData")
    return `/ ${revisedOvers ?? overs}`;
  else return `/ ${overs}`;
};

export const constructScoreString = ({ target, res, seriesType }) => {
  let resultStr = `Need ${target} runs from ${Math.abs(
    res.remainingBalls
  )} balls`;
  if (seriesType !== "100b") {
    resultStr += ` (${Math.abs(res.remainingOvers)} - Ov)`;
  }
  return resultStr;
};

export const checkIsGoodBallsPresent = ({
  data,
  goodBallsArr,
}: {
  data: BallObject[];
  goodBallsArr: string[];
}) => {
  const goodBalls = data?.filter((item) =>
    goodBallsArr.includes(item?.ballType)
  );
  if (goodBalls?.length > 0) return true;
  else return false;
};

export const showInningsToStart = ({
  currentInningNumber,
}: {
  currentInningNumber: number;
}): string => {
  if (currentInningNumber == 1) return t("START_SECOND_INNINGS");
  else if (currentInningNumber == 2) return t("START_THIRD_INNINGS");
  else if (currentInningNumber == 3) return t("START_FOURTH_INNINGS");
  else return t("START_FOURTH_INNINGS");
};

export const removePlayerFromTeam = ({ teamPlayers, removerId }) => {
  const updatedTeamPlayers = Object.keys(teamPlayers)
    .filter((id) => Number(id) !== Number(removerId))
    .reduce((result, id) => {
      result[id] = teamPlayers[id];
      return result;
    }, {});

  return updatedTeamPlayers;
};

export const eliminateCountBalls = (ballsData: BallObject[]) =>
  ballsData?.filter(
    (item) =>
      !["Auto Comment Ball", "Bowler Count Ball"].includes(item?.ballType)
  );

export const getHalfBallsLength = ({
  overs,
  ballsPerOver,
}: {
  overs: number;
  ballsPerOver: number;
}) => {
  const noOfBalls = overs * ballsPerOver;

  const halfBalls = Math.floor(noOfBalls / 2);

  return halfBalls;
};

export const excuteFunction = ({
  callback,
  noInternetInfo = noInternetInitialValues,
}: {
  callback: () => void;
  noInternetInfo?: NoInternetInitialValues;
}) => {
  const isConnected = store.getState().netInfo.isConnected;
  if (isConnected) {
    callback?.();
  } else {
    dispatch(setNoInternetInfo({ ...noInternetInfo, show: true }));
  }
};

export const calculateEconomy = ({
  runsConceded,
  oversBowled,
}: {
  runsConceded: number | undefined;
  oversBowled: string | undefined;
}) => {
  if (runsConceded === undefined || oversBowled === undefined) {
    return "0.0"; // Return a message or handle the undefined case as needed
  }

  const [fullOvers, balls] = String(oversBowled).split(".").map(Number);

  const totalBalls = fullOvers * 6 + (balls || 0);

  const economyRate = totalBalls === 0 ? 0 : runsConceded / (totalBalls / 6);

  return economyRate.toFixed(1);
};

export const calculateStrikeRate = ({
  runsScored,
  ballsFaced,
}: {
  runsScored: number | undefined;
  ballsFaced: number | undefined;
}) => {
  if (
    runsScored === undefined ||
    ballsFaced === undefined ||
    ballsFaced === 0
  ) {
    return "0.00";
  }

  const strikeRate = (runsScored / ballsFaced) * 100;

  return strikeRate.toFixed(2);
};

export const calculateOverNumber = (balls: number, seriesType: string) => {
  let ballsPerOver = 6;
  if (seriesType === "100b") {
    ballsPerOver = 5;
  }
  const overs = Math.floor(balls / ballsPerOver);
  const remainingBalls = balls % ballsPerOver;

  return `${overs}.${remainingBalls}`;
};

export const getBallInstance = ({
  ballNumber,
  currentRunningOver,
  ballType
}: {
  ballNumber: number;
  ballType: string;
  currentRunningOver: BallObject[];
}): number => {
  if (currentRunningOver?.length === 0) return 1;

  const lastBallObj = currentRunningOver?.[currentRunningOver?.length - 1];

  if (ballNumber == lastBallObj?.ball) {
    if (
      ["Bowler Run-up Start", "Bowler Run-up Stop"]?.includes(
        lastBallObj?.ballType
      ) || ballType == "Auto Comment Ball"
    ) {
      return lastBallObj?.ballInstance;
    }

    // if (lastBallObj?.outMethod) {
    //   return lastBallObj?.ballInstance;
    // }
    return lastBallObj?.ballInstance + 1;
  } else {
    return 1;
  }
};

export const checkIsAllOut = ({
  outPlayersLength,
  battingTeamPlayers,
  isSuperOver,
}: {
  outPlayersLength: number;
  battingTeamPlayers: {
    [key: string]: string;
  };
  isSuperOver: boolean;
}) => {
  if (isSuperOver && outPlayersLength === 2) {
    return true;
  }
  if (!isSuperOver) {
    if (outPlayersLength === Object.keys(battingTeamPlayers).length - 1)
      return true;
    else return false;
  } else return false;
};
