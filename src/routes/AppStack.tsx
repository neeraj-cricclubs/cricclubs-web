import { CardStyleInterpolators } from "@react-navigation/stack";
import React from "react";
import { HeaderComponent } from "../components/HeaderComponent";
import { HeaderComponentV1 } from "../components/HeaderComponentV1";
import { ActionsScreen } from "../screens/ActionsScreen";
import { AddCommentsScreen } from "../screens/AddCommentScreen";
import { AddImpactPlayersScreen } from "../screens/AddImpactPlayersScreen";
import { AddPlayersFromClubScreen } from "../screens/AddPlayersFromClub";
// import {AddPlayersScreen} from '../screens/AddPlayersScreen';
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { t } from "i18next";
import { Easing } from "react-native";
import { useSelector } from "react-redux";
import { EachAlbum } from "../components/EachAlbum";
import { ChatConversationHeader } from "../components/HeaderComponentV1/ChatHeader";
import { SecondaryHeaderComponent } from "../components/HeaderComponentV1/SecondaryHeaderComponent";
import { playerDetails } from "../components/ScoreCardBattingStats";
import { Mode, PlayerType } from "../interfaces/commonInterfaces";
import { FixtureList } from "../interfaces/LeaguesInterface";
import { BallDetails, IdValue } from "../interfaces/ScoringInterface";
import { AccountPreferencesScreen } from "../screens/AccountPreferencesScreen";
import { AddBallScreen } from "../screens/AddBallScreen";
import { AddPlayersFromClubScreenRouteProps } from "../screens/AddPlayersFromClub/AddPlayersFromClubScreen.interface";
import { AddRemovePlayersScreen } from "../screens/AddRemovePlayersScreen";
import { AssessmentInstructionsScreen } from "../screens/Assessments/AssessmentInstructionsScreen";
import { AssessmentScreen } from "../screens/Assessments/AssessmentScreen";
import { RecommendedAssessmentsScreen } from "../screens/Assessments/RecommendedAssessmentsScreen";
import { CaptainMatchReportScreen } from "../screens/CaptainMatchReportScreen";
import { ChangeScorerScreen } from "../screens/ChangeScorerScreen";
import { AddGroupMembersScreen } from "../screens/Chat/AddGroupMembersScreen";
import { ConversationScreen } from "../screens/Chat/ConversationScreen";
import { ShareWithScreen } from "../screens/Chat/ConversationScreen/ShareWithScreen";
import { GroupInformationScreen } from "../screens/Chat/GroupInformationScreen";
import { ImagePreviewScreen } from "../screens/Chat/ImagePreviewScreen";
import { MediaLinkDocsScreen } from "../screens/Chat/MediaLinkDocsScreen";
import { NewChatScreen } from "../screens/Chat/NewChatScreen";
import { NewGroupScreen } from "../screens/Chat/NewGroupScreen";
import { ViewMembersScreen } from "../screens/Chat/ViewMembersScreen";
import { ConnectionsScreen } from "../screens/ConnectionsScreen";
import { CreateLeagueScreen } from "../screens/CreateLeagueScreen";
import { CreateMatchInfoScreen } from "../screens/CreateMatchInfo";
import DLInterruptionsScreen from "../screens/DLInterruptionsScreen";
import { DrsThirdUmpireScreen } from "../screens/DrsThirdUmpireScreen";
import { EditBallsScreenV1 } from "../screens/EditBallsScreenV1";
import { ExtrasScreen } from "../screens/ExtrasScreen";
import { FixtureDetailsScreen } from "../screens/FixtureDetailsScreen";
import { FollowersScreen } from "../screens/FollowersScreen";
import { HashTagPostsScreen } from "../screens/HashTagPostsScreen";
import { HashTagPostsScreenRouteProps } from "../screens/HashTagPostsScreen/HashTagPostsScreen.interface";
import { LeagueSelectionsScreen } from "../screens/LeagueSelectionsScreen";
import { LiveScoringScreen } from "../screens/LiveScoringScreen";
import { LiveStreamingBalanceScreen } from "../screens/LiveStreamingBalanceScreen";
import { LiveStreamsScreen } from "../screens/LiveStreamsScreen";
import { LocalStorageScreen } from "../screens/LocalStorageScreen";
import { ManageAdvancedSeriesScreen } from "../screens/ManageAdvancedSeriesScreen";
import { ManageAdvancedSeriesScreenRouteProps } from "../screens/ManageAdvancedSeriesScreen/ManageAdvancedSeriesScreen.interface";
import { ManageFixtureScreen } from "../screens/ManageFixtureScreen";
import { ManageFixtureRouteProps } from "../screens/ManageFixtureScreen/ManageFixtureScreen.interface";
import { ManagePollScreen } from "../screens/ManagePollScreen";
import { ManagePollScreenRouteProps } from "../screens/ManagePollScreen/ManagePollScreen.interface";
import { ManagePostScreen } from "../screens/ManagePostScreen";
import { ManagePostScreenRouteProps } from "../screens/ManagePostScreen/ManagePostScreen.interface";
import { ManageSeriesScreen } from "../screens/ManageSeriesScreen";
import { ManageSeriesScreenRouteProps } from "../screens/ManageSeriesScreen/ManageSeriesScreen.interface";
import { MatchPreviewScreen } from "../screens/MatchPreviewScreen";
import { ApprovePlayersScreen } from "../screens/MyGamesScreen/LeaguesScreen/controlPanel/ApprovePlayersScreen";
import { PlayerProfileClaimScreen } from "../screens/MyGamesScreen/LeaguesScreen/controlPanel/PlayerProfileClaimScreen";
import { BlogDetailsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/HomeScreen/BlogDetailsScreen";
import { BlogsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/HomeScreen/BlogsScreen";
import { NewsDetailsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/HomeScreen/NewsDetailsScreen";
import { NewsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/HomeScreen/NewsScreen";
import { SponsorsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/HomeScreen/SponsorsScreen";
import { BattingStats } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BattingStats";
import { BowlingStats } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BowlingStats";
import { FieldingStats } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/FieldingStats";
import { TopPerformerOfSeriesScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/TopPerformerOfSeriesScreen";
import { LeagueSeriesTabs } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/SeriesScreen/Tabs";
import { CreateOrUpdateTeamScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/CreateOrUpdateTeamScreen";
import { LeagueTeamTabs } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs";
import { CreateTeamPlayers } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/CreateTeamPlayers";
import { UserProfileTabs } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/UserProfileTabs";
import { NinjaCasterContactScreen } from "../screens/NinjaCasterContactScreen";
import { NotificationScreen } from "../screens/NotificationScreen";
import { ConnectionsFollowersScreen } from "../screens/NotificationSettings/ConnectionsFollowersScreen";
import { MessagesScreen } from "../screens/NotificationSettings/MessagesScreen";
import { PostLikeCommentsScreen } from "../screens/NotificationSettings/PostLikeCommentsScreen";
import { NotificationSettingsScreen } from "../screens/NotificationSettingsScreen";
import { ProfileOtpScreen } from "../screens/OtpScreen";
import { OverlayControlsScreen } from "../screens/OverlayControlsScreen";
import { ParScoreChartScreen } from "../screens/ParScoreChartScreen";
import { PitchMapScreen } from "../screens/PitchMapScreen";
import { PlayerOfTheMatchScreen } from "../screens/PlayerOfTheMatchScreen";
import { PlayerPerformanceScreen } from "../screens/PlayerPerformanceScreen";
import { PlayerSelectionScreen } from "../screens/PlayerSelectionScreen";
import { PostDetailsScreen } from "../screens/PostDetailsScreen";
import { PostScreen } from "../screens/PostScreen";
import { EditEmailScreen } from "../screens/Profile/EditEmailScreen";
import { EditPhoneNumberScreen } from "../screens/Profile/EditPhoneNumberScreen";
import { EditProfileScreen } from "../screens/Profile/EditProfileScreen";
import { RemovePlayersScreen } from "../screens/RemovePlayersScreen";
import { ReplaceWicketKeeperScreen } from "../screens/ReplaceWicketKeeperScreen";
import { ScorecardDocumentsScreen } from "../screens/ScorecardDocumentsScreen/ScorecardDocumentsScreen";
import { ScoreCardLiveScreen } from "../screens/ScoreCardLiveScreen";
import { ScoreCardScreen } from "../screens/ScoreCardScreen";
import { ScoringScreen } from "../screens/ScoringScreen";
import { SearchScreen } from "../screens/SearchScreen";
import { SelectCommentScreen } from "../screens/SelectCommentScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { Strive8InquiryScreen } from "../screens/Strive8InquiryScreen";
import { Strive8Screen } from "../screens/Strive8Screen";
import { TeamMembersAvailabiltyScreen } from "../screens/TeamMembersAvailabiltyScreen";
import { TossScreen } from "../screens/TossScreen";
import { UmpireMatchReportScreen } from "../screens/UmpireMatchReportScreen";
import { UpdateMatchSummaryScreen } from "../screens/UpdateMatchSummaryScreen";
import { UpdateMatchSummaryRouteProps } from "../screens/UpdateMatchSummaryScreen/UpdateMatchSummaryScreen.interface";
import { WagonWheelScreen } from "../screens/wagonWheelScreen";
import { WebViewScreen } from "../screens/WebViewScreen";
import { WhatsNewScreen } from "../screens/WhatsNewScreen";
import { WicketsScreenV1 } from "../screens/WicketsScreenV1";
import {
  getShowShareActionSheet,
  getShowShareActionSheetForSeries,
  getShowShareActionSheetForTeam,
  getShowShareActionSheetForUserProfile,
  getSkipLogin,
} from "../store/selector";
import { setShowShareActionSheetForSeries } from "../store/slices/leagueSeriesSlice";
import { setShowShareActionSheet } from "../store/slices/leaguesSlice";
import { setShowShareActionSheetForTeam } from "../store/slices/leagueTeamSlice";
import { setShowShareActionSheetForUserProfile } from "../store/slices/userProfileSlice";
import { Club } from "../store/slices/liveScoringSlice";
import { setShowLocalStorageInfo } from "../store/slices/localStorageSlice";
import { setShowModal } from "../store/slices/notificationSlice";
import { dispatch } from "../store/store";
import { colors } from "../styles/colors";
import { customEvent } from "../utils/analytics/analytics";
import { matchCreateUnsuccessful } from "../utils/analytics/analyticsEvents";
import {
  associationName,
  customClubId,
  customClubName,
} from "../utils/customAppUtils";
import {
  ACTIONS,
  ADD_BALLS_SCREEN,
  ADD_COMMENT,
  ADD_IMPACT_PLAYER,
  ADD_PLAYER,
  ADD_PLAYERS_FROM_CLUB,
  BATTING_STATS,
  BOWLING_STATS,
  CREATE_MATCH_INFO,
  DL_INTERRUPTIONS,
  DRS_THIRD_UMPIRE,
  EACH_ALBUM,
  EXTRAS,
  FIELDING_STATS,
  LIVE_STREAMING_SCREEN,
  OVERLAY_CONTROLS,
  PARSCORE_CHART,
  PITCH_MAP_DIRECTIONS,
  PLAYER_OF_THE_MATCH,
  PLAYER_OF_THE_MATCH_V1,
  PLAYER_PERFORMANCE_SCREEN,
  POST_SCREEN,
  REMOVE_PLAYERS,
  REPLACE_WICKET_KEEPER,
  SCORE_CARD_LIVE_SCREEN,
  SCORE_CARD_SCREEN,
  SCORING_SCREEN_V1,
  SELECT_COMMENT,
  SPONSORS,
  TEAM_MEMBERS_AVAILABILTY_SCREEN,
  TOP_PERFORMER_OF_THE_SERIES,
  WAGON_WHEEL_DIRECTIONS,
} from "../utils/strings";
import { MyDrawer } from "./Drawer";
import { LeagueTabs } from "./LeagueTabs";
import { PostPollDetailsScreen } from "../screens/HomeScreen/PostPollDetailsScreen";

export type AppStackParamList = {
  myDrawer: undefined;
  Post: {};
  Score: {};
  Stream: {};
  CreateMatchInfo: {};
  CreateMatchTeamSelection: {};
  AddPlayersFromClub: AddPlayersFromClubScreenRouteProps;
  continueScoring: {};
  "ADD COMMENT": undefined;
  Scorecard: undefined;
  Edit: undefined;
  Actions: undefined;
  Extras: { type?: string; callBack?: (ballObject: BallDetails) => void };
  Wickets: undefined;
  [ADD_PLAYER]: {};
  [SELECT_COMMENT]: {};
  [PITCH_MAP_DIRECTIONS]: {
    ballType?: string;
    runs?: number;
    isFour?: boolean;
    isSix?: boolean;
    data?: any;
  };
  [WAGON_WHEEL_DIRECTIONS]: {};
  [PARSCORE_CHART]: {};
  [PLAYER_OF_THE_MATCH]: undefined;
  [ADD_IMPACT_PLAYER]: {};
  [REMOVE_PLAYERS]: {};
  [REPLACE_WICKET_KEEPER]: {};
  DL_INTERRUPTIONS: undefined;
  LiveStreamingBalanceScreen: undefined;
  [OVERLAY_CONTROLS]: {};
  [LIVE_STREAMING_SCREEN]: {};
  EditBallWicketsScreen: {};
  leagueSelectionsScreen: { type: Mode };
  liveScoringScreen: { selectedLeague: Club; type: Mode };
  liveStreamingScreen: { selectedLeague: Club; type: Mode };
  matchPreviewScreen: { selectedFixtureDetails: any; matchType: string };
  playerSelectionScreen: undefined;
  tossScreen: undefined;
  ScoringScreen: undefined;
  "add/remove players": undefined;
  WicketsScreenV1: undefined;
  EditBallsScreenV1: undefined;
  [ADD_BALLS_SCREEN]: { innings: number; over: number };
  [SCORING_SCREEN_V1]: undefined;
  [PLAYER_OF_THE_MATCH_V1]: undefined;
  [SCORE_CARD_LIVE_SCREEN]: undefined;
  [SCORE_CARD_SCREEN]: {
    showVideo?: boolean;
    enableShare?: boolean;
    showReload?: boolean;
    onPressRefresh?: () => void;
  };
  [PLAYER_PERFORMANCE_SCREEN]: {
    selectedPlayerData: playerDetails;
    playerType: PlayerType;
  };
  LeagueTabs: undefined;
  WebViewScreen: { link: string; title?: string };
  NewsScreen: undefined;
  NewsDetailsScreen: undefined;
  BlogsScreen: undefined;
  BlogDetailsScreen: undefined;
  [SPONSORS]: undefined;
  [TEAM_MEMBERS_AVAILABILTY_SCREEN]: undefined;
  [TOP_PERFORMER_OF_THE_SERIES]: undefined;
  [BATTING_STATS]: undefined;
  [BOWLING_STATS]: undefined;
  [FIELDING_STATS]: undefined;
  LeagueTeamTabs: { teamId?: number; seriesId: number };
  LeagueSeriesTabs: { seriesId: number };
  UserProfileTabs: {
    makeUserDetailsApiCall?: boolean;
    initialTab?: number;
    fromDeepLink?: boolean;
  };
  FollowersScreen: undefined;
  ConnectionsScreen: undefined;
  ChangeScorerScreen: undefined;
  CreateOrUpdateTeamScreen: {
    screenTitle: string;
    seriesName?: string;
    teamName?: string;
    seriesDetails?: IdValue;
    groupId?: number;
    showAllSeries?: boolean;
  };
  CreateTeamPlayers: undefined;
  [EACH_ALBUM]: {
    albumId: number;
    albumName: string;
    clubId: number;
  };
  ApprovePlayersScreen: undefined;
  PlayerProfileClaimScreen: undefined;
  EditProfileScreen: undefined;
  EditPhoneNumberScreen: undefined;
  EditEmailScreen: undefined;
  ProfileOtpScreen: {
    email?: string;
    mobileNumber?: string;
    countryCode?: string;
    type: "email" | "phone";
  };
  ManageSeriesScreen: ManageSeriesScreenRouteProps;
  NewChatScreen: undefined;
  ConversationScreen: undefined;
  AddGroupMembersScreen: { type: string };
  NewGroupScreen: undefined;
  GroupInformationScreen: undefined;
  ViewMembersScreen: undefined;
  MediaLinkDocsScreen: undefined;
  ManageAdvancedSeriesScreen: ManageAdvancedSeriesScreenRouteProps;
  ManageFixtureScreen: ManageFixtureRouteProps;
  SettingsScreen: undefined;
  SearchScreen: undefined;
  LocalStorageScreen: undefined;
  CreateLeagueScreen: undefined;
  WhatsNewScreen: undefined;
  UpdateMatchSummaryScreen: UpdateMatchSummaryRouteProps;
  CaptainMatchReportScreen: undefined;
  UmpireMatchReportScreen: undefined;
  ShareWithScreen: {
    selectedMessages: { msgType: string; text: string }[];
    shareExternally?: boolean;
  };
  LiveStreamsScreen: undefined;
  ManagePostScreen: ManagePostScreenRouteProps;
  ManagePollScreen: ManagePollScreenRouteProps;
  ImagePreviewScreen: { imageUrl: string };
  NotificationScreen: undefined;
  ScorecardDocumentsScreen: undefined;
  PostDetailsScreen: { postId: string; pollId?: number; item: any };
  PostPollDetailsScreen: {
    postData: any;
    selectedIndex: number;
    onSuccess: () => void;
    onPressComment: () => void;
  };
  FixtureDetailsScreen: { schedule?: FixtureList };
  RecommendedAssessmentsScreen: undefined;
  AssessmentInstructionsScreen: undefined;
  AssessmentScreen: undefined;
  AccountPreferencesScreen: undefined;
  NotificationSettingsScreen: undefined;
  PostLikeCommentsScreen: undefined;
  ConnectionsFollowersScreen: undefined;
  MessagesScreen: undefined;
  Strive8Screen: undefined;
  Strive8InquiryScreen: { setShowModal: boolean };
  DrsThirdUmpireScreen: undefined;
  NinjaCasterContactScreen: undefined;
  HashTagPostsScreen: HashTagPostsScreenRouteProps;
};

const Stack = createNativeStackNavigator<AppStackParamList>();

const AppStack = () => {
  const skipLogin = useSelector(getSkipLogin);
  const showShareActionSheet = useSelector(getShowShareActionSheet);
  const showShareActionSheetForSeries = useSelector(
    getShowShareActionSheetForSeries
  );
  const showShareActionSheetForTeam = useSelector(
    getShowShareActionSheetForTeam
  );
  const showShareActionSheetForUserProfile = useSelector(
    getShowShareActionSheetForUserProfile
  );

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primaryColor2,
        },
        headerTintColor: colors.white,
        headerTitleStyle: {
          fontWeight: "bold",
          fontSize: 18,
          marginLeft: -10,
        },
        transitionSpec: {
          open: {
            animation: "timing",
            config: {
              delay: 0,
              duration: 100, // Animation duration
              easing: Easing.inOut(Easing.ease), // Easing function
            },
          },
          close: {
            animation: "timing",
            config: {
              delay: 0,
              duration: 100, // Faster close animation
              easing: Easing.linear,
            },
          },
        },
        // animationEnabled: false,
        // gestureEnabled: true,
        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
      }}
    >
      {/* <Stack.Screen
        name={"HOME_TABS"}
        component={HomeTabs}
        options={{ headerShown: false }}
      /> */}
      <Stack.Screen
        name={"myDrawer"}
        component={MyDrawer}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name={POST_SCREEN}
        component={PostScreen}
        options={{ headerShown: false }}
        key={2}
      />
      <Stack.Screen
        name={CREATE_MATCH_INFO}
        component={CreateMatchInfoScreen}
        key={3}
      />
      <Stack.Screen
        name={ADD_PLAYERS_FROM_CLUB}
        component={AddPlayersFromClubScreen}
      />
      <Stack.Screen
        name={ADD_COMMENT}
        component={AddCommentsScreen}
        options={({}) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("ADD_COMMENT")} />;
          },
        })}
      />
      <Stack.Screen
        name={SELECT_COMMENT}
        component={SelectCommentScreen}
        options={({}) => ({
          header: ({}) => {
            return <HeaderComponent title={t("SELECT_COMMENT")} />;
          },
        })}
      />
      <Stack.Screen
        name={ACTIONS}
        component={ActionsScreen}
        options={({}) => ({
          header: ({}) => {
            return <HeaderComponentV1 title={t("SCORING_ACTIONS")} />;
          },
        })}
      />
      <Stack.Screen
        name={EXTRAS}
        component={ExtrasScreen}
        options={({}) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("EXTRAS")} />;
          },
        })}
      />
      <Stack.Screen
        name={"add/remove players"}
        component={AddRemovePlayersScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name={PITCH_MAP_DIRECTIONS}
        component={PitchMapScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <SecondaryHeaderComponent title={t("PITCH_MAP_DIRECTIONS")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={WAGON_WHEEL_DIRECTIONS}
        component={WagonWheelScreen}
        options={({}) => ({
          header: ({ navigation }) => {
            return (
              <SecondaryHeaderComponent
                title={t("WAGON_WHEEL_DIRECTIONS")}
                onClick={() => navigation.navigate(SCORING_SCREEN_V1)}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={PARSCORE_CHART}
        component={ParScoreChartScreen}
        options={({}) => ({
          header: ({ navigation }) => {
            return (
              <SecondaryHeaderComponent title={t("PARSCORE_CHART_HEADER")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={PLAYER_OF_THE_MATCH}
        component={PlayerOfTheMatchScreen}
        options={({}) => ({
          header: ({ navigation }) => {
            return (
              <SecondaryHeaderComponent title={t("PLAYER_OF_THE_MATCH")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={ADD_IMPACT_PLAYER}
        component={AddImpactPlayersScreen}
        options={({}) => ({
          header: ({ navigation }) => {
            return <SecondaryHeaderComponent title={t("IMPACT_PLAYER")} />;
          },
        })}
      />
      <Stack.Screen
        name={REMOVE_PLAYERS}
        component={RemovePlayersScreen}
        options={({}) => ({
          header: ({ navigation }) => {
            return <HeaderComponent title={t("REMOVE_PLAYERS")} />;
          },
        })}
      />
      <Stack.Screen
        name={REPLACE_WICKET_KEEPER}
        component={ReplaceWicketKeeperScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <SecondaryHeaderComponent title={t("REPLACE_WICKET_KEEPER")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={DL_INTERRUPTIONS}
        component={DLInterruptionsScreen}
        options={({}) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("DL_INTERRUPTIONS")} />;
          },
        })}
      />
      <Stack.Screen
        name={"LiveStreamingBalanceScreen"}
        component={LiveStreamingBalanceScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <SecondaryHeaderComponent title={t("LIVE_STREAMING_BALANCE")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={OVERLAY_CONTROLS}
        component={OverlayControlsScreen}
        options={({}) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("OVERLAY_CONTROLS")} />;
          },
        })}
      />

      <Stack.Screen
        name={"leagueSelectionsScreen"}
        component={LeagueSelectionsScreen}
        options={({}) => ({
          header: ({}) => {
            return <HeaderComponentV1 title={t("LEAGUE_SELECTION")} />;
          },
        })}
      />
      <Stack.Screen
        name={"liveScoringScreen"}
        component={LiveScoringScreen}
        options={({ route }) => ({
          header: ({}) => {
            const title =
              route?.params?.type === "scoring"
                ? t("LIVE_SCORING")
                : t("LIVE_STREAMING");

            return <HeaderComponentV1 title={title} />;
          },
        })}
      />
      <Stack.Screen
        name={"matchPreviewScreen"}
        component={MatchPreviewScreen}
        options={({}) => ({
          header: ({}) => {
            return <HeaderComponentV1 title={t("MATCH_PREVIEW")} />;
          },
        })}
      />
      <Stack.Screen
        name={"playerSelectionScreen"}
        component={PlayerSelectionScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={t("PLAYER_SELECTION")}
                onBackPress={() => {
                  customEvent({
                    event: "match_create_unsuccessful",
                    payload: {
                      ...matchCreateUnsuccessful,
                    },
                  });
                }}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"tossScreen"}
        component={TossScreen}
        options={({}) => ({
          header: ({}) => {
            return <HeaderComponentV1 title={t("TOSS")} />;
          },
        })}
      />
      <Stack.Screen
        name={SCORING_SCREEN_V1}
        component={ScoringScreen}
        options={({}) => ({
          header: ({}) => {
            return <HeaderComponentV1 title={t("SCORING")} />;
          },
        })}
      />
      <Stack.Screen
        name={"WicketsScreenV1"}
        component={WicketsScreenV1}
        options={({}) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("WICKETS")} />;
          },
        })}
      />
      <Stack.Screen
        name={"EditBallsScreenV1"}
        component={EditBallsScreenV1}
        options={({}) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("EDIT_BALLS")} />;
          },
        })}
      />
      <Stack.Screen
        name={ADD_BALLS_SCREEN}
        component={AddBallScreen}
        options={({}) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("ADD_BALL")} />;
          },
        })}
      />
      <Stack.Screen
        name={PLAYER_OF_THE_MATCH_V1}
        component={PlayerOfTheMatchScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <SecondaryHeaderComponent title={t("PLAYER_OF_THE_MATCH")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={SCORE_CARD_LIVE_SCREEN}
        component={ScoreCardLiveScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <SecondaryHeaderComponent title={t("SCORE_CARD_LIVE_SCREEN")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={SCORE_CARD_SCREEN}
        component={ScoreCardScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <HeaderComponentV1
                title={
                  route.params?.showVideo ? options?.title : t("SCORE_CARD")
                }
                disableOnlineButton
                enableShare={route.params?.enableShare}
                onPressShare={options?.onPressShare}
                showReload={route.params?.showReload}
                onPressRefresh={route.params?.onPressRefresh}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"LeagueTabs"}
        component={LeagueTabs}
        options={({}) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={""}
                disableOnlineButton={true}
                enableShare
                onPressShare={() => {
                  dispatch(setShowShareActionSheet(!showShareActionSheet));
                }}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"WebViewScreen"}
        component={WebViewScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name={SPONSORS}
        component={SponsorsScreen}
        options={({}) => ({
          header: ({}) => {
            return <HeaderComponentV1 title={t("SPONSORS")} />;
          },
        })}
      />
      <Stack.Screen
        name={"NewsDetailsScreen"}
        component={NewsDetailsScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1 title={t("NEWS")} disableOnlineButton={true} />
            );
          },
        })}
      />
      <Stack.Screen
        name={"NewsScreen"}
        component={NewsScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1 title={t("NEWS")} disableOnlineButton={true} />
            );
          },
        })}
      />
      <Stack.Screen
        name={"BlogDetailsScreen"}
        component={BlogDetailsScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={t("BLOGS")}
                disableOnlineButton={true}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"BlogsScreen"}
        component={BlogsScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={t("BLOGS")}
                disableOnlineButton={true}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={PLAYER_PERFORMANCE_SCREEN}
        component={PlayerPerformanceScreen}
        options={({ route }) => ({
          header: ({}) => {
            const { playerType } = route?.params;
            return (
              <SecondaryHeaderComponent
                title={
                  playerType === "batter"
                    ? t("BATTER_PERFORMANCE")
                    : t("BOWLER_PERFORMANCE")
                }
              />
            );
          },
        })}
      />

      <Stack.Screen
        name={TEAM_MEMBERS_AVAILABILTY_SCREEN}
        component={TeamMembersAvailabiltyScreen}
        options={() => ({
          header: ({}) => {
            return (
              <SecondaryHeaderComponent
                title={t("TEAM_MEMBERS_AVAILABILITY")}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={TOP_PERFORMER_OF_THE_SERIES}
        component={TopPerformerOfSeriesScreen}
        options={() => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={t("TOP_PERFORMER_OF_THE_SERIES")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={BATTING_STATS}
        component={BattingStats}
        options={() => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={t("BATTING_STATS")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={BOWLING_STATS}
        component={BowlingStats}
        options={() => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={t("BOWLING_STATS")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={FIELDING_STATS}
        component={FieldingStats}
        options={() => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={t("FIELDING_STATS")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={EACH_ALBUM}
        component={EachAlbum}
        options={({ route }) => ({
          header: ({}) => {
            const { albumName } = route?.params ?? {};
            return <HeaderComponentV1 title={albumName} disableOnlineButton />;
          },
        })}
      />
      <Stack.Screen
        name={"LeagueTeamTabs"}
        component={LeagueTeamTabs}
        options={({ route }) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={""}
                disableOnlineButton
                enableShare
                onPressShare={() => {
                  dispatch(
                    setShowShareActionSheetForTeam(!showShareActionSheetForTeam)
                  );
                }}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"LeagueSeriesTabs"}
        component={LeagueSeriesTabs}
        options={({ route }) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={""}
                disableOnlineButton
                enableShare
                onPressShare={() => {
                  dispatch(
                    setShowShareActionSheetForSeries(
                      !showShareActionSheetForSeries
                    )
                  );
                }}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"UserProfileTabs"}
        component={UserProfileTabs}
        options={({ route }) => ({
          header: ({}) => {
            // return <HeaderComponentV1 title={""} disableOnlineButton />;
            return (
              <HeaderComponentV1
                title={""}
                disableOnlineButton
                enableShare
                onPressShare={() => {
                  dispatch(
                    setShowShareActionSheetForUserProfile(
                      !showShareActionSheetForUserProfile
                    )
                  );
                }}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"FollowersScreen"}
        component={FollowersScreen}
        options={({ route }) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("FOLLOWERS")} />;
          },
        })}
      />
      <Stack.Screen
        name={"ConnectionsScreen"}
        component={ConnectionsScreen}
        options={({ route }) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("CONNECTIONS")} />;
          },
        })}
      />
      <Stack.Screen
        name={"ChangeScorerScreen"}
        component={ChangeScorerScreen}
        options={({ route }) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("CHANGE_SCORER")} />;
          },
        })}
      />
      <Stack.Screen
        name={"CreateOrUpdateTeamScreen"}
        component={CreateOrUpdateTeamScreen}
        options={({ route }) => ({
          header: ({}) => {
            const { screenTitle } = route.params;

            return <SecondaryHeaderComponent title={screenTitle} />;
          },
        })}
      />
      <Stack.Screen
        name={"CreateTeamPlayers"}
        component={CreateTeamPlayers}
        options={({ route }) => ({
          header: ({}) => {
            return (
              <SecondaryHeaderComponent title={t("CREATE_TEAM_PLAYERS")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={"ApprovePlayersScreen"}
        component={ApprovePlayersScreen}
        options={({ route }) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={t("APPROVE_PLAYERS")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"PlayerProfileClaimScreen"}
        component={PlayerProfileClaimScreen}
        options={({ route }) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={t("PLAYER_PROFILE_CLAIMS")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"EditProfileScreen"}
        component={EditProfileScreen}
        options={({ route }) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("EDIT_PROFILE")} />;
          },
        })}
      />
      <Stack.Screen
        name={"EditPhoneNumberScreen"}
        component={EditPhoneNumberScreen}
        options={({ route }) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("EDIT_PHONE_NUMBER")} />;
          },
        })}
      />
      <Stack.Screen
        name={"EditEmailScreen"}
        component={EditEmailScreen}
        options={({ route }) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("EDIT_EMAIL")} />;
          },
        })}
      />
      <Stack.Screen
        name={"ProfileOtpScreen"}
        component={ProfileOtpScreen}
        options={({ route }) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("OTP")} />;
          },
        })}
      />
      <Stack.Screen
        name={"ManageSeriesScreen"}
        component={ManageSeriesScreen}
        options={({ route }) => ({
          header: ({}) => {
            const { mode, type } = route?.params ?? {};
            let title = "";
            if (mode === "Add" && type === "standard")
              title = t("CREATE_STANDARD_SERIES");
            if (mode === "Edit" && type === "standard")
              title = t("EDIT_STANDARD_SERIES");
            if (mode === "Add" && type === "advanced")
              title = t("CREATE_ADVANCED_SERIES");

            if (mode === "Edit" && type === "advanced")
              title = t("EDIT_ADVANCED_SERIES");

            if (mode === "Add" && type === "division")
              title = t("ADD_DIVISION");
            if (mode === "Edit" && type === "division")
              title = t("EDIT_DIVISION");

            return <SecondaryHeaderComponent title={title} />;
          },
        })}
      />
      <Stack.Screen
        name={"NewChatScreen"}
        component={NewChatScreen}
        options={({ route }) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("CONNECTION_LIST")} />;
          },
        })}
      />
      <Stack.Screen
        name={"ConversationScreen"}
        component={ConversationScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <ChatConversationHeader
                conversationTitle={options?.title as string}
                isGroupName={options?.isGroupName}
                isCricClubsSupport={options?.isCricClubsSupport}
                imagePath={options?.imagePath}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"AddGroupMembersScreen"}
        component={AddGroupMembersScreen}
        options={({ route }) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("ADD_GROUP_MEMBERS")} />;
          },
        })}
      />
      <Stack.Screen
        name={"NewGroupScreen"}
        component={NewGroupScreen}
        options={({ route }) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1 title={t("NEW_GROUP")} disableOnlineButton />
            );
          },
        })}
      />
      <Stack.Screen
        name={"GroupInformationScreen"}
        component={GroupInformationScreen}
        options={({ route }) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={t("GROUP_INFORMATION")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"ViewMembersScreen"}
        component={ViewMembersScreen}
        options={({ route }) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1
                title={t("VIEW_MEMBERS")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"MediaLinkDocsScreen"}
        component={MediaLinkDocsScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <HeaderComponentV1
                title={options.title || ""}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"ManageAdvancedSeriesScreen"}
        component={ManageAdvancedSeriesScreen}
        options={({ route }) => ({
          header: ({}) => {
            const { mode } = route?.params ?? {};
            return (
              <SecondaryHeaderComponent
                title={`${
                  mode === "Add" ? "Create" : "Update"
                } Advanced Series`}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"ManageFixtureScreen"}
        component={ManageFixtureScreen}
        options={({ route }) => ({
          header: ({}) => {
            const { mode } = route?.params ?? {};
            return (
              <SecondaryHeaderComponent
                title={`${mode === "Add" ? "Create" : "Update"} Schedule`}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"SettingsScreen"}
        component={SettingsScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <HeaderComponentV1 title={t("SETTINGS")} disableOnlineButton />
            );
          },
        })}
      />
      <Stack.Screen
        name={"UpdateMatchSummaryScreen"}
        component={UpdateMatchSummaryScreen}
        options={({ route }) => ({
          header: ({}) => {
            return (
              <SecondaryHeaderComponent title={t("UPDATE_MATCH_SUMMARY")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={"SearchScreen"}
        component={SearchScreen}
        // options={({ route }) => ({
        //   header: ({ options }) => {
        //     return (
        //       <SecondaryHeaderComponent
        //         title={
        //           customClubId > 0 || associationName ? customClubName : ""
        //         }
        //       />
        //     );
        //   },
        // })}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name={"CaptainMatchReportScreen"}
        component={CaptainMatchReportScreen}
        options={({ route }) => ({
          header: ({}) => {
            return (
              <SecondaryHeaderComponent title={t("CAPTAIN_MATCH_REPORT")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={"LocalStorageScreen"}
        component={LocalStorageScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <HeaderComponentV1
                title={t("LOCAL_STORAGE")}
                disableOnlineButton
                showInfo
                onPressInfo={() => {
                  dispatch(setShowLocalStorageInfo(true));
                }}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"CreateLeagueScreen"}
        component={CreateLeagueScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return <SecondaryHeaderComponent title={t("CREATE_LEAGUE")} />;
          },
        })}
      />
      <Stack.Screen
        name={"WhatsNewScreen"}
        component={WhatsNewScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return <SecondaryHeaderComponent title={t("WHATS_NEW")} />;
          },
        })}
      />
      <Stack.Screen
        name={"UmpireMatchReportScreen"}
        component={UmpireMatchReportScreen}
        options={({ route }) => ({
          header: ({}) => {
            return (
              <SecondaryHeaderComponent title={t("UMPIRE_MATCH_REPORT")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={"ShareWithScreen"}
        component={ShareWithScreen}
        options={() => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={t("SHARE_WITH")} />;
          },
        })}
      />
      <Stack.Screen
        name={"LiveStreamsScreen"}
        component={LiveStreamsScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <HeaderComponentV1
                title={t("LIVE_STREAMS")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"NotificationScreen"}
        component={NotificationScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <HeaderComponentV1
                showMore={!skipLogin}
                disableOnlineButton
                title={t("NOTIFICATIONS")}
                onPressMore={() => {
                  dispatch(setShowModal(true));
                }}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"ScorecardDocumentsScreen"}
        component={ScorecardDocumentsScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <HeaderComponentV1 title={t("DOCUMENTS")} disableOnlineButton />
            );
          },
        })}
      />
      <Stack.Screen
        name={"PostDetailsScreen"}
        component={PostDetailsScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <HeaderComponentV1
                title={t("POST_DETAILS")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"PostPollDetailsScreen"}
        component={PostPollDetailsScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <HeaderComponentV1
                title={""}
                disableOnlineButton
                showMore
                onPressMore={() => {
                  options.onPressMore?.();
                }}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"ManagePostScreen"}
        component={ManagePostScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            const { mode } = route?.params ?? {};
            return (
              <HeaderComponentV1
                title={mode === "Add" ? t("CREATE_POST") : t("EDIT_POST")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"ManagePollScreen"}
        component={ManagePollScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            const { mode } = route?.params ?? {};
            return (
              <HeaderComponentV1
                title={mode === "Add" ? t("CREATE_POLL") : t("EDIT_POLL")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"FixtureDetailsScreen"}
        component={FixtureDetailsScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <HeaderComponentV1
                title={t("FIXTURE_DETAILS")}
                disableOnlineButton
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"ImagePreviewScreen"}
        component={ImagePreviewScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <ChatConversationHeader
                conversationTitle={options?.title as string}
                isGroupName={options?.isGroupName}
                isCricClubsSupport={options?.isCricClubsSupport}
                imagePath={options?.imagePath}
              />
            );
          },
          presentation: "modal",
        })}
      />
      <Stack.Screen
        name={"AddPlayersFromClub"}
        component={AddPlayersFromClubScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <SecondaryHeaderComponent title={t("ADD_PLAYERS_FROM_CLUB")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={"RecommendedAssessmentsScreen"}
        component={RecommendedAssessmentsScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <HeaderComponentV1 title={t("ASSESSMENTS")} disableOnlineButton />
            );
          },
        })}
      />
      <Stack.Screen
        name={"AccountPreferencesScreen"}
        component={AccountPreferencesScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <SecondaryHeaderComponent title={t("ACCOUNT_PREFERENCES")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={"AssessmentInstructionsScreen"}
        component={AssessmentInstructionsScreen}
        options={({}) => ({
          header: ({}) => {
            return <HeaderComponentV1 title="" disableOnlineButton />;
          },
        })}
      />
      <Stack.Screen
        name={"NotificationSettingsScreen"}
        component={NotificationSettingsScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <SecondaryHeaderComponent title={t("NOTIFICATION_SETTINGS")} />
            );
          },
        })}
      />
      <Stack.Screen
        name={"AssessmentScreen"}
        component={AssessmentScreen}
        options={({}) => ({
          header: ({ options }) => {
            return (
              <HeaderComponentV1
                title=""
                disableOnlineButton
                headerRight={options?.headerRight?.()}
                // duration={assessment?.timeDuration}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"PostLikeCommentsScreen"}
        component={PostLikeCommentsScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return <SecondaryHeaderComponent title={t("POST_LIKE_COMMENTS")} />;
          },
        })}
      />
      <Stack.Screen
        name={"ConnectionsFollowersScreen"}
        component={ConnectionsFollowersScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return (
              <SecondaryHeaderComponent
                title={t("CONNECTIONS_AND_FOLLOWERS")}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"MessagesScreen"}
        component={MessagesScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return <SecondaryHeaderComponent title={t("MESSAGES")} />;
          },
        })}
      />
      <Stack.Screen
        name={"Strive8Screen"}
        component={Strive8Screen}
        options={({ route }) => ({
          header: ({ options }) => {
            return <SecondaryHeaderComponent title={t("Strive8")} />;
          },
        })}
      />
      <Stack.Screen
        name={"Strive8InquiryScreen"}
        component={Strive8InquiryScreen}
        options={({ route }) => ({
          header: ({ options }) => {
            return <SecondaryHeaderComponent title={t("Strive8")} />;
          },
        })}
      />
      <Stack.Screen
        name={"DrsThirdUmpireScreen"}
        component={DrsThirdUmpireScreen}
        options={({}) => ({
          header: ({}) => {
            return <SecondaryHeaderComponent title={DRS_THIRD_UMPIRE} />;
          },
        })}
      />
      <Stack.Screen
        name={"NinjaCasterContactScreen"}
        component={NinjaCasterContactScreen}
        options={({}) => ({
          header: ({}) => {
            return (
              <SecondaryHeaderComponent
                title={t("NINJA_CASTER_CONTACT_FORM")}
              />
            );
          },
        })}
      />
      <Stack.Screen
        name={"HashTagPostsScreen"}
        component={HashTagPostsScreen}
        options={({ route }) => ({
          header: ({}) => {
            const hashTag = route?.params?.hashTag;
            return <SecondaryHeaderComponent title={hashTag} />;
          },
        })}
      />
    </Stack.Navigator>
  );
};

export default AppStack;
