import { StringOrNumber } from "../../../interfaces/ScoringInterface";

export type DataType = { label: string; value: StringOrNumber };

export interface DetailsStatsCardProps {
  data: (DataType | DataType[])[];
  children?: React.ReactNode;
}
