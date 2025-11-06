export interface UserDetails {
  playerID: number;
  userId: number;
  email: any;
  phone: any;
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  battingStyle: string;
  bowlingStyle: string;
  address: string;
  playingRole: string;
  profileImagePath: string;
  backGroundImagePath: string;
  claimStatus: string;
  allowProfileClaim: number;
  followedCount: string;
  followedByCount: string;
  connectedCount: string;
  isConnected: string;
  isConnectRequested: string;
  isFollowing: string;
  canEdit: number;
  sportTypes: string[];
  jerseyNumber: string;
  age: number;
  allTeams: any;
  playerProfileLocked: boolean;
  seriesLocked: string;
  currentTeam: any;
}

export interface UserSocialDetails {
  followedCount: string;
  followedByCount: string;
  connectedCount: string;
  isConnected: string;
  isConnectRequested: string;
  isFollowing: string;
  isBlocked: string;
  isConnectRequestedBy: string;
}

export interface PlayerStats {
  battingStats: BattingStat[];
  bowlingStats: BowlingStat[];
  feildingStats: any;
  playerOtherClubStats: any;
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

export interface MyLeague {
  clubId: number;
  clubName: string;
  logo_file_path?: string;
  location: string;
  status: any;
  role: string;
  isAcademy: number;
  allowPlayerCustomId: number;
  sport: string;
}

export interface Connection {
  userId: number;
  firstName: string;
  lastName: string;
  profileImagePath: string;
  status: string;
  isConnected: number;
  connectCount: number;
  isFollowing: number;
  isConnectRequested: number;
  isConnectRequestedBy: number;
  claimStatus: string;
}

export interface Followers {
  userId: number;
  firstName: string;
  lastName: string;
  profileImagePath: string;
  status: string;
  isConnected: number;
  connectCount: number;
  isFollowing: number;
  isConnectRequested: number;
  isConnectRequestedBy: number;
  claimStatus: string;
}

export interface MyMatches {
  cricketMatches: CricketMatch[];
  footBalllMatches: FootBalllMatch[];
  volleyballMatches: any[];
  kabaddiMatches: any[];
  khoKhoMatches: any[];
  badmintonMatches: any[];
}

export interface CricketMatch {
  clubId: number;
  clubName: string;
  matchId: number;
  matchDate: string;
  matchDateFormated: string;
  day: string;
  isComplete: number;
  overs: number;
  winner: number;
  teamOne: number;
  teamOneName: string;
  teamOneCode: any;
  teamTwo: number;
  teamTwoName: string;
  teamTwoCode: any;
  t1_logo_file_path: string;
  t2_logo_file_path: string;
  isFollowon: number;
  seriesId: number;
  seriesType: string;
  seriesName: string;
  timeSinceLastUpdate: string;
  lastUpdatedDate: string;
  matchType: string;
  result: string;
  liveStreamLink: string;
  location: any;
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
  status: string;
  t2RevisedOvers: number;
  playerRole: string;
  isDls: boolean;
}

export interface FootBalllMatch {
  clubId: number;
  clubName: string;
  matchId: number;
  matchDate: string;
  matchDateFormated: string;
  day: string;
  isComplete: number;
  overs: number;
  winner: number;
  teamOne: number;
  teamOneName: string;
  teamOneCode: any;
  teamTwo: number;
  teamTwoName: string;
  teamTwoCode: any;
  t1_logo_file_path: string;
  t2_logo_file_path: string;
  isFollowon: number;
  seriesId: number;
  seriesType: string;
  seriesName: string;
  timeSinceLastUpdate: string;
  lastUpdatedDate: string;
  matchType: string;
  result: any;
  liveStreamLink: any;
  location: any;
  t1Goals: number;
  t2Goals: number;
  status: string;
  playerRole: string;
  canUpdate: number;
  canDelete: number;
  goalsList: GoalsList[];
}

export interface GoalsList {
  matchId: number;
  playerId: number;
  playerName?: string;
  teamId: number;
  incidentTime: string;
}
