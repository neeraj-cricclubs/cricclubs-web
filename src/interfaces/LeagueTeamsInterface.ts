export interface TeamDetails {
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

export interface TeamPlayerData {
  canAddPlayer: number;
  canRemovePlayer: number;
  teamPlayers: TeamPlayer[];
}

export interface TeamPlayer {
  playerID: number;
  userId: number;
  firstName: string;
  lastName: string;
  profilepic_file_path: string;
  playingRole: string;
  category?: string;
}

interface LeagueExtraInfo {
  extrasAsGoodBalls: boolean;
  wideAsGoodBalls: boolean;
  noBallAsGoodBalls: boolean;
  runsForWide: number;
  runsForNoBall: number;
  oversForExtraConfigToBeApplied: number;
}

export interface SeriesDetails {
  leagueId: number;
  name: string;
  clubName: string;
  startDate: string;
  endDate: string;
  fixedFormatstartDate: string;
  winnerId: number;
  winnerName: string;
  isJointWinner: number;
  runnerId: number;
  runnerName: string;
  clubId: number;
  groups: number;
  winPoints: number;
  lossPoints: number;
  bonusPoints: number;
  superLeagueBonusPoints: number;
  tiePoints: number;
  abandonedPoints: number;
  maximumPlayers: number;
  teamLimit: number;
  maxOvers: number;
  ballType: string;
  seriesType: string;
  category: string;
  level: string;
  captainAddPlayers: boolean;
  hasDivisions: boolean;
  divisions: null | any; // Adjust the type based on the actual structure of divisions if available
  parent: number;
  parentLeagueName: string;
  matchLockDay: number;
  teamLockDay: number;
  teamUnlockDay: number;
  playerProfileLocked: boolean;
  info: string;
  clubStructureEnabled: boolean;
  hideSeries: boolean;
  t1_logo_file_path: string;
  t2_logo_file_path: string;
  lockAfterLiveScore: number;
  lockAfterManualScoreUpdate: number;
  playerRegAmout: number;
  teamRegAmout: number;
  currencyCode: null | string;
  teamCount: number;
  playerRegisterOnTeamLocked: number;
  allowSwitchTeams: number;
  playAnyTeamDivision: number;
  pairOvers: string;
  startScore: string;
  teamRunsLost: string;
  teamRunsGain: string;
  strikeChange: number;
  sortOrder: null | number;
  leagueSortOrder: number;
  logoPath: string;
  backGroundImagePath: string;
  canChangeBGImage: number;
  minMatchestoPlay: number;
  gameTime: number;
  isPowerPlayApplicable: number;
  seriesPowerPlays: any[]; // Adjust the type if seriesPowerPlays have a specific structure
  additionalLeagueId: number;
  isUmpireReportMandatory: number;
  isCaptainReportMandatory: number;
  isCaptainUmpireEmailReq: number;
  allSportsFeilds: null | any; // Adjust the type based on the actual structure
  pointsPerSet: number;
  noOfSets: number;
  touchPoints: number;
  skyDivePoints: number;
  poleDivePoints: number;
  otherDivePoints: number;
  allOutPoints: number;
  raidPoints: number;
  tacklePoints: number;
  bonusRaidPoints: number;
  noOfInnings: number;
  noOfTurns: number;
  countOfUmpiresReq: number;
  isNewpointsCalculation: number;
  ballsPerOver: number;
  status: string;
  leagueExtraInfo: LeagueExtraInfo;
  createdDate: string;
  seriesStatus: null | string;
  sca: boolean;
}
