export interface PlayerStats {
  playerID: number;
  runsScored?: number;
  ballsFaced?: number;
  fours?: number;
  sixers?: number;
  firstName: string;
  lastName: string;
  matches: number;
  innings: number;
  notOuts?: number;
  highestScore?: number;
  ducks?: number;
  twentyFives?: number;
  fifties?: number;
  seventyFives?: number;
  hundreds?: number;
  matchType?: string | null;
  seriesType: string;
  points: number;
  teamId: number;
  leagueId: number;
  leagueName?: string | null;
  teamCode: string;
  teamName: string;
  teamlogo_file_path: string;
  profilepic_file_path: string;
  playingRole: string;
  clubId: number;
  direction?: string | null;
  bowlerBowlingStyle?: string | null;
  strikeRate: string;
  average: string;
  matchYear?: number | null;
  onlyFifties?: number;
  // Additional properties for bowling stats
  runs?: number;
  balls?: number;
  fourWickets?: number;
  fiveWickets?: number;
  maidens?: number;
  wickets?: number;
  wides?: number;
  noBalls?: number;
  hattricks?: number;
  dotBalls?: number;
  bbf?: number;
  maxWickets?: number;
  runsGiven?: number;
  economy?: string;
  // Additional properties for fielding stats can be added here
}

export interface PlayerStatistics {
  battingStats: PlayerStats[];
  bowlingStats: PlayerStats[];
  feildingStats?: any; // Replace `any` with the actual type if fielding stats are known
  playerOtherClubStats?: any; // Replace `any` with the actual type if available
}

export interface PlayerBattingStats {
  Test?: StatsCategory;
  Twenty20?: StatsCategory;
  OneDay?: StatsCategory;
}

export interface StatsCategory {
  overAllStats: StatItem[];
  yearWiseStats: StatItem[];
  inningsWiseStats: StatItem[];
  bowlingStylesStats: BowlingStyleStat[];
}

export interface StatItem {
  playerId: number;
  matches: number;
  innings: number;
  runsScored: number;
  ballsFaced: number;
  average: string;
  strikeRate: string;
  highestScore: number;
  notOuts: number;
  outs: number;
  fours: number;
  sixers: number;
  ducks: number;
  twentyFives: number;
  fifties: number;
  seventyFives: number;
  hundreds: number;
  seriesType: string;
  matchYear: number;
  innings_nummber: number;
  bowlingStyle: string;
  points: number;
}

interface BowlingStyleStat {
  playerId: number;
  matches: number;
  innings: number;
  runsScored: number;
  ballsFaced: number;
  average: string;
  strikeRate: string;
  highestScore: number;
  notOuts: number;
  outs: number;
  fours: number;
  sixers: number;
  ducks: number;
  twentyFives: number;
  fifties: number;
  seventyFives: number;
  hundreds: number;
  seriesType: string;
  matchYear: number;
  innings_nummber: number;
  bowlingStyle: string;
  points: number;
}

export interface BowlingStats {
  playerId: number;
  matches: number;
  innings: number;
  runsConceded: number;
  ballsBowled: number;
  overs: string;
  maidens: number;
  wickets: number;
  average: string;
  economy: string;
  seriesType: string;
  matchYear: number;
  innings_nummber: number;
  battingStyle: string;
  points: number;
}

export interface FormatStats {
  overAllStats: BowlingStats[];
  yearWiseStats: BowlingStats[];
  inningsWiseStats: BowlingStats[];
  battingStylesStats: BowlingStats[];
}

export interface PlayerBowlingStats {
  Test: FormatStats;
  Twenty20: FormatStats;
  OneDay: FormatStats;
}
