import { createSelector } from "@reduxjs/toolkit";
import { getMatchScorecardData } from "../screens/ScoreCardScreen/ScoreCardScreen.helpers";
import store, { ReducerState } from "./store";

export const getLeagueData = (key: string) => {
  const clubId = store?.getState()?.league?.selectedLeague?.clubId;
  return store?.getState()?.league?.[clubId]?.data?.[key];
};

export const getTeamData = (key: string) => {
  const teamId = store?.getState()?.leagueTeam?.selectedTeam;
  return store?.getState()?.leagueTeam?.[teamId]?.data?.[key];
};

export const getUserData = (key: string) => {
  const id =
    store?.getState()?.userProfile?.selectedUserId ??
    store?.getState()?.userProfile?.selectedPlayerId;
  return store?.getState()?.userProfile?.[id]?.data?.[key];
};

export const getStrikerData = (state: ReducerState) => {
  return state.continueScoring?.striker;
};

export const getNonStrikerData = (state: ReducerState) => {
  return state.continueScoring?.nonStriker;
};

export const getBowlerData = (state: ReducerState) => {
  return state.continueScoring?.bowler;
};

export const getPrevBowlerData = (state: ReducerState) => {
  return state.continueScoring?.prevBowler;
};

export const getBowlerDetails = (state: ReducerState) => {
  return state.continueScoring?.bowler;
};

export const getActionsData = (state: ReducerState) => {
  return state.actions?.actionsData;
};

export const getBallsPerOver = (state: ReducerState) => {
  return state.continueScoring?.ballsPerOver;
};

export const getBattingTeamPlayers = (state: ReducerState) => {
  return state.continueScoring?.battingTeamPlayers;
};

export const getBowlingTeamPlayers = (state: ReducerState) => {
  return state.continueScoring?.bowlingTeamPlayers;
};

export const getLiveMatchDetails = (state: ReducerState) => {
  return state.continueScoring?.liveMatchDetails;
};

export const getClubDetails = (state: ReducerState) => {
  return state.liveScoring.selectedClub;
};

export const getOutPlayersList = (state: ReducerState) => {
  return state.continueScoring?.outPlayersList;
};

export const getAllInningsData = (state: ReducerState) => {
  return state.continueScoring?.allInningsData;
};

export const getPlayersBattingOrder = (state: ReducerState) => {
  return state.continueScoring?.playersBattingOrder;
};

export const getCurrentInningNumber = (state: ReducerState) => {
  return state.continueScoring?.currentInningsNumber;
};

export const getCurrentInningBalls = (state: ReducerState) => {
  return state.continueScoring?.currentInningsBalls;
};

export const getSelectedFixtureDetails = (state: ReducerState) => {
  return state.liveScoring?.selectedFixtureDetails;
};

export const getCurrentMatchBalls = (state: ReducerState) => {
  return state.continueScoring?.ballsData;
};

export const getChangeTossState = (state: ReducerState) => {
  return state.continueScoring?.isChangeTossRequested;
};

export const getIsEndMatchClicked = (state: ReducerState) => {
  return state.actions?.isEndMatchClicked;
};

export const getParScoreData = (state: ReducerState) => {
  return state.parScore;
};

export const getIsSecondInningsClicked = (state: ReducerState) => {
  return state.actions?.isSecondInningsClicked;
};

export const getIsThirdInningsClicked = (state: ReducerState) => {
  return state.actions?.isThirdInningsClicked;
};
export const getIsFourthInningsClicked = (state: ReducerState) => {
  return state.actions?.isFourthInningsClicked;
};

export const getBattingTeamName = (state: ReducerState) => {
  return state.continueScoring?.battingTeamName;
};

export const getBowlingTeamName = (state: ReducerState) => {
  return state.continueScoring?.bowlingTeamName;
};

export const getMaxBallsPerOver = (state: ReducerState) => {
  return state.actions?.actionsData?.maxBallsPerOver;
};

export const getIgnoreExtrasLastOvers = (state: ReducerState) => {
  return state.continueScoring?.ignoreExtrasLastOvers;
};

export const getIgnoreWidesLastOvers = (state: ReducerState) => {
  return state.continueScoring?.ignoreWidesLastOvers;
};

export const getIgnoreNoBallsLastOvers = (state: ReducerState) => {
  return state.continueScoring?.ignoreNoBallsLastOvers;
};

export const getNetInfoSlice = (state: ReducerState) => {
  return state.netInfo.isConnected;
};

export const getSelectedLiveScoringTab = (state: ReducerState) => {
  return state.liveScoringSelectedTab?.selectedTab;
};

export const getIsSuperOverClicked = (state: ReducerState) => {
  return state.continueScoring?.isSuperOverClicked;
};

export const getStreamBalanceCount = (state: ReducerState) => {
  return state.streamBalance?.data;
};

export const getStreamBalanceLoading = (state: ReducerState) => {
  return state.streamBalance.meta.isLoading;
};

export const getSeriesList = (state: ReducerState) => {
  return state.liveScoring.seriesList;
};

export const getDeleteBallIds = (state: ReducerState) => {
  return state.continueScoring?.deleteBallIds;
};

export const getIsUndoClicked = (state: ReducerState) =>
  state.continueScoring?.isUndoClicked;

export const getPlayersBattiongPositions = (state: ReducerState) =>
  state.createMatch.playersBattingPositions;

export const getAddRemovePlayersType = (state: ReducerState) =>
  state.actions?.addRemoveType;

export const getAddedTeamOnePlayers = (state: ReducerState) =>
  state.addRemovePlayers.addedTeamOnePlayers;

export const getAddedTeamTwoPlayers = (state: ReducerState) =>
  state.addRemovePlayers.addedTeamTwoPlayers;

export const getRemovedTeamOnePlayers = (state: ReducerState) =>
  state.addRemovePlayers.removedTeamOnePlayers;

export const getRemovedTeamTwoPlayers = (state: ReducerState) =>
  state.addRemovePlayers.removedTeamTwoPlayers;

export const getAllBallsClientIds = (state: ReducerState) =>
  state.continueScoring?.updatedBallsInServerClientIds;

export const getNoInternetInfo = (state: ReducerState) => state.noInternetSlice;

export const getIsConnected = (state: ReducerState) =>
  state.netInfo.isConnected;

export const getMyMatchesLoading = (state: ReducerState) =>
  state.myMatches.meta.isLoading;

export const getMyMatchesData = (state: ReducerState) => state.myMatches.data;

export const getMyTeamsData = (state: ReducerState) => state.myTeams?.data;

export const getBallByBall = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  return getMatchScorecardData({ matchId, key: "getBallByBallData" });
};

export const getMatchInfo = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  return getMatchScorecardData({ matchId, key: "matchInfo" });
};

export const getMatchInfoLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.isLoading;

export const getmatchInfoHeadersLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.matchInfoHeadersLoading;

export const getMatchInfoHeaders = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  return getMatchScorecardData({ matchId, key: "matchInfoHeaders" });
};

export const getMatchResultsAtGroundLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.matchResultsAtGroundLoading;

export const getMatchResultsAtGround = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;

  const fixtureId = getMatchScorecardData({
    matchId,
    key: "matchInfoHeaders",
  })?.fixtureId;

  return getMatchScorecardData({ fixtureId, key: "matchResultsAtGround" });
};

export const getRecentFormsLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.recentFormsLoading;

export const getRecentForms = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  const fixtureId = getMatchScorecardData({
    matchId,
    key: "matchInfo",
  })?.fixtureId;
  return getMatchScorecardData({ fixtureId, key: "recentForms" });
};

export const getPreviousEncountersLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.previousEncountersLoading;

export const getPreviousEncounters = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  const fixtureId = getMatchScorecardData({
    matchId,
    key: "matchInfo",
  })?.fixtureId;
  return getMatchScorecardData({ fixtureId, key: "previousEncounters" });
};

export const getPlayersToWatchOutLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.playersToWatchOutLoading;

export const getPlayersToWatchOut = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  const fixtureId = getMatchScorecardData({
    matchId,
    key: "matchInfo",
  })?.fixtureId;
  return getMatchScorecardData({ fixtureId, key: "playersToWatchOut" });
};

export const getSelectedMatch = (state: ReducerState) =>
  state.myMatches.selectedMatch;

export const getScoreCard = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  return state.scoreCardSlice?.[matchId]?.data?.scoreCardData;
};

export const getIsBeginFixtureCardAnimation = (state: ReducerState) =>
  state.fixtureCardAnimation.beginAnimation;

export const getChartDataSetsData = (state: ReducerState) =>
  state.analytics.chartDataSets;

export const getOverByOverChartData = (state: ReducerState) =>
  state.analytics?.overByOverChartData;

export const getOverByOverXlabelInterval = (state: ReducerState) =>
  state.analytics?.overByOverXlabelInterval;

export const getWormChartData = (state: ReducerState) =>
  state.analytics?.wormChartData;

export const getRunRateChartData = (state: ReducerState) =>
  state.analytics?.runRateChartData;

export const getTypesOfRunsChartData = (state: ReducerState) =>
  state.analytics?.typesOfRunsChartData;

export const getChartDataSetsDataLoading = (state: ReducerState) =>
  state.analytics.meta.chartDataSetsLoading;

export const getBoundryPercentagePerBallLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.boundryPercentagePerBallLoading;

export const getBoundryPercentagePerBall = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  return state.scoreCardSlice?.[matchId]?.data?.boundryPercentagePerBall;
};

export const getOutTypesBreakdownLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.outTypesBreakdownLoading;

export const getOutTypesBreakdown = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  return state.scoreCardSlice?.[matchId]?.data?.outTypesBreakdown;
};

export const getGalleryImagesLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.galleryImagesLoading;

export const getGalleryImages = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  return state.scoreCardSlice?.[matchId]?.data?.galleryImages;
};

export const getBallbyBallProgressionLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.ballbyBallProgressionLoading;

export const getBallbyBallProgression = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  return state.scoreCardSlice?.[matchId]?.data?.ballbyBallProgression;
};

export const getRunsBreakdownLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.runsBreakdownLoading;

export const getRunsBreakdown = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  return state.scoreCardSlice?.[matchId]?.data?.runsBreakdown;
};

export const getDotBallsPercentageLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.dotBallsPercentageLoading;

export const getDotBallsPercentage = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  return state.scoreCardSlice?.[matchId]?.data?.dotBallsPercentage;
};

export const getBoundaryBallPercentageLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.boundaryBallPercentageLoading;

export const getBoundaryBallPercentage = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  return state.scoreCardSlice?.[matchId]?.data?.boundaryBallPercentage;
};

export const getScoreCardSummaryLoading = (state: ReducerState) =>
  state.scoreCardSlice?.meta?.scoreCardSummaryLoading;

export const getScoreCardSummary = (state: ReducerState) => {
  const matchId = state?.myMatches?.selectedMatch?.matchId;
  return state.scoreCardSlice?.[matchId]?.data?.scoreCardSummary;
};

export const getSelectedLeague = (state: ReducerState) =>
  state.league.selectedLeague;

export const getLeagueDetails = (state: ReducerState) =>
  getLeagueData("leagueDetails");

export const getSponsors = (state: ReducerState) => getLeagueData("sponsers");

export const getNews = (state: ReducerState) => getLeagueData("news");

export const getInternationalNews = (state: ReducerState) =>
  state.league.internationalNews;

export const getMySchedulesLoading = (state: ReducerState) =>
  state.mySchedules.meta.isLoading;

export const getMySchedulesData = (state: ReducerState) =>
  state.mySchedules.mySchedules;

export const getSelectedScheduleData = (state: ReducerState) =>
  state.mySchedules.selectedSchedule;

export const getAvailabilityStatusLoading = (state: ReducerState) =>
  state.mySchedules.meta?.availabilityStatusDataLoading;

export const getAvailabilityStatusData = (state: ReducerState) =>
  state.mySchedules.availabilityStatusData;

export const getLeagueSocialData = (state: ReducerState) =>
  getLeagueData("leagueSocialData");

export const getAppLoader = (state: ReducerState) => state.loader.loading;

export const getBlogs = (state: ReducerState) => getLeagueData("articles");

export const getClubsList = (state: ReducerState) => state.league?.clubsList;

export const getLeaguesSeriesList = (state: ReducerState) =>
  getLeagueData("seriesList")?.seriesList;

export const getTransformedSeriesList = (state: ReducerState) =>
  getLeagueData("transformedSeriesList");

export const getLeagueTeamFilter = (state: ReducerState) =>
  getLeagueData("leagueTeamFilter");

export const getShowShareActionSheet = (state: ReducerState) =>
  getLeagueData("showShareActionSheet");

export const getShowShareActionSheetForSeries = (state: ReducerState) =>
  state?.leagueSeries?.showShareActionSheetForSeries;

export const getShowShareActionSheetForTeam = (state: ReducerState) =>
  state?.leagueTeam?.showShareActionSheetForTeam;

export const getShowShareActionSheetForUserProfile = (state: ReducerState) =>
  state?.userProfile?.showShareActionSheetForUserProfile;

export const getIsControlPanelOpen = (state: ReducerState) =>
  getLeagueData("isControlPanelOpen");

export const getBattingStatsFilters = (state: ReducerState) =>
  getLeagueData("battingStatsFilters");

export const getMatchesResultFilter = (state: ReducerState) =>
  getLeagueData("matchesResultFilter");

export const getBowlingStatsFilters = (state: ReducerState) =>
  getLeagueData("bowlingStatsFilters");

export const getFieldingStatsFilters = (state: ReducerState) =>
  getLeagueData("fieldingStatsFilters");

export const getCanCreateSeries = (state: ReducerState) =>
  getLeagueData("seriesList")?.canCreate;

export const getTeamsList = (state: ReducerState) =>
  getLeagueData("teamsList")?.teamsList;

export const getCanCreateTeam = (state: ReducerState) =>
  getLeagueData("teamsList")?.canCreate;

export const getPointsTable = (state: ReducerState) =>
  getLeagueData("pointsTable");

export const getNumbers = (state: ReducerState) => getLeagueData("numbers");

export const getLeagueMatches = (state: ReducerState) =>
  getLeagueData("matchesList");

export const getLeagueSchedule = (state: ReducerState) =>
  getLeagueData("schedulesList")?.fixtureList;

export const getCanCreateMatch = (state: ReducerState) =>
  getLeagueData("schedulesList")?.canCreate;

export const getAlbums = (state: ReducerState) => getLeagueData("albums");

export const getAlbumsById = (state: ReducerState) =>
  getLeagueData("albumsById");

export const getDocuments = (state: ReducerState) => getLeagueData("documents");

export const getPlayerStats = (state: ReducerState) =>
  getLeagueData("playerStats");

export const getPlayerRankings = (state: ReducerState) =>
  getLeagueData("playerRankings");

export const getBattingStats = (state: ReducerState) =>
  getLeagueData("battingStats");

export const getBowlingStats = (state: ReducerState) =>
  getLeagueData("bowlingStats");

export const getFieldingStats = (state: ReducerState) =>
  getLeagueData("fieldingStats");

export const getTeamPlayersList = (state: ReducerState) =>
  getTeamData("teamPlayersList")?.teamPlayers;

export const getCanAddPlayer = (state: ReducerState) =>
  getTeamData("teamPlayersList")?.canAddPlayer;

export const getCanRemovePlayer = (state: ReducerState) =>
  getTeamData("teamPlayersList")?.canRemovePlayer;

export const getSelectedPlayerId = (state: ReducerState) =>
  state.userProfile.selectedPlayerId;

export const getUserDetails = (state: ReducerState) =>
  getUserData("userDetails");

export const getMyMatchesLoader = (state: ReducerState) =>
  getUserData("myMatchesLoader");

export const getUserSocialDetails = (state: ReducerState) =>
  getUserData("userSocialDetails");

export const getSelectedPlayerStats = (state: ReducerState) =>
  getUserData("playerStats");

export const getMyLeagues = (state: ReducerState) => getUserData("myLeagues");

export const getPlayerConnections = (state: ReducerState) =>
  getUserData("connectionsList");

export const getFollowersList = (state: ReducerState) =>
  getUserData("followersList");

export const getSelectedTeam = (state: ReducerState) =>
  state.leagueTeam.selectedTeam;

export const getSelectedClubId = (state: ReducerState) =>
  getTeamData("selectedClubId");

export const getPlayerMatches = (state: ReducerState) =>
  getUserData("myMatches")?.cricketMatches;

export const getSelectedSeries = (state: ReducerState) =>
  getTeamData("selectedSeries");

export const getSelectedTeamDetailsData = (state: ReducerState) =>
  getTeamData("selectedTeamDetails");

export const getSelectedSeriesDetails = (state: ReducerState) => {
  const seriesId = state.leagueSeries?.selectedSeriesId;
  return state?.leagueSeries?.[seriesId]?.seriesDetails;
};
export const getSelectedTeamDetails = (state: ReducerState) =>
  getTeamData("teamDetails");

export const getSelectedSeriesId = (state: ReducerState) =>
  state?.leagueSeries?.selectedSeriesId;

export const getPlayerActiveYears = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.playerActiveYears;

export const getPlayerAllMatchWiseStats = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.playerAllMatchWiseStats;

export const getBattingOutTypes = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.battingOutTypes;

export const getBowlingOutTypes = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.bowlingOutTypes;

export const getBatsmanOutVSBalls = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.batsmanOutVSBalls;

export const getBatsmanOutBetweenRuns = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.batsmanOutBetweenRuns;

export const getBattingPositions = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.battingPositions;

export const getBatsmanRunsBreakDown = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.batsmanRunsBreakDown;

export const getBowlerRunsBreakDown = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.bowlerRunsBreakDown;

export const getBowlerPerformVSDiffPhases = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.bowlerPerformVSDiffPhases;

export const getMaxRunsNoOfTimesPercent = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.maxRunsNoOfTimesPercent;

export const getplayerWicketHauls = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.playerWicketHauls;

export const getBowlerBattingPositionVSWickets = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.bowlerBattingPositionVSWickets;

export const getBowlerExtrasAnalysis = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.bowlerExtrasAnalysis;

export const getBowlerBallByBallExtras = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.bowlerBallByBallExtras;

export const getBowlerBallByBallWicketsBoundary = (state: ReducerState) =>
  state?.playerAnalyticsSlice?.bowlerBallByBallWicketsBoundary;

export const getPlayerStatistics = (state: ReducerState) =>
  state?.playerStatisticsSlice?.stats;

export const getPlayerStatisticsLoading = (state: ReducerState) =>
  state?.playerStatisticsSlice?.meta?.isLoading;

export const getPlayerBattingStatistics = (state: ReducerState) =>
  state?.playerStatisticsSlice?.playerBattingStats;

export const getPlayerBowlingStatistics = (state: ReducerState) =>
  state?.playerStatisticsSlice?.playerBowlingStats;

export const getProfileClaims = (state: ReducerState) =>
  state?.leagueControlPanel.profileClaims;

export const getUnApproverPlayers = (state: ReducerState) =>
  state?.leagueControlPanel.unApprovedPlayers;

export const getForegroundMillis = (state: ReducerState) =>
  state?.login.foregroundMillis;

export const getBackgroundMillis = (state: ReducerState) =>
  state?.login.backgroundMillis;

export const getSkipLogin = (state: ReducerState) => state?.login.skipLogin;

export const getConversationList = (state: ReducerState) =>
  state?.chat.conversationList;

export const getRecentlyActiveList = (state: ReducerState) =>
  state?.chat.recentlyActiveList;

export const getSelectedConversations = (state: ReducerState) =>
  state?.chat.selectedConversations;

export const getSelectedConnections = (state: ReducerState) =>
  state?.chat.selectedConnections;

export const getChatMessages = (state: ReducerState) =>
  state?.chat.chatMessages;

export const getChatMembers = (state: ReducerState) => state?.chat.chatMembers;

export const getBlockedUsers = (state: ReducerState) =>
  state.chat?.blockedUsers;

export const getSelectedChatItem = (state: ReducerState) =>
  state?.chat.selectedChatItem;

export const getUserLoginDetails = (state: ReducerState) =>
  state?.login.loginDetails;

export const getGrounds = (state: ReducerState) =>
  state?.manageFixture?.grounds;

export const getScorers = (state: ReducerState) =>
  state?.manageFixture?.scorers;

export const shouldShowDeleteOption = (state: ReducerState) =>
  state.chat.showDeleteOption;

export const getSelectedMsgsForDeletion = (state: ReducerState) =>
  state.chat.selectedMsgsForDeletion;

export const getConnectionSuggestionList = (state: ReducerState) =>
  state.serachScreen?.suggestionsList;

export const getHomeScreenConnectionSuggestions = (state: ReducerState) =>
  state.home.connectionsSuggestions;

export const getLiveStreams = (state: ReducerState) => state.home.liveStreams;

export const getSearchResults = (state: ReducerState) => {
  return state.serachScreen;
};

export const getPostsList = (state: ReducerState) => state.home.posts;

export const getHashTagPostsList = (state: ReducerState) =>
  state.home.hashTagPosts;

export const getShowClubPlayers = (state: ReducerState) =>
  state.createMatch?.showClubPlayers;

export const getPlayersFromClub = (state: ReducerState) =>
  state.createMatch?.playersFromClub;

export const getActionsBeforeBall = (state: ReducerState) =>
  state.continueScoring?.actionsBeforeBall;

export const getShowBowlerRunup = (state: ReducerState) =>
  state.actions?.showBowlerRunup;

export const getBluetoothDevices = (state: ReducerState) =>
  state.bluetooth.devices;

export const getShowDevicesModal = (state: ReducerState) =>
  state.bluetooth.showDevicesModal;

export const getSelectedGlobalYear = (state: ReducerState) =>
  state.filter.selectedYear;

export const getSelectedTab = (state: ReducerState) =>
  state.filter.selectedTab;
export const getSelectedGlobalSeries = createSelector(
  [(state: ReducerState) => state.filter],
  (filter) => ({
    id: filter.selectedSeriesId,
    name: filter.selectedSeriesName,
  })
);

export const getHasInitialized = (state: ReducerState) =>
  state.filter.hasInitialized;

export const getDeeplinkPath = (state: ReducerState) =>
  state.deeplink.deeplinkPath;
