import { CricketController } from "../../controllers/CricketController";
import { newDesignColors } from "../../styles/colors";
import { ALL, BOUNDARIES, WICKETS } from "../../utils/strings";

export const getBallColor = ({
  runsDisplay,
  ballType,
  runs,
  impactPlayer,
}: {
  runsDisplay: string;
  ballType: string;
  runs: string;
  impactPlayer?: any;
}) => {
  // if (runsDisplay === "4" || runsDisplay === "6")
  //   return newDesignColors.primaryColor;
  // else if (runsDisplay === "W" || runsDisplay?.includes("W"))
  //   return newDesignColors.red;
  // else if (extraBalls?.includes(ballType)) return newDesignColors.yellow;
  // else if (runsDisplay !== "4" && runsDisplay !== "6")
  //   return newDesignColors.lightGreen;
  // else return newDesignColors.primaryColor;

  if (runsDisplay == "W") {
    return "#e74c3c";
  } else if (runsDisplay == "4") {
    return "#3498db";
  } else if (runsDisplay == "6") {
    return "#2ecc71";
  } else if (runsDisplay.indexOf("wd") != -1) {
    return "#f39c12";
  } else if (runsDisplay.indexOf("nb") != -1) {
    return "#674ed4";
  } else if (runsDisplay.indexOf("P") != -1) {
    return "#e06227";
  } else if (runs == "0") {
    return "#d2d44e";
  } else if (runs == "1") {
    return "#9ecceb";
  } else if (runs == "2") {
    return "#9ecceb";
  } else if (runs == "3") {
    return "#9ecceb";
  } else if (impactPlayer == "impact") {
    return "#eceaea";
  } else {
    return newDesignColors.grey1;
  }
};

export const calculateRunRate = ({
  totalRuns = 0,
  overs = 0,
}: {
  totalRuns?: number;
  overs?: number;
}): string => {
  const wholeOvers = Math.floor(overs);
  const balls = (overs - wholeOvers) * 10;
  const totalOversInDecimal = wholeOvers + balls / 6;

  if (totalOversInDecimal === 0) return "0.00";
  const runRate = totalRuns / totalOversInDecimal;

  return runRate ? runRate?.toFixed(2) : "0";
};

export const getPartnershipScore = (oversMap: any) => {
  const cricketController = new CricketController();

  let partnershipRuns: number = 0;
  let partnershipBalls: number = 0;

  // Convert oversMap into a sorted array by over number in descending order
  let tempOversMap = objectToArray(oversMap).sort(
    (a, b) => b.overNum - a.overNum
  );

  for (const over of tempOversMap) {
    let tempBalls = objectToArray(over.balls);

    let breakThisFor = false;
    for (let i = 0; i < tempBalls.length; i++) {
      // Check if the ball ended the partnership
      if (tempBalls[i].runsDisplay === "W") {
        breakThisFor = true;
        break;
      }

      // Skip "Auto Comment Ball" entries
      if (tempBalls[i].ballType !== "Auto Comment Ball") {
        // Ensure parsing of runs as integer
        const runs = parseInt(tempBalls[i].runs, 10);
        if (!isNaN(runs)) {
          partnershipRuns += runs;
        }

        // Check if the ball is counted as a valid ball
        if (
          cricketController.goodBallsBatsmanArr.includes(tempBalls[i].ballType)
        ) {
          partnershipBalls += 1;
        }
      }
    }

    if (breakThisFor) {
      break;
    }
  }

  return { partnershipRuns, partnershipBalls };
};

export const objectToArray = (object: any): Array<any> => {
  if (object) {
    return Object.values(object);
  } else {
    return [];
  }
};

export const getProjectedScore = ({
  runs,
  oversMap,
  matchOvers,
  completedOvers,
}: {
  runs: number;
  oversMap: any;
  matchOvers: number;
  completedOvers: string;
}): string | undefined => {
  let projectedScore;

  if (getObjectKeys(oversMap).length > 0) {
    let tempCurrentBalls = formulaOverToBalls(completedOvers);
    const runsValue = runs ?? 0;
    const tempCurrentBallsValue = tempCurrentBalls ?? 0;

    const runsPerBall =
      tempCurrentBallsValue !== 0 ? runsValue / tempCurrentBallsValue : 0;
    projectedScore = (matchOvers ?? 0) * 6 * runsPerBall;
    projectedScore = projectedScore?.toFixed(0);
  }
  return projectedScore;
};

const getObjectKeys = (object: any) => {
  if (object) {
    return Object.keys(object);
  } else {
    return [];
  }
};

export const formulaOverToBalls = (overs: string): any => {
  if (!overs) {
    return 0;
  }
  overs = overs + "";

  let retVal;
  let temp = overs.split(".");
  retVal = (parseInt(temp[0]) ? parseInt(temp[0]) : 0) * 6;
  if (temp.length > 1) retVal += parseInt(temp[1]) ? parseInt(temp[1]) : 0;

  return retVal;
};

const getInningType = (inningBallType: string): string => {
  const inningMap: Record<string, string> = {
    innings1Balls: "(Innings1)",
    innings2Balls: "(Innings2)",
    innings3Balls: "(Innings3)",
    innings4Balls: "(Innings4)",
  };

  return inningMap[inningBallType] || "";
};

export const getTeamsWithOversData = (
  data: any,
  seriesType: string
): { title: string; key: string }[] => {
  const result: { title: string; key: string }[] = [];

  // Only process keys that match 'inning1', 'inning2', 'inning3', or 'inning4'
  Object.keys(data).forEach((key) => {
    if (
      [
        "innings1Balls",
        "innings2Balls",
        "innings3Balls",
        "innings4Balls",
        "superOverInnings1Balls",
        "superOverInnings2Balls",
      ].includes(key)
    ) {
      const inning = data[key];
      if (
        inning &&
        inning.oversMap &&
        Object.keys(inning.oversMap).length > 0
      ) {
        result.push({
          title: ["superOverInnings1Balls", "superOverInnings2Balls"].includes(
            key
          )
            ? `${inning.teamName} (Super over)`
            : seriesType === "Test"
            ? `${inning.teamName} ${getInningType(key)}`
            : inning.teamName,
          key,
        });
      }
    }
  });

  return result;
};

export const Categories: { label: string; value: string }[] = [
  { label: ALL, value: ALL },
  { label: WICKETS, value: WICKETS },
  { label: BOUNDARIES, value: BOUNDARIES },
];

export const stripHtmlTags = (htmlString: string) => {
  return htmlString?.replace(/<\/?[^>]+(>|$)/g, "").trim();
};

export const formulaRR = ({
  matchHeadersInfo,
  completedOvers,
  currentRuns,
  target,
}: {
  matchHeadersInfo: any;
  completedOvers: any;
  currentRuns: number;
  target: number;
}): any => {
  let remainingOvers;

  let totalOvers = matchHeadersInfo?.matchOvers;
  let requiredRuns = target;
  const completedBalls = formulaOverToBalls(completedOvers);

  if (!!matchHeadersInfo?.t2RevisedOvers && !!matchHeadersInfo?.t2Target) {
    totalOvers = matchHeadersInfo?.t2RevisedOvers;
    requiredRuns = matchHeadersInfo?.t2Target;
  }

  const remainingBalls = totalOvers * 6 - completedBalls;
  const remainingRuns = target - currentRuns;

  remainingOvers = (remainingBalls / 6).toFixed(1);

  let value: any;
  if (remainingRuns == 0 || remainingBalls == 0) {
    return "0.00";
  } else {
    value = (remainingRuns / remainingBalls) * 6;
    value = value.toFixed(2);
    return value;
  }
};

export const calculateRequiredRunRate = ({
  target,
  currentScore,
  oversBowled,
  totalOvers,
}: {
  target: number;
  currentScore: number;
  oversBowled: number;
  totalOvers: number;
}) => {
  const parts = oversBowled.toString().split(".");
  const fullOvers = parseInt(parts[0], 10);
  const balls = parseInt(parts[1] || "0", 10);

  // Total overs in decimal
  const oversDecimal = fullOvers + balls / 6;

  const runsNeeded = target - currentScore;
  const oversRemaining = totalOvers - oversDecimal;

  if (oversRemaining <= 0) {
    return "0.00";
  }

  const requiredRunRate = runsNeeded / oversRemaining;
  return requiredRunRate.toFixed(2); // Returns RRR rounded to 2 decimal places
};
