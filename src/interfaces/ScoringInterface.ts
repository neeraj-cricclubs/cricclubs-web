import { LeagueExtrasInfo } from "../store/slices/continueScoringSlice";

export interface Meta {
  isLoading: boolean;
  error: string;
  clubsLoading?: boolean;
}

export type StringOrNumber = string | number;

export type KeyValue = { [key: StringOrNumber]: StringOrNumber };

interface TeamPlayers {
  [playerId: string]: string;
}

interface PlayersLatestMatchBattingPosition {
  [playerId: string]: number;
}

interface PlayersLatestJerseyNumbers {
  [playerId: string]: string;
}

export interface MatchDetails {
  fixtureId: number;
  maxOvers: number;
  teamOne: number;
  teamOneName: string;
  teamOneCaptain: number;
  teamOnePlayers: TeamPlayers;
  teamOnePlayingXI: number[];
  teamTwo: number;
  teamTwoName: string;
  teamTwoCaptain: number;
  teamTwoPlayers: TeamPlayers;
  teamTwoPlayingXI: number[];
  canAddPlayers: boolean;
  clubStructure: boolean;
  clubOnePlayers: TeamPlayers;
  clubTwoPlayers: TeamPlayers;
  maximumPlayers: number;
  teamOneWicketKeeper: number;
  teamTwoWicketKeeper: number;
  playersLatestMatchBattingPosition: PlayersLatestMatchBattingPosition;
  playersLatestJerseyNumbers: PlayersLatestJerseyNumbers;
  umpire1Id: number;
  umpire2Id: number;
  umpire1TeamId: number;
  umpire2TeamId: number;
  umpire1Name: string | null;
  umpire2Name: string | null;
  umpire1TeamName: string | null;
  umpire2TeamName: string | null;
  umpireTP1Id: number;
  umpireTP2Id: number;
  countOfUmpiresReq: number;
}

export type IdValue = {
  id: StringOrNumber;
  value: StringOrNumber;
};

export interface AddNewPlayers {
  firstName: string;
  lastName: string;
  jerseyNumber?: number;
  email?: string;
  phoneNumber?: number;
  customPlayerId: StringOrNumber;
  newPlayerId: number;
}

export interface BallObject {
  ball?: number;
  ballId?: number;
  ballType: string;
  ballInstance: number;
  ballRequestFrom?: string;
  batsman?: number;
  bowler?: number;
  clientId?: number;
  comment?: string;
  inningsNumber?: number;
  isFour?: boolean;
  isSaved?: boolean;
  isSix?: boolean;
  isAllOut: boolean;
  isSuperOver?: number;
  noBallCustomRuns?: number;
  outMethod?: string;
  outPerson?: number;
  over?: number;
  runner?: number;
  runs?: number | string;
  wicketTaker1?: number;
  wicketTaker2?: number;
  seriesType?: string;
  substituteName?: string;
  pitchMap?: string;
  direction?: string;
  isEditBall?: boolean;
  calculateBeforeApiCall?: boolean;
  isDelayedMatch?: boolean;
  actionsBeforeBall?: string[];
  drsLastBall?: (isDrs: boolean) => void;
  onCreateSuccessCallback?: () => void;
  isSelectPlayer?: boolean;
  passPreviousBall?: boolean;
  isNewBall?: boolean;
}

export interface BallDetails {
  ballType: string;
  runs: number;
  isFour?: boolean;
  isSix?: boolean;
}

export interface Batsman {
  id: number | null;
  name: string;
  balls: number;
  runs: number;
  "4s": number;
  "6s": number;
  sr: number;
}

export interface Bowler {
  id: number | null;
  name: string;
  balls: number;
  maiden: number;
  runs: number;
  wickets: number;
  economy: string;
}

export interface BattingStat {
  playerID: number;
  runsScored: number;
  ballsFaced: number;
  fours: number;
  sixers: number;
  firstName: string;
  lastName: string;
  matches: number;
  innings: number;
  notOuts: number;
  highestScore: number;
  ducks: number;
  twentyFives: number;
  fifties: number;
  seventyFives: number;
  hundreds: number;
  matchType: any;
  seriesType: string;
  points: number;
  teamId: number;
  leagueId: number;
  leagueName: any;
  teamCode: string;
  teamName: string;
  teamlogo_file_path: string;
  profilepic_file_path: string;
  playingRole: string;
  clubId: number;
  direction: any;
  bowlerBowlingStyle: any;
  strikeRate: string;
  average: string;
  matchYear: any;
  onlyFifties: number;
}

export interface BowlingStat {
  playerID: number;
  runs: number;
  balls: number;
  fourWickets: number;
  fiveWickets: number;
  firstName: string;
  lastName: string;
  matches: number;
  innings: number;
  maidens: number;
  wickets: number;
  wides: number;
  noBalls: number;
  hattricks: number;
  dotBalls: number;
  matchType: any;
  seriesType: string;
  points: number;
  teamId: number;
  catches: number;
  leagueId: number;
  leagueName: any;
  teamName: string;
  teamCode: string;
  teamlogo_file_path: string;
  profilepic_file_path: string;
  economy: string;
  playingRole: string;
  clubId: number;
  bbf: number;
  maxWickets: number;
  runsGiven: number;
  strikeRate: string;
  average: string;
  matchYear: any;
}

export interface PlayersBattingOrder {
  battingPosition: number;
  name: string;
  playerId: number;
}

export interface MatchData {
  allOutPoints: number;
  battingFirst: number;
  bonusRaidPoints: number;
  canAddPlayers: boolean;
  clubStructure: boolean;
  gameTime: number;
  impactPlayerTeam1Out: number;
  impactPlayerTeam2Out: number;
  isComplete: number;
  isCustomFormat: boolean;
  isDls: boolean;
  isFollowon: number;
  leagueExtrasInfo: LeagueExtrasInfo;
  matchDate: string;
  matchExtrasInfo: any;
  matchId: number;
  maximumPlayers: number;
  noOfInnings: number;
  noOfSets: number;
  noOfTurns: number;
  nonPlayingPlayers1: KeyValuePair;
  nonPlayingPlayers2: KeyValuePair;
  otherDivePoints: number;
  overs: number;
  oversPerPair: string;
  players1: KeyValuePair;
  players1BattingOrder: PlayersBattingOrder[];
  players2: KeyValuePair;
  players2BattingOrder: PlayersBattingOrder[];
  poleDivePoints: number;
  raidPoints: number;
  runsGainPerWicket: string;
  runsLostPerWicket: string;
  scorer: number;
  seriesName: string;
  seriesType: string;
  skyDivePoints: number;
  startingScore: string;
  status: string;
  strikeChange: number;
  t2RevisedOvers: number;
  t2Target: number;
  tacklePoints: number;
  team1WicketKeeper: number;
  team2WicketKeeper: number;
  teamOne: number;
  teamOneName: string;
  teamTwo: number;
  teamTwoName: string;
  tossWon: number;
  totalPointsPerSet: number;
  touchPoints: number;
}

export interface KeyValuePair {
  [key: string]: string;
}

export interface InningsDetails {
  overs?: string;
  score?: number;
  wickets?: number;
}

export interface IdValuePair {
  id: number;
  value: string;
}
