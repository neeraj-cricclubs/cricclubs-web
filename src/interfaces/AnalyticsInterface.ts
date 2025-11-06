export interface ChartDataSetsProps {
  team1WicketRunsData: any[];
  team1WicketTPData: any[];
  team2WicketRunsData: any[];
  team2WicketTPData: any[];
  barChartStepSizeY: number;
  wormChartStepSizeY: number;
  matchId: number;
  team1Name: string;
  team2Name: string;
  overs: number;
  team1TotalRuns: number;
  team2TotalRuns: number;
  team1TotalWickets: number;
  team2TotalWickets: number;
  overAndWorm: OverAndWorm;
  typeOfRuns: TypeOfRuns;
  batsmanVsBatsman: TeamVsTeam<BatsmanPerformance>;
  bowlerVsBowler: TeamVsTeam<BowlerPerformance>;
  extras: Extras;
  oversChartData: number[];
  team1RunsChartData: (Record<string, unknown> | number)[];
  team2RunsChartData: (Record<string, unknown> | number)[];
  team1WicketsChartData: (Record<string, unknown> | number)[];
  team2WicketsChartData: (Record<string, unknown> | number)[];
  team1RRChartData: (Record<string, unknown> | number)[];
  team2RRChartData: (Record<string, unknown> | number)[];
  partnershipResponse: PartnershipResponse;
}

interface OverAndWorm {
  team1: OverData[];
  team2: OverData[];
}

export interface OverData {
  over: number;
  runs: number;
  totalRuns: number;
  wickets: number;
  wicketsData: any[];
}

interface TypeOfRuns {
  team1: RunsBreakdown;
  team2: RunsBreakdown;
}

export interface RunsBreakdown {
  dots: number;
  singles: number;
  doubles: number;
  threes: number;
  fours: number;
  fives: number;
  sixers: number;
  extras: number;
  wicketsLost: number;
  powerPlayRuns: number;
  powerPlayWicketsLost: number;
}

interface TeamVsTeam<T> {
  team1: T[];
  team2: T[];
}

interface BatsmanPerformance {
  playerId: number;
  playerName: string;
  runs: number;
  balls: number;
}

interface BowlerPerformance {
  playerId: number;
  playerName: string;
  balls: number;
  runs: number;
}

interface Extras {
  team1: ExtraBreakdown;
  team2: ExtraBreakdown;
}

interface ExtraBreakdown {
  byes: number;
  lbyes: number;
  wides: number;
  noballs: number;
}

interface PartnershipResponse {
  team1Name: string;
  team2Name: string;
  team1Partnership: Partnership[];
  team2Partnership: Partnership[];
}

interface Partnership {
  player1Name: string;
  player1Runs: number;
  player1Balls: number;
  player2Name: string;
  player2Runs: number;
  player2Balls: number;
  total: number;
}
