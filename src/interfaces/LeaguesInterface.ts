export interface News {
  newsId: number;
  date: string;
  time: any;
  news: string;
  title: string;
  image: string;
  videoUrl: string;
  userName: string;
  isInternational: number;
  newsLink: string;
}

export interface Sponsors {
  sponsorId: number;
  title: string;
  link: string;
  text: string;
  imagePath: string;
}

export interface Numbers {
  matches: number;
  teams: number;
  players: number;
  balls: number;
  runs: number;
  wickets: number;
  fours: number;
  sixers: number;
  maidens: number;
  wides: number;
  noBalls: number;
  centuries: number;
  halfCenturies: number;
  twentyFives: number;
  ducks: number;
  fourWickets: number;
  fiveWickets: number;
  catches: number;
  runOuts: number;
  hattrick: number;
  highestTotal: number;
  lowestTotal: number;
  highestTeamName: string;
  lowestTeamName: string;
  highestRunsScoredPlayerRuns: number;
  highestRunsScoredPlayerTeamName: any;
  highestWicketTaker: number;
  highestPlayerName: any;
  highestWicketTakerName: any;
  leagueId: number;
  highestTeamLogo: string;
  lowestTeamLogo: string;
  highestRunsPlayerTeamLogo: any;
  highestWicketsPlayerTeamLogo: any;
  highestWicketsPlayerTeamName: any;
  runsGiven: number;
  ballsFaced: number;
  noOfWicketsInHighestTeamTotal: number;
  noOfWicketsInLowestTeamTotal: number;
  bestBowlingFigure: number;
  matchDls: boolean;
}

export interface PostsByLeaguePage {
  postId: string;
  content: string;
  imageUrl: string;
  videoUrl: string;
  title: string;
  createdTime: string;
  likedCount: string;
  disLikedCount: string;
  sharesCount: string;
  commentsCount: string;
  timeDifference: string;
  shareWith: string;
  feedDisplayReason: string;
  postUserId: number;
  postUserName: string;
  postUserProfilePicPath: string;
  postLeagueId: number;
  postLeaguePageId: string;
  postLeagueName: string;
  postLeagueLogoFilePath: string;
  isLiked: string;
  isDisLiked: string;
  imageMeta: string;
  titleMeta: string;
  descMeta: string;
  imageUrlMeta: string;
  matchId: number;
  clubId: number;
  pollId: number;
  sendCricClubsNotifications: number;
}

export interface SeriesList {
  seriesID: number;
  seriesName: string;
  seriesType: string;
  parentSeriesId: number;
  parentSeriesName: string;
  canUpdate: number;
  canDelete: number;
  year: string;
}

export interface LeagueDetails {
  clubId: number;
  clubName: string;
  pageId: any;
  logoFilePath: string;
  location: string;
  currentSeries: string;
  aboutClub: string;
  followersCount: number;
  following: number;
  backGroundImagePath: string;
  canApprovePlayers: number;
  canApproveProfileClaims: number;
  profileClaimsCount: number;
  approvePlayersCount: number;
  isAcademy: number;
  sport: string;
  isInternational: number;
}

export interface LeagueSocialDataProps {
  pageId: string; // UUID as a string
  followersCount: number; // Number of followers
  following: number; // Number o
}
export interface Article {
  articleId: number;
  title: string;
  date: string;
  time: any;
  article: string;
  image: string;
  userName: string;
}

export interface Series {
  canCreate: number;
  seriesList: SeriesList[];
}

export interface SeriesList {
  seriesID: number;
  seriesName: string;
  seriesType: string;
  parentSeriesId: number;
  parentSeriesName: string;
  canUpdate: number;
  canDelete: number;
  year: string;
}

export interface PointsTable {
  groupName: string;
  groupId: number;
  teams: Team[];
  selectedTeams: any;
}

export interface Team {
  matchSchedule: any[];
  team: TeamDetails;
  image: string;
  teamName: string;
}

export interface TeamDetails {
  teamID: number;
  teamName: string;
  teamCode: string;
  captain: number;
  viceCaptain: number;
  wicketKeeper: number;
  isActive: string;
  creationDate: string;
  matches: number;
  won: number;
  lost: number;
  tied: number;
  noResult: number;
  tie: number;
  abandoned: number;
  zeroPoint: number;
  points: number;
  runsScored: number;
  runsGiven: number;
  wicketsLost: number;
  wicketsTaken: number;
  ballsFaced: number;
  ballsBowled: number;
  netRunRate: number;
  league: any;
  leagueName: any;
  captainName: string;
  captainEmail: any;
  viceCaptainName: string;
  viceCaptainEmail: any;
  playersList: any;
  playerId: number;
  group: number;
  groupName: any;
  penalty: number;
  penaltyReason: string;
  penaltyNRR: number;
  penaltyNRRReason: string;
  superpenalty: number;
  superpenaltyReason?: string;
  superpenaltyNRR: number;
  superpenaltyNRRReason: string;
  information: string;
  locked: boolean;
  clubId: number;
  groundId: number;
  clubName: string;
  logo_file_path: string;
  custom_team_id: any;
  updatedBy: any;
  teamStatus: string;
  ratingCalcStr: string;
  rating: number;
  currentRating: number;
  noOfMatchesPlayed: number;
  backGroundImagePath: string;
  srcSite: any;
  srcLeagueId: number;
  srcTeamId: number;
  canPlayerRegisterOnTeamLocked: number;
  goalsScored: number;
  goalsConceded: number;
  goalDifference: number;
  coachId: number;
  adminEmail: any;
  adminName: any;
  adminPhone: any;
  captainPhone: any;
  onlyOmaniNationals: boolean;
  termsConditionsAccepted: boolean;
  secondaryContactName: any;
  secondaryContactEmail: any;
  secondaryContactNumber: any;
  status: number;
  bonusForKnockOutStage: number;
  silverWare: number;
  total: number;
  knockOutLoss: number;
  knockOutWon: number;
  superPenaltyNRR: number;
  superPenaltyNRRReason: string;
  teamNameEscapChar: string;
  superPenalty: number;
  superPenaltyReason: string;
  averagePoints: number;
}

export interface LeagueTeam {
  canCreate: number;
  teamsList: TeamsList[];
}

export interface TeamsList {
  groupName: string;
  groupId: number;
  teams: TeamListTeam[];
}

export interface TeamListTeam {
  teamID: number;
  teamName: string;
  teamCode: string;
  captainName: string;
  captain: number;
  viceCaptainName: string;
  viceCaptain: number;
  logo_file_path: string;
  groupName: any;
  group: number;
  canUpdate: number;
  canDelete: number;
  backGroundImagePath: string;
  maxPlayersPerRoaster: number;
}

export interface LeagueMatches {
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
  clubName: string;
  clubId: number;
  location?: string;
  canUpdate: number;
  canDelete: number;
  status: string;
  t2RevisedOvers: number;
  winner: number;
  isDls: boolean;
}

export interface LeagueSchedule {
  canCreate: number;
  canUpdate: number;
  canDelete: number;
  fixtureList: FixtureList[];
}

export interface FixtureList {
  fixtureId: number;
  teamOne: number;
  teamTwo: number;
  teamOneName: string;
  teamOneCode: string;
  teamTwoName: string;
  teamTwoCode: string;
  date: string;
  fixedFormatDate: string;
  time: string;
  matchId: number;
  matchType: string;
  location: string;
  googleMapsLink: string;
  umpire1: string;
  umpire2: string;
  umpire3: string;
  umpire4: string;
  umpire1Id: number;
  umpire2Id: number;
  umpire3Id: number;
  umpire4Id: number;
  umpire1Name: string;
  umpire2Name: string;
  umpire3Name: string;
  umpire4Name: string;
  matchManager: string;
  umpire1TeamId: number;
  umpire2TeamId: number;
  umpire3TeamId: number;
  umpire4TeamId: number;
  umpire1TPId: number;
  umpire2TPId: number;
  umpire1TPName: any;
  umpire2TPName: any;
  t1_logo_file_path: string;
  t2_logo_file_path: string;
  seriesType: string;
  seriesName: string;
  seriesId: number;
  ground: string;
  day: string;
  groundId: number;
  canUpdate: number;
  canDelete: number;
  isPlaying: boolean;
  statusDesc: string;
  scorerId: number;
  scorer2Id: number;
  scorerName: string;
  scorer2Name: any;
  comment: string;
  notes: string;
  countOfPlayerStatus: CountOfPlayerStatus;
}

export interface CountOfPlayerStatus {
  clubId: number;
  fixtureId: number;
  teamId: number;
  countOfAvailablePlayers: number;
  countOfNotAvailablePlayers: number;
  countOfNotSurePlayers: number;
  countOfSelectedPlayers: number;
  isTeamFinalized: boolean;
}
export interface CoverPhoto {
  albumId: number;
  photoId: number;
  description: string | null;
  videoLink: string | null;
  date: string | null;
  imagePath: string;
}

export interface AlbumsDataResponse {
  albumId: number;
  name: string;
  albumDate: string;
  coverPhoto: CoverPhoto;
  noOfPhotos: number;
  createdUser: string | null;
  photos?: any[];
}

export interface Document {
  documentId: number; // Unique identifier for the document
  name: string; // Name of the document
  description: string; // Description of the document
  url: string; // URL to access the document
  date: string; // Date associated with the document, formatted as YYYY/MM/DD
  size: number; // Size of the document in bytes
}

export interface PlayerStats {
  type: string;
  category: string;
  value: string;
  playerName: string;
  playerId: number;
  teamName: string;
  profilepic_file_path: string;
}

export interface PlayerRankings {
  playerID: number;
  firstName: string;
  lastName: string;
  profilepic_file_path: string;
  battingPoints: number;
  bowlingPoints: number;
  fieldingPoints: number;
  otherPoints: number;
  total: number;
}

export interface FieldingStats {
  playerID: number;
  firstName: string;
  lastName: string;
  totalMatches: number;
  catches: number;
  wkcatches: number;
  direct: number;
  indirect: number;
  stumpings: number;
  total: number;
  profilepic_file_path: string;
  teamId: number;
  teamName: string;
  matchType: any;
  teamlogo_file_path: string;
  playingRole: string;
}

export interface BowlingStats {
  playerID: number;
  runs: number;
  balls: number;
  fourWickets: number;
  fiveWickets: number;
  firstName: string;
  lastName: string;
  matches: number;
  innings: number;
  wickets: number;
  points: number;
  profilepic_file_path: string;
  teamId: number;
  catches: number;
  leagueId: number;
  leagueName: any;
  teamName: string;
  teamCode: string;
  matchyear: any;
  teamlogo_file_path: string;
  economy: any;
  playingRole: string;
  dotBalls: number;
}

export interface BattingStats {
  seriesName: string;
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
  hundreds: number;
  fifties: number;
  profilepic_file_path: string;
  teamId: number;
  leagueId: number;
  leagueName: any;
  teamCode: string;
  teamName: string;
  matchyear: any;
  teamlogo_file_path: string;
  playingRole: string;
}
