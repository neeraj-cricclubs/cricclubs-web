export interface CruxProps {
  maxRunsNoOfTimesLabel: string;
  maxRunsNoOfTimesPercent: number;
  maxRunsTotalLabel: string;
  maxRunsTotalPercent: number;
}

export interface RunsBreakdownChartProps {
  type: 'batting' | 'bowling';
}
