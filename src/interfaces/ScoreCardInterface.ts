import {BallLengthTypes} from '../components/ScoreCardPitchMapAnalytics/ScoreCardPitchMapAnalytics.helpers';

export interface GetBallByBall {
  latestBatting: LatestBatting;
  latestBowling: LatestBowling;
  innings1Balls: Innings1Balls;
  innings2Balls: Innings2Balls;
  superOverInnings1Balls: any;
  superOverInnings2Balls: any;
  innings3Balls: any;
  innings4Balls: any;
  timestamp: string;
}

export interface LatestBatting {
  batsman1: Batsman;
  batsman2: Batsman;
}

export interface Batsman {
  playerID: number;
  runsScored: number;
  ballsFaced: number;
  fours: number;
  sixers: number;
  firstName: string;
  lastName: string;
  outStringNoLink: any;
  outStringNickNamesNoLink: any;
  profilepic_file_path: string;
  matches: number;
  howOut: string;
  isOut: string;
  nickName: string;
  wicketTaker1: string;
  wicketTaker2: string;
  battingStyle: string;
  impactPlayerIn: boolean;
  impactPlayerOut: boolean;
}

export interface LatestBowling {
  bowler1: Bowler;
  bowler2: Bowler;
}

export interface Bowler {
  matchID: number;
  playerID: number;
  teamId: number;
  balls: number;
  runs: number;
  wides: number;
  noBalls: number;
  hattricks: number;
  dotBalls: number;
  wickets: number;
  maidens: number;
  firstName: string;
  lastName: string;
  innings: number;
  profilepic_file_path: string;
  overs: string;
  matches: number;
  bowlingStyle: string;
  impactPlayerIn: boolean;
  impactPlayerOut: boolean;
  isSecondary: boolean;
}

export interface Innings1Balls {
  runs: number;
  overs: string;
  teamName: string;
  teamLogoPath: string;
  rcb: string;
  oversMap: OversMap;
}

export interface OversMap {
  Over0: Over;
  Over1: Over;
}

export interface ScoreCardBall {
  over: number;
  ball: number;
  ballType: string;
  commentary: string;
  runs: number;
  runsDisplay: string;
  direction: string;
  pitchMap: string;
  strikerName: string;
  nonStrikerName: string;
  bowlerName: string;
  bowler: number;
  striker: number;
  nonStriker: number;
  isSuperOver: number;
  createdAt: string;
  lastModifiedAt: any;
}

export interface Over {
  runs: number;
  rcb: string;
  runRate: string;
  batsmanName: string;
  runnerName: string;
  batsmanRuns: number;
  runnerRuns: number;
  batsmanBalls: number;
  runnerBalls: number;
  bowlerName: string;
  bowlerBalls: number;
  bowlerMaidens: number;
  bowlerRuns: number;
  bowlerWickets: number;
  balls: ScoreCardBall[];
  overNum: number;
}

export interface Innings2Balls {
  runs: number;
  overs: string;
  teamName: string;
  teamLogoPath: string;
  rcb: string;
  oversMap: OversMap2;
}

export interface OversMap2 {
  Over0: Over02;
  Over1: Over12;
}

export interface Over02 {
  runs: number;
  rcb: string;
  runRate: string;
  batsmanName: string;
  runnerName: string;
  batsmanRuns: number;
  runnerRuns: number;
  batsmanBalls: number;
  runnerBalls: number;
  bowlerName: string;
  bowlerBalls: number;
  bowlerMaidens: number;
  bowlerRuns: number;
  bowlerWickets: number;
  balls: Ball3[];
  overNum: number;
}

export interface Ball3 {
  over: number;
  ball: number;
  ballType: string;
  commentary: string;
  runs: number;
  runsDisplay: string;
  direction: string;
  pitchMap: string;
  strikerName: string;
  nonStrikerName?: string;
  bowlerName?: string;
  bowler: number;
  striker: number;
  nonStriker: number;
  isSuperOver: number;
}

export interface Over12 {
  runs: number;
  rcb: string;
  runRate: string;
  batsmanName: string;
  runnerName: string;
  batsmanRuns: number;
  runnerRuns: number;
  batsmanBalls: number;
  runnerBalls: number;
  bowlerName: string;
  bowlerBalls: number;
  bowlerMaidens: number;
  bowlerRuns: number;
  bowlerWickets: number;
  balls: Ball4[];
  overNum: number;
}

export interface Ball4 {
  over: number;
  ball: number;
  ballType: string;
  commentary: string;
  runs: number;
  runsDisplay: string;
  direction: string;
  pitchMap: string;
  strikerName: string;
  nonStrikerName: string;
  bowlerName: string;
  bowler: number;
  striker: number;
  nonStriker: number;
  isSuperOver: number;
}

type OverKey<T extends number> = `over${T}`;

interface Overr {
  ball: number;
  wicket: number;
}

type Overs<T extends number> = {
  [K in OverKey<T>]: Overr;
};

const overss: Overs<5> = {
  over0: {ball: 1, wicket: 1},
  over1: {ball: 1, wicket: 1},
  over2: {ball: 1, wicket: 1},
  over3: {ball: 1, wicket: 1},
  over4: {ball: 1, wicket: 1},
  // up to over4, since T was 5 (allowing keys "over0" to "over4")
};
export interface Player {
  playerID: number;
  playerName: string;
  profilepic_file_path: string;
  role: string;
  capOrViceCapOrWk: string;
}

export interface ManOfTheMatch {
  playerId: number;
  playerName: string;
  profilePicFilePath: string;
  runsScored: number;
  wickets: number;
  catches: number;
  teamName: string;
  goalsScored: number;
  assists: number;
  goalsSaved: number;
}

export interface MatchInfo {
  fixtureId: number;
  seriesName: string;
  seriesType: string;
  matchType: string;
  timings: string;
  teamOne: number;
  teamOneName: string;
  teamTwo: number;
  teamTwoName: string;
  location: string;
  team1Players: Player[];
  team2Players: Player[];
  team1NonPlayingPlayers: Player[];
  team2NonPlayingPlayers: Player[];
  team1SubPlayers: Player[] | null;
  team2SubPlayers: Player[] | null;
  umpires: string;
  manOfTheMatch: ManOfTheMatch;
  canUpdateMatchSummary: number;
  canCreateUmpireReport: number;
  canCreateCaptainReport: number;
  canAddPhotos: number;
  sportId: number;
  team1Captain: number;
  team2Captain: number;
  team1WicketKeeper: number;
  team2WicketKeeper: number;
  matchOvers: number;
}

export interface MatchInfoHeaders {
  matchID: number;
  matchType: string;
  fixtureId: number;
  teamOne: number;
  teamOneName: string;
  teamOneCode: string;
  t1_logo_file_path: string;
  teamTwo: number;
  teamTwoName: string;
  teamTwoCode: string;
  t2_logo_file_path: string;
  matchOvers: number;
  matchDate: string;
  tossDetails: string;
  tossWon: number;
  battingFirst: number;
  comment: string | null;
  innings1Total: {
    runs: number;
    wickets: number;
    overs: string;
  } | null;
  innings2Total: {
    runs: number;
    wickets: number;
    overs: string;
  } | null;
  innings3Total: {
    runs: number;
    wickets: number;
    overs: string;
  } | null;
  innings4Total: {
    runs: number;
    wickets: number;
    overs: string;
  } | null;
  likesCount: number;
  commentsCount: number;
  viewsCount: number;
  location: string | null;
  isComplete: number;
  result: string;
  live_streaming_link: string;
  t2Target: number;
  t2RevisedOvers: number;
  umpire1Name: string;
  umpire2Name: string;
  winner: number;
  canDeleteScoreCard: number;
  status: string;
  isFollowOn: number;
  isFirstInningsCompleted: number;
  matchDocLinks: string | null;
  association: string;
  isDls: boolean;
}

export interface MatchResultsAtGround {
  matchesWonBattingFirst: number;
  matchesWonBattingSecond: number;
  avgScoreBattingFirst: number;
  avgScoreBattingSecond: number;
  totalMatches: number;
  location: string | null;
  address: string | null;
}

export interface RecentForms {
  [teamName: string]: string[];
}

export interface PreviousEncounters {
  matchId: number;
  teamOne: number;
  teamOneName: string;
  teamOneCode: string;
  teamTwo: number;
  teamTwoName: string;
  teamTwoCode: string;
  overs: number;
  matchDate: string;
  t1total: number;
  t2total: number;
  t1balls: number;
  t2balls: number;
  t1wickets: number;
  t2wickets: number;
  t1_1total: number;
  t2_1total: number;
  t1_1balls: number;
  t2_1balls: number;
  t1_1wickets: number;
  t2_1wickets: number;
  t1_2total: number;
  t2_2total: number;
  t1_2balls: number;
  t2_2balls: number;
  t1_2wickets: number;
  t2_2wickets: number;
  matchType: string;
  isComplete: number;
  lastUpdatedDate: string;
  timeSinceLastUpdate: string;
  result: string;
  t1_logo_file_path: string;
  t2_logo_file_path: string;
  live_streaming_link: string;
  isFollowon: number;
  seriesType: string;
  seriesName: string;
  clubName: string | null;
  clubId: number;
  location: string;
  canUpdate: number;
  canDelete: number;
  status: string;
  t2RevisedOvers: number;
  winner: number;
  isDls: boolean;
}

export interface PlayerBattingStats {
  playerID: number;
  runsScored: number;
  ballsFaced: number;
  fours: number;
  sixers: number;
  firstName: string;
  lastName: string;
  outStringNoLink: string | null;
  outStringNickNamesNoLink: string | null;
  profilepic_file_path: string;
  matches: number;
  howOut: string;
  isOut: string;
  nickName: string;
  wicketTaker1: string;
  wicketTaker2: string;
  battingStyle: string;
  impactPlayerIn: boolean;
  impactPlayerOut: boolean;
  teamName?: string;
  isBatter?: boolean;
  isBowler?: boolean;
}

export interface PlayerBowlingStats {
  matchID: number;
  playerID: number;
  teamId: number;
  balls: number;
  runs: number;
  wides: number;
  noBalls: number;
  hattricks: number;
  dotBalls: number;
  wickets: number;
  maidens: number;
  firstName: string;
  lastName: string;
  innings: number;
  profilepic_file_path: string;
  overs: number | null;
  matches: number;
  bowlingStyle: string | null;
  impactPlayerIn: boolean;
  impactPlayerOut: boolean;
  isSecondary: boolean;
  teamName?: string;
  isBatter?: boolean;
  isBowler?: boolean;
}

export interface PlayersToWatchOutProps {
  teamOneBattingStats: PlayerBattingStats[];
  teamTwoBattingStats: PlayerBattingStats[];
  teamOneBowlingStats: PlayerBowlingStats[];
  teamTwoBowlingStats: PlayerBowlingStats[];
}

export interface ScoreCardData {
  matchInfo: MatchInfo;
  innings1: Innings;
  innings2: Innings;
  innings3: Innings;
  innings4: Innings;
  partnershipMap: any;
  // partnershipMap: PartnershipMap;
}

export interface MatchInfo {
  teamOne: number;
  teamOneName: string;
  teamTwo: number;
  teamTwoName: string;
  overs: number;
  isUmpireReportRequired: number;
  isCaptainReportRequired: number;
  isFollowOn: number;
  team1Captain: number;
  team2Captain: number;
  team1WicketKeeper: number;
  team2WicketKeeper: number;
}

export interface Innings {
  runRate: string;
  rrr: any;
  extras: Extras;
  total: number;
  overs: string;
  teamId: number;
  teamName: string;
  wickets: number;
  batting: Batting[];
  bowling: Bowling[];
  fallOfWickets: FallOfWicket[];
}

export interface Extras {
  b: number;
  lb: number;
  nb: number;
  wd: number;
  pn: number;
}

export interface Batting {
  playerID: number;
  runsScored: number;
  ballsFaced: number;
  fours: number;
  sixers: number;
  firstName: string;
  lastName: string;
  outStringNoLink: string;
  outStringNickNamesNoLink: string;
  profilepic_file_path: string;
  matches: number;
  howOut: string;
  isOut: string;
  nickName: string;
  wicketTaker1: string;
  wicketTaker2: string;
  battingStyle: string;
  impactPlayerIn: boolean;
  impactPlayerOut: boolean;
}

export interface Bowling {
  matchID: number;
  playerID: number;
  teamId: number;
  balls: number;
  runs: number;
  wides: number;
  noBalls: number;
  hattricks: number;
  dotBalls: number;
  wickets: number;
  maidens: number;
  firstName: string;
  lastName: string;
  innings: number;
  profilepic_file_path: string;
  overs: any;
  matches: number;
  bowlingStyle: string;
  impactPlayerIn: boolean;
  impactPlayerOut: boolean;
  isSecondary: boolean;
}

export interface FallOfWicket {
  playerId: number;
  playerName: string;
  total: string;
}

export interface PartnershipMap {
  '1-1': N11[];
  '1-2': N11[];
  '2-1': N11[];
}

export interface N11 {
  outPlayerId: number;
  outPlayerScore: number;
  outPlayerBalls: number;
  otherPlayerId: number;
  otherPlayerScore: number;
  otherPlayerBalls: number;
  teamTotal: number;
  teamBalls: number;
  partnershipTotalRuns: number;
  partnershipTotalBalls: number;
  overNumber: number;
  ballNumber: number;
  profilepic_file_path: string;
  isOut: boolean;
  isRetired: boolean;
}

export interface CheckBoxItem {
  id: number;
  label: BallLengthTypes;
  value: BallLengthTypes;
}

export interface GalleryItem {
  id: number;
  creationTime: string; // Use Date if you plan to parse it into a Date object
  galleryType: string;
  path: string;
  uploadedBy: number;
  title: string;
  description: string;
  clubId: number;
  galleryId: number;
  associationType: string;
  associationId: number;
  ballNum: number;
  overNum: number;
  teamId: number;
}

interface PlayerStats {
  batsmanName: string;
  runsScored: number;
  ballsFaced: number;
  isOut: string | null;
}

interface BowlerStats {
  bowlerName: string;
  overs: string;
  maidens: number;
  runsGiven: number;
  wickets: number;
}

export interface CurrentBowler {
  bowlerName: string;
  overs: string;
  maidens: number;
  runsGiven: number;
  wickets: number;
}

export interface CurrentBatsman {
  batsmanName: string;
  runsScored: number;
  ballsFaced: number;
  isOut: string | null;
}

export interface ScoreCardSummaryProps {
  leagueName: string;
  leagueLogoPath: string | null;
  seriesName: string;
  matchDate: string;
  tossResult: string;
  isCompleted: number; // 0 or 1
  team1Name: string;
  team2Name: string;
  team1LogoPath: string | null;
  team2LogoPath: string | null;
  team1Score: number;
  team1Score1?: number | null;
  team1Score2?: number | null;
  team1Overs: string | null;
  team1Overs1?: string | null;
  team1Overs2?: string | null;
  team1Wickets: number;
  team1Wickets1?: number | null;
  team1Wickets2?: number | null;
  team2Score: number;
  team2Score1?: number | null;
  team2Score2?: number | null;
  team2Overs: string | null;
  team2Overs1?: string | null;
  team2Overs2?: string | null;
  team2Wickets: number;
  team2Wickets1?: number | null;
  team2Wickets2?: number | null;
  matchResult: string | null;
  currentBatsman?: CurrentBatsman | null;
  currentRunner?: CurrentBatsman | null;
  currentBowler?: CurrentBowler | null;
  currentInnings?: number;
  matchStatus?: string | null;
  team1TopBatsman?: PlayerStats[] | null;
  team1TopBowlers?: BowlerStats[] | null;
  team2TopBatsman?: PlayerStats[] | null;
  team2TopBowlers?: BowlerStats[] | null;
  team1TopBatsman2?: PlayerStats[] | null;
  team1TopBowlers2?: BowlerStats[] | null;
  team2TopBatsman2?: PlayerStats[] | null;
  team2TopBowlers2?: BowlerStats[] | null;
  isFollowon: number; // 0 or 1
  seriesType?: string | null;
}
