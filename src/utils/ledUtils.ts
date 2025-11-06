import { BallObject, Batsman } from "../interfaces/ScoringInterface";
import {
  calculateRequiredRunRate,
  calculateRunRate,
} from "../screens/ScoreCardLiveScreen/ScoreCard.helpers";

/**
 4. UID: 04
 Brief : UID '04' is for batsman-1 & 2 number, their runs, total runs, over played, wickets.
 Format: *04,[Field-1],[Field-2],[Field-3],[Field-4],[Field-5],[Field-6],[Field-7]#
 : [Field-1] > Batsman-1 number - Max 2 digits
 : [Field-2] > Batsman-1 run - Max 3 digits
 : [Field-3] > Batsman-2 number - Max 2 digits
 : [Field-4] > Batsman-2 run - Max 3 digits
 : [Field-5] > Total run - Max 3 digits
 : [Field-6] > Current Over - Max 4 digits (including decimal point in format 00.0)
 : [Field-7] > Wicket - Max 2 digits
 :Ex. - *04,01,111,02,222,333,44.4,5#
 */
export const uid04 = ({
  batsman1Run,
  batsman2Run,
  score,
  overs,
  wickets,
  currentInningsBalls,
  nonStriker,
  striker,
}: {
  striker: Batsman;
  nonStriker: Batsman;
  batsman1Run: number;
  batsman2Run: number;
  score: number;
  overs: number | string;
  wickets: number;
  currentInningsBalls: BallObject[];
}) => {
  const battingOrder = getPlayersBattingOrder({ currentInningsBalls });

  let batsman1Number = getBattingPosition(striker?.id, battingOrder);
  let batsman2Number = getBattingPosition(nonStriker?.id, battingOrder);

  return `*04,${batsman1Number},${batsman1Run},${batsman2Number},${batsman2Run},${score},${overs},${wickets}#`;
};

/** 
 UID: 05
 Brief : UID '05' is for target over, target run, required run, current run rate and required run rate.
 Format: *05,[Field-1],[Field-2],[Field-3],[Field-4],[Field-5] #
 : [Field-1] > Target over - Max 2 digits
 : [Field-2] > Target run - Max 3 digits
 : [Field-3] > Required run - Max 3 digits
 :[Field-4] > Run Rate - Max 5 digits(including decimal point in format 00.00)
 :[Field-5] > Required Run Rate - Max 5 digits(including decimal point in format 00.00)
 :Ex. - *05,50,334,334,4.12,5.13#
 */
export const uid05 = ({
  matchData,
  matchInningsData,
  inningsNumber,
}: {
  matchData: any;
  matchInningsData: any;
  inningsNumber: number;
}) => {
  if (inningsNumber === 2 && matchData?.seriesType !== "Test") {
    let targetOver;
    let targetRun;
    let requiredRun;
    let runRate;
    let requiredRunRate;

    targetOver = matchData?.isDls
      ? matchData?.t2RevisedOvers
      : matchData?.overs;
    targetRun = matchData?.isDls
      ? matchData?.t2Target
      : Number(matchInningsData?.firstInningsData?.score) + 1;
    requiredRun = matchData?.isDls
      ? matchData?.t2Target - Number(matchInningsData?.secondInningsData?.score)
      : Number(matchInningsData?.firstInningsData?.score) +
        1 -
        Number(matchInningsData?.secondInningsData?.score);
    runRate = calculateRunRate({
      overs: Number(matchInningsData?.secondInningsData?.overs),
      totalRuns: Number(matchInningsData?.secondInningsData?.score),
    });
    requiredRunRate = calculateRequiredRunRate({
      currentScore: Number(matchInningsData?.secondInningsData?.score),
      oversBowled: Number(matchInningsData?.secondInningsData?.overs),
      target: targetRun,
      totalOvers: targetOver,
    });

    return `*05,${targetOver},${targetRun},${requiredRun},${runRate},${requiredRunRate}#`;
  } else if (inningsNumber === 4 && matchData?.seriesType === "Test") {
    let targetOver;
    let targetRun;
    let requiredRun;
    let runRate;
    let requiredRunRate;

    let team1TotalI4: number;
    let team2TotalI4: number;

    if (matchData?.isFollowon == 1) {
      team1TotalI4 =
        (matchInningsData?.firstInningsData?.score ?? 0) +
        (matchInningsData?.fourthInningsData?.score ?? 0);
      team2TotalI4 =
        (matchInningsData?.secondInningsData?.score ?? 0) +
        (matchInningsData?.thirdInningsData?.score ?? 0);
      targetRun =
        Number(
          team2TotalI4 - (matchInningsData?.firstInningsData?.score ?? 0)
        ) + 1;
      requiredRun =
        Number(team2TotalI4) +
        1 -
        Number(matchInningsData?.fourthInningsData?.score);
    } else {
      team1TotalI4 =
        (matchInningsData?.firstInningsData?.score ?? 0) +
        (matchInningsData?.thirdInningsData?.score ?? 0);
      team2TotalI4 =
        (matchInningsData?.secondInningsData?.score ?? 0) +
        (matchInningsData?.fourthInningsData?.score ?? 0);
      targetRun =
        Number(
          team1TotalI4 - (matchInningsData?.secondInningsData?.score ?? 0)
        ) + 1;
      requiredRun =
        Number(team1TotalI4) +
        1 -
        Number(matchInningsData?.fourthInningsData?.score);
    }
    targetOver = matchData?.overs;
    runRate = calculateRunRate({
      overs: Number(matchInningsData?.fourthInningsData?.overs),
      totalRuns: Number(matchInningsData?.fourthInningsData?.score),
    });
    requiredRunRate = calculateRequiredRunRate({
      currentScore: Number(matchInningsData?.fourthInningsData?.score),
      oversBowled: Number(matchInningsData?.fourthInningsData?.overs),
      target: targetRun,
      totalOvers: targetOver,
    });
    return `*05,${targetOver},${targetRun},${requiredRun},${runRate},${requiredRunRate}#`;
  } else return `*05,0,0,0,0,0#`;
};

/**
 * 
7. UID: 07
Brief : UID '07' is for inning's score.
Format: *07,[Field-1],[Field-2],[Field-3],[Field-4],[Field-5]#
: [Field-1] > Team-A Inning-1 run - Max 3 digits
: [Field-2] > Team-A Inning-2 run - Max 3 digits
: [Field-3] > Team-B Inning-1 run - Max 3 digits
: [Field-4] > Team-B Inning-2 run - Max 3 digits
: [Field-5] > Over remaining - Max 5 digits(including decimal point in format
000.0)
:Ex. - *07,111,222,333,444,23.4#
 */

// TODO oversRemaining
export const uid07 = ({
  matchData,
  matchInningsData,
  inningsNumber,
}: {
  matchData: any;
  matchInningsData: any;
  inningsNumber: number;
}) => {
  let teamAInning1Score = 0;
  let teamAInning2Score = 0;
  let teamBInning1Score = 0;
  let teamBInning2Score = 0;
  let oversRemaining = 0;

  if (matchData?.seriesType !== "Test") {
    if (inningsNumber === 1) {
      teamAInning1Score = matchInningsData?.firstInningsData?.score;
      oversRemaining =
        matchData?.overs - matchInningsData?.firstInningsData?.overs;
    } else if (inningsNumber === 2) {
      if (matchData?.isDls) {
      } else {
        teamAInning1Score = matchInningsData?.firstInningsData?.score;
        teamBInning1Score = matchInningsData?.secondInningsData?.score;
        oversRemaining =
          matchData?.overs - matchInningsData?.secondInningsData?.overs;
      }
    }
  } else if (matchData?.seriesType === "Test") {
    if (inningsNumber === 1) {
      teamAInning1Score = matchInningsData?.firstInningsData?.score;
      oversRemaining =
        matchData?.overs - matchInningsData?.firstInningsData?.overs;
    } else if (inningsNumber === 2) {
      teamAInning1Score = matchInningsData?.firstInningsData?.score;
      teamBInning1Score = matchInningsData?.secondInningsData?.score;
      oversRemaining =
        matchData?.overs - matchInningsData?.secondInningsData?.overs;
    } else if (inningsNumber === 3) {
      teamAInning1Score = matchInningsData?.firstInningsData?.score;
      teamBInning1Score = matchInningsData?.secondInningsData?.score;
      oversRemaining =
        matchData?.overs - matchInningsData?.thirdInningsData?.overs;

      if (matchData?.isFollowon == 1) {
        teamBInning2Score = matchInningsData?.thirdInningsData?.score;
      } else {
        teamAInning2Score = matchInningsData?.thirdInningsData?.score;
      }
    } else if (inningsNumber === 4) {
      teamAInning1Score = matchInningsData?.firstInningsData?.score;
      teamBInning1Score = matchInningsData?.secondInningsData?.score;
      oversRemaining =
        matchData?.overs - matchInningsData?.fourthInningsData?.overs;

      if (matchData?.isFollowon == 1) {
        teamAInning2Score = matchInningsData?.fourthInningsData?.score;
        teamBInning2Score = matchInningsData?.thirdInningsData?.score;
      } else {
        teamAInning2Score = matchInningsData?.thirdInningsData?.score;
        teamBInning2Score = matchInningsData?.fourthInningsData?.score;
      }
    }
  }

  return `*07,${teamAInning1Score},${teamAInning2Score},${teamBInning1Score},${teamBInning2Score},${oversRemaining}#`;
};

export const uid08 = ({
  lastBatsmanRuns = 0,
  lastWicketRuns = 0,
}: {
  lastBatsmanRuns?: number;
  lastWicketRuns?: number;
}) => {
  return `*08,${lastBatsmanRuns},${lastWicketRuns}#`;
};

/**
 9. UID: 09
 Brief : UID '09' is for current inning, allocated total overs for current inning, number of Balls
 played by individual batsman and striker.
 Format: *09,[Field-1],[Field-2] ,[Field-3] ,[Field-4] ,[Field-5] #
 : [Field-1] > Inning - Max 1 digit (1 or 2 for inning 1st and 2nd)
 : [Field-2] > Total Over - Max 2 digits
 : [Field-3] > Batsman1 Balls played - Max 2 digit
 : [Field-4] > Batsman2 Balls played - Max 2 digit
 : [Field-5] > Striker - Max 1 digit (A for Batsman1 or B for Batsman2)
 :Ex. - *09,1,50,16,21,A#
 */

export const uid09 = ({
  inningsNumber,
  matchData,
  striker,
  nonStriker,
}: {
  inningsNumber: number;
  matchData: any;
  striker: any;
  nonStriker: any;
}) => {
  if (matchData?.seriesType !== "Test") {
    if (matchData?.isDls) {
      return `*09,${inningsNumber},${matchData?.t2RevisedOvers},${striker?.balls},${nonStriker?.balls},A#`;
    } else {
      return `*09,${inningsNumber},${matchData?.overs},${striker?.balls},${nonStriker?.balls},A#`;
    }
  } else {
    return `*09,${inningsNumber},${matchData?.overs},${striker?.balls},${nonStriker?.balls},A#`;
  }
};

export const uid11 = ({}) => {
  return `*11,0#`;
};

/* utils */

const getBattingPosition = (
  batsmanId: number | null,
  order: Record<string, number>
): number | null => {
  if (!batsmanId) return 0;
  for (const [position, id] of Object.entries(order)) {
    if (id === batsmanId) {
      return parseInt(position);
    }
  }
  return null;
};

export const getPlayerId = ({
  prevBall,
  currentBall,
}: {
  prevBall: BallObject | null;
  currentBall: BallObject;
}) => {
  if (prevBall && !!prevBall?.outMethod) {
    if (![prevBall?.batsman, prevBall?.runner].includes(currentBall?.batsman)) {
      return currentBall?.batsman;
    } else if (
      ![prevBall?.batsman, prevBall?.runner].includes(currentBall?.runner)
    ) {
      return currentBall?.runner;
    }
  } else {
    if (!currentBall?.runner) {
      return currentBall?.batsman;
    } else {
      return currentBall?.runner;
    }
  }
};

const getPlayersBattingOrder = ({
  currentInningsBalls,
}: {
  currentInningsBalls: BallObject[];
}) => {
  let playedBatters: any = {};
  let position = 1;

  for (let i = 0; i < currentInningsBalls.length; i++) {
    if (
      currentInningsBalls[i]?.ballType === "Auto Comment Ball" &&
      currentInningsBalls[i]?.comment?.includes("comes to the crease")
    ) {
      playedBatters[position] = getPlayerId({
        prevBall: i === 0 ? null : currentInningsBalls[i - 1],
        currentBall: currentInningsBalls[i],
      });
      position++;
    }
  }

  return playedBatters;
};
