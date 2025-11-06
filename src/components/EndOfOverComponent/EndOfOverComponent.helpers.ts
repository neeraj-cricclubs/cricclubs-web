import { SeriesType } from "../../utils/common";

export const showRuns = (runs: string) => {
  if (runs === ".") return 0;
  return runs;
};

export const getOverNumberFromBalls = ({
  balls,
  seriesType = SeriesType.Twenty20,
}: {
  balls: number;
  seriesType: SeriesType | undefined;
}) => {
  if (seriesType === SeriesType["100b"]) {
    return balls;
  } else {
    const overNumber = Math.floor(balls / 6);
    const ballNumber = balls % 6;

    return `${overNumber}.${ballNumber}`;
  }
};
