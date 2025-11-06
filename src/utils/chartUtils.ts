import { ChartAxisDataProps } from "../screens/AnalyticsScreen/AnalyticsScreen.interfaces";

export const isAllYValuesAreZeros = (data: ChartAxisDataProps[]) => {
  return data?.every((item) => typeof item.y === "number" && item?.y === 0);
};
