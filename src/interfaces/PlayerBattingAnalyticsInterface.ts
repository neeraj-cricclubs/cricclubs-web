interface MatchStats {
  clubId: number;
  matchId: number;
  matchDate: string; // Date in string format (e.g., "09/28/2021")
}

interface BattingStats extends MatchStats {
  runs: number;
}

interface BowlingStats extends MatchStats {
  wickets: number;
}

export interface PlayerAllMatchWiseStats {
  battingStats: BattingStats[];
  bowlingStats: BowlingStats[];
}

export interface BattingOutTypes {
  caught: number;
  stumped: number;
  lbw: number;
  runout: number;
  caughtBehind: number;
  bowled: number;
  objectingField: number;
  mankading: number;
  retiredOut: number;
  retiredHurt: number;
  hitWicket: number;
}

export interface BowlingOutTypes {
  caught: number;
  stumped: number;
  lbw: number;
  caughtBehind: number;
  bowled: number;
}

export interface BattingPositions {
  averages: number[];
  strikeRates: number[];
  innings: number[];
  runs: number[];
}

export interface BatsmanRunsBreakDown {
  runs: string; // The runs scored, stored as a string
  noOfTimes: number; // The number of times this run count occurred
  total: number;
}

export interface BowlerPerformVSDiffPhases {
  noOfOvers: number; // Number of overs bowled in this period
  runs: number; // Runs conceded in this period
  wickets: number; // Wickets taken in this period
  extras: number; // Extra runs conceded (like wides, no-balls)
  overs: string; // Overs range as a string (e.g., "1-5")
  economy: number;
}

export interface PlayerWicketHauls {
  playerId: 42049;
  zeroWicketHaul: 0;
  oneWicketHaul: 1;
  twoWicketHauls: 0;
  threeWicketHauls: 0;
  fourWicketHauls: 0;
  fiveWicketHauls: 0;
}

export interface BowlerBallByBallExtras {
  noOfWides: number; // Number of wide balls in the specific ball
  noOfNoBalls: number; // Number of no-balls in the specific ball
  ball: string;
}

export interface BowlerBallByBallWicketsBoundary {
  noOfBoundaries: number; // Number of boundaries scored in the specific ball
  noOfWickets: number; // Number of wickets taken in the specific ball
  ball: string;
}
