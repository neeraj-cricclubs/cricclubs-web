import { TextStyle, ViewStyle } from "react-native";
import { BallObject } from "../../interfaces/ScoringInterface";
import { BallsData } from "../../store/slices/continueScoringSlice";
import { newDesignColors } from "../../styles/colors";
import { inningsKeyObj } from "../../utils/constants";
import { eliminateCountBalls } from "../../utils/cricketUtils";

export const extraBalls = [
  "Bye",
  "Leg Bye",
  "Good Wide",
  "Wide",
  "Good No Ball",
  "Good No Ball of Bat",
  "Good No Ball Bye",
  "Good No Ball Leg Bye",
  "No Ball",
  "No Ball of Bat",
  "No Ball Bye",
  "No Ball Leg Bye",
  "Add Penalties",
  "Remove Penalties",
];

const wideBallTypes = ["Good Wide", "Wide"];

const noBalTypes = [
  "Good No Ball",
  "Good No Ball of Bat",
  "Good No Ball Bye",
  "Good No Ball Leg Bye",
  "No Ball",
  "No Ball of Bat",
  "No Ball Bye",
  "No Ball Leg Bye",
];

const penaltiesBallTypes = ["Add Penalties", "Remove Penalties"];

const getStyleObj = ({
  ballObject,
  color,
  clientIds,
}: {
  ballObject: BallObject;
  color: string;
  clientIds: number[];
}) => ({
  borderColor: color,
  borderWidth: clientIds?.includes(ballObject?.clientId as number) ? 0 : 1,
  backgroundColor: clientIds?.includes(ballObject?.clientId as number)
    ? color
    : newDesignColors.backgroundColor,
});

export const ballColorHandler = (
  ballObject: BallObject,
  clientIds: number[]
): ViewStyle & TextStyle => {
  if (ballObject?.isFour)
    return getStyleObj({
      ballObject,
      color: "#3498db",
      clientIds,
    });
  else if (ballObject?.isSix)
    return getStyleObj({
      ballObject,
      color: "#2ecc71",
      clientIds,
    });
  else if (ballObject?.outMethod !== "") {
    return getStyleObj({
      ballObject,
      color: "#e74c3c",
      clientIds,
    });
  } else if (wideBallTypes?.includes(ballObject.ballType)) {
    return getStyleObj({
      ballObject,
      color: "#f39c12",
      clientIds,
    });
  } else if (noBalTypes?.includes(ballObject.ballType)) {
    return getStyleObj({
      ballObject,
      color: "#674ed4",
      clientIds,
    });
  } else if (penaltiesBallTypes?.includes(ballObject.ballType)) {
    return getStyleObj({
      ballObject,
      color: "#e06227",
      clientIds,
    });
  } else if (ballObject?.runs == 0) {
    return getStyleObj({
      ballObject,
      color: "#d2d44e",
      clientIds,
    });
  } else if (
    ballObject?.runs == 1 ||
    ballObject?.runs == 2 ||
    ballObject?.runs == 3
  ) {
    return getStyleObj({
      ballObject,
      color: "#9ecceb",
      clientIds,
    });
  } else {
    return {
      backgroundColor: newDesignColors.grey1,
    };
  }
};

export const getLastSavedBall = ({
  ballsData,
  currentInningsNumber,
}: {
  ballsData?: BallsData;
  currentInningsNumber: number;
}) => {
  let lastSavedBall: BallObject | null = null;

  for (let itr = currentInningsNumber; itr >= 1; itr--) {
    const key = inningsKeyObj[itr] as keyof BallsData;
    const data: BallObject[] = eliminateCountBalls(
      ballsData?.[key] as BallObject[]
    );

    data?.map((item, index) => {
      if (!item?.isSaved && !lastSavedBall) {
        lastSavedBall = data[index !== 0 ? index - 1 : index];
        return;
      }
    });
    if (!lastSavedBall) break;
  }

  if (!lastSavedBall) {
    const key = inningsKeyObj[currentInningsNumber] as keyof BallsData;
    const data: BallObject[] = eliminateCountBalls(
      ballsData?.[key] as BallObject[]
    );
    lastSavedBall = data?.[data?.length - 1];
  }

  return lastSavedBall;
};
