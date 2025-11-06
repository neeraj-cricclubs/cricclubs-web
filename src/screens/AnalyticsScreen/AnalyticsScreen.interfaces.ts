export interface ChartDataProps {
  team1Data: ChartAxisDataProps[];
  team2Data: ChartAxisDataProps[];
}

export interface ChartAxisDataProps {
  x: number | string;
  y: number;
  fill?: string;
  extra?: string;
}
