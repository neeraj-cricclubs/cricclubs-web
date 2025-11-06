import { Image, useToast, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  deleteFixtureThunk,
  getleaguesDetailsThunk,
  getSeriesListThunk,
} from "../api/thunks/leaguesThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../components/ActionSheetComponent";
import { AdBanner } from "../components/AdComponent/AdBanner";
import { BgLoader } from "../components/BgLoader";
import { CollapsableTabViewData } from "../components/CollapsableTabView/CollapsableTabView.interface";
import { ConditionalRender } from "../components/ConditionalRender";
import CustomButton from "../components/CustomButton";
import { DeleteModal } from "../components/DeleteModal";
import { LeagueHeader } from "../components/LeagueHeader";
import LoaderComponent from "../components/LoaderComponent";
import { ShowToast } from "../components/ShowToast";
import { SubmitButton } from "../components/SubmitButton";
import { SwiperTabs, SwiperTabsMethods } from "../components/SwiperTabs";
import { ScoreCardController } from "../controllers/ScoreCardController";
import { FixtureList } from "../interfaces/LeaguesInterface";
import { IdValue } from "../interfaces/ScoringInterface";
import { AlbumsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/AlbumsScreen";
import { DocumentsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/DocumentsScreen";
import { HomeScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/HomeScreen";
import { MatchesScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/MatchesScreen";
import { PlayerStatsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen";
import { PointsTableScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PointsTableScreen";
import { SeriesScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/SeriesScreen";
import { TeamsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen";
import {
  getCanCreateMatch,
  getCanCreateSeries,
  getCanCreateTeam,
  getIsControlPanelOpen,
  getLeagueDetails,
  getLeagueMatches,
  getLeagueSchedule,
  getLeaguesSeriesList,
  getMyMatchesData,
  getSelectedGlobalSeries,
  getSelectedGlobalYear,
  getSelectedLeague,
  getSelectedTab,
  getShowShareActionSheet,
  getSkipLogin,
  getTeamsList,
} from "../store/selector";
import { resetFilters, setSelectedSeries } from "../store/slices/filterSlice";
import { setSelectedSeriesId } from "../store/slices/leagueSeriesSlice";
import {
  setIsControlPanelOpen,
  setShowShareActionSheet,
} from "../store/slices/leaguesSlice";
import { dispatch, ReducerState } from "../store/store";
import { getParentSeriesIds } from "../utils/common";
import { stickyFooterAdUnitId } from "../utils/constants";
import { showLeagueDetailsInHome } from "../utils/customAppUtils";
import { getShareActionSheetItems } from "../utils/shareActionSheetItems";
import {
  ALBUMS,
  DOCUMENTS,
  HOME,
  MATCHES,
  PLAYER_STATS,
  POINT_TABLE,
  SCHEDULE,
  SERIES,
  TEAMS,
} from "../utils/strings";
import { AppStackParamList } from "./AppStack";

export type LeagueTabsParamList = {
  [HOME]: undefined;
  [MATCHES]: undefined;
  [POINT_TABLE]: undefined;
  [PLAYER_STATS]: undefined;
  [TEAMS]: undefined;
  [SERIES]: undefined;
  [ALBUMS]: undefined;
  [DOCUMENTS]: undefined;
};

const tabsList = [
  {
    index: 0,
    tabName: "Home",
  },
  {
    index: 1,
    tabName: "Matches",
  },
  {
    index: 2,
    tabName: "Point Table",
  },
  {
    index: 3,
    tabName: "Player Stats",
  },
  {
    index: 4,
    tabName: "Team",
  },
  {
    index: 5,
    tabName: "Series",
  },
  {
    index: 6,
    tabName: "Albums",
  },
  {
    index: 7,
    tabName: "Documents",
  },
];

export const AddIcon = () => (
  <Image
    source={require("../../assets/icons/addCircleWhite.png")}
    h={15}
    w={15}
    alt=""
  />
);

export const LeagueTabs = ({ route }) => {
  const { t } = useTranslation();

  const scoreCardController = new ScoreCardController();

  const { from, initialTab = 1, matchesTab = "Results" } = route?.params ?? {};

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const toast = useToast();

  const leagueDetails = useSelector(getLeagueDetails);
  const canCreateTeam = useSelector(getCanCreateTeam);
  const selectedLeague = useSelector(getSelectedLeague);
  const canCreateSeries = useSelector(getCanCreateSeries);
  const showActionSheet = useSelector(getIsControlPanelOpen);
  const showShareActionSheet = useSelector(getShowShareActionSheet);
  const leagueTeamFilter = useSelector(
    (state: ReducerState) =>
      state.league?.[selectedLeague?.clubId as number]?.data?.leagueTeamFilter
  );
  const seriesList = useSelector(getLeaguesSeriesList) ?? [];
  const scheduleList = useSelector(getLeagueSchedule);
  const teamsList = useSelector(getTeamsList) || [];

  const canCreateMatch = useSelector(getCanCreateMatch);
  const skipLogin = useSelector(getSkipLogin);

  const [bgLoading, setBgLoading] = useState(false);
  const [createTeamProps, setCreateTeamProps] = useState<{
    seriesDetails: IdValue;
    teamName: string;
  }>();
  const [selectedTab, setSelectedTab] = useState(matchesTab);
  const [fixtureActionSheetProps, setFixtureActionSheetProps] = useState<{
    open: boolean;
    fixture?: FixtureList;
  }>({
    open: false,
    fixture: undefined,
  });
  const [showDeleteConfirmationModal, setShowDeleteConfirmationModal] =
    useState(false);

  const controlPanelActionSheetRef = useRef<ActionSheetComponentRefProps>(null);
  const shareActionSheetRef = useRef<ActionSheetComponentRefProps>(null);
  const fixtureActionSheetRef = useRef<ActionSheetComponentRefProps>(null);
  const seriesActionSheetRef = useRef<ActionSheetComponentRefProps>(null);
  const [loading, setLoading] = useState(!leagueDetails);
  const [tabIndex, setTabIndex] = useState<any>();
  const homeScreenRef = useRef(null);
  const matchesScreenRef = useRef(null);
  const pointsTableScreenRef = useRef(null);
  const playerStatsScreenRef = useRef(null);
  const teamsScreenRef = useRef(null);
  const seriesScreenRef = useRef(null);
  const albumsScreenRef = useRef(null);
  const documentsScreenRef = useRef(null);
  const swiperTabsRef = useRef<SwiperTabsMethods>(null);
  const selectedSeriesGlobal = useSelector(getSelectedGlobalSeries);
  const selectedYearGlobal = useSelector(getSelectedGlobalYear);
  const matchesList = useSelector(getLeagueMatches);
  const tabs = useSelector(getSelectedTab)





  const formattedData = useMemo(
    () =>
      teamsList
        ?.filter((item) => item?.teams)
        ?.map((item) => ({
          groupName: item?.groupName,
          groupId: item?.groupId,
          teams: item?.teams,
        })),
    [teamsList]
  );

  const getDataHandler = async () => {
    !leagueDetails && setLoading(true);
    await Promise.all([
      dispatch(
        getleaguesDetailsThunk({ clubId: Number(selectedLeague?.clubId) })
      ),
      dispatch(getSeriesListThunk({ clubId: selectedLeague?.clubId ?? 0 })),
    ]);

    setLoading(false);
  };

  const fixtureActionSheetItems = [
    {
      title: t("SCHEDULE_DETAILS"),
      action: () => {
        // if (fixtureActionSheetProps?.fixture?.matchId === 0) {
        navigation.navigate("FixtureDetailsScreen", {
          schedule: fixtureActionSheetProps?.fixture,
        });
        // } else {
        //   dispatch(clearScorecardData({}));
        //   dispatch(
        //     setSelectedMatch({
        //       ...fixtureActionSheetProps?.fixture,
        //       clubId: leagueDetails?.clubId,
        //     })
        //   );
        //   navigation.navigate(SCORE_CARD_SCREEN, {
        //     enableShare: true,
        //     showReload: true,
        //     onPressRefresh: () => {
        //       scoreCardController.refreshScorecard();
        //     },
        //   });
        // }
      },
      imageSource: "",
    },
    fixtureActionSheetProps?.fixture?.canUpdate === 1 && {
      title: t("EDIT_SCHEDULE"),
      action: () => {
        navigation.navigate("ManageFixtureScreen", {
          mode: "Edit",
          fixtureData: fixtureActionSheetProps?.fixture,
        });
      },
      imageSource: "",
    },
    fixtureActionSheetProps?.fixture?.canDelete === 1 && {
      title: t("DELETE_SCHEDULE"),
      action: () => {
        setShowDeleteConfirmationModal(true);
      },
      imageSource: "",
    },
  ].filter(Boolean);

  const seriesActionSheetItems = [
    {
      title: t("CREATE_STANDARD_SERIES"),
      action: () => {
        navigation?.navigate("ManageSeriesScreen", {
          mode: "Add",
          type: "standard",
        });
      },
      imageSource: "",
    },
    {
      title: t("CREATE_ADVANCED_SERIES"),
      action: () => {
        navigation?.navigate("ManageAdvancedSeriesScreen", {
          mode: "Add",
        });
      },
      imageSource: "",
    },
  ];

  useEffect(() => {
    if (fixtureActionSheetProps?.open && fixtureActionSheetItems?.length > 0)
      fixtureActionSheetRef.current?.open();
  }, [fixtureActionSheetProps]);

  const collapsableTabs: CollapsableTabViewData[] = [
    {
      label: t("HOME"),
      component: <HomeScreen ref={homeScreenRef} />,
      ref: homeScreenRef,
    },
    {
      label: t("MATCHES"),
      component: (
        <MatchesScreen
          ref={matchesScreenRef}
          onChangeTab={setSelectedTab}
          onPressCard={(item) => {
            if (item.canDelete == 0 && item.canUpdate == 0) {
              navigation.navigate("FixtureDetailsScreen", {
                schedule: item,
              });
            } else {
              setFixtureActionSheetProps({ open: true, fixture: item });
            }
          }}
          selectedTab={selectedTab}
          showTeamAvailability={true}
        />
      ),
      ref: matchesScreenRef,
      render: (
        <ConditionalRender
          condition={
            selectedTab === SCHEDULE &&
            canCreateMatch === 1 &&
            (scheduleList?.length ?? 0) > 0
          }
          ifTrue={
            <SubmitButton
              pressableStyle={{
                right: 0,
                bottom: 20,
                marginRight: 13,
                paddingVertical: 12,
                position: "absolute",
                paddingHorizontal: 20,
              }}
              title={t("CREATE_SCHEDULE")}
              onPress={() =>
                navigation.navigate("ManageFixtureScreen", { mode: "Add" })
              }
              prefix={<AddIcon />}
            />
          }
          ifFalse={<></>}
        />
      ),
    },
    {
      label: t("POINT_TABLE"),
      component: (
        <PointsTableScreen
          ref={pointsTableScreenRef}
          emptyDataString={t("LEAGUE_POINTS_EMPTY")}
        />
      ),
      ref: pointsTableScreenRef,
    },
    {
      label: t("PLAYER_STATS"),
      component: (
        <PlayerStatsScreen
          ref={playerStatsScreenRef}
          emptyDataString={t("LEAGUE_PLAYER_STATS_EMPTY")}
          forLeague={true}
        />
      ),
      ref: playerStatsScreenRef,
    },
    {
      label: t("TEAMS"),
      component: (
        <TeamsScreen
          getCreateTeamProps={setCreateTeamProps}
          ref={teamsScreenRef}
          emptyDataString={
            canCreateTeam === 1 &&
              !getParentSeriesIds(seriesList)?.includes(
                Number(leagueTeamFilter?.seriesId?.id)
              ) &&
              formattedData?.length > 0
              ? t("LEAGUE_TEAMS_EMPTY")
              : t("LEAGUE_TEAMS_EMPTY_NORMAL")
          }
        />
      ),
      ref: teamsScreenRef,
      render: canCreateTeam === 1 &&
        !getParentSeriesIds(seriesList)?.includes(
          Number(leagueTeamFilter?.seriesId?.id)
        ) &&
        formattedData?.length > 0 && (
          <CustomButton
            title={t("CREATE_TEAM")}
            onPress={() => {
              if (leagueTeamFilter?.seriesId?.id) {
                dispatch(
                  setSelectedSeries({
                    id: leagueTeamFilter?.seriesId?.id,
                    seriesName: leagueTeamFilter?.seriesId?.value,
                  })
                );
                dispatch(setSelectedSeriesId(leagueTeamFilter?.seriesId?.id));
                navigation.navigate("CreateOrUpdateTeamScreen", {
                  screenTitle: t("CREATE_TEAM"),
                  seriesDetails: leagueTeamFilter?.seriesId,
                });
              }
            }}
            pressableStyle={{
              right: 0,
              bottom: 20,
              marginRight: 13,
              paddingVertical: 12,
              position: "absolute",
              paddingHorizontal: 20,
            }}
            textVariant="semiBoldText12White"
            prefix={<AddIcon />}
          />
        ),
    },
    {
      label: t("SERIES"),
      component: (
        <SeriesScreen
          ref={seriesScreenRef}
          emptyDataString={
            canCreateSeries === 1
              ? t("LEAGUE_SERIES_EMPTY")
              : t("LEAGUE_SERIES_EMPTY_NORMAL")
          }
          onPressCreateSeries={() => {
            seriesActionSheetRef.current?.open();
          }}
        />
      ),
      render: canCreateSeries === 1 && !skipLogin && seriesList?.length > 0 && (
        <CustomButton
          title={t("CREATE_SERIES")}
          onPress={() => {
            seriesActionSheetRef.current?.open();
          }}
          pressableStyle={{
            right: 0,
            bottom: 20,
            marginRight: 13,
            paddingVertical: 12,
            position: "absolute",
            paddingHorizontal: 20,
          }}
          textVariant="semiBoldText12White"
          prefix={<AddIcon />}
        />
      ),
      ref: seriesScreenRef,
    },
    {
      label: t("ALBUMS"),
      component: (
        <AlbumsScreen
          ref={albumsScreenRef}
          emptyDataString={t("LEAGUE_ALBUMS_EMPTY_NORMAL")}
        />
      ),
      ref: albumsScreenRef,
    },
    {
      label: t("DOCUMENTS"),
      component: (
        <DocumentsScreen
          ref={documentsScreenRef}
          emptyDataString={t("LEAGUE_DOCUMENTS_EMPTY_NORMAL")}
        />
      ),
      ref: documentsScreenRef,
    },
  ];

  const toggleActionSheet = () =>
    dispatch(setIsControlPanelOpen(!showActionSheet));

  const toggleShareActionSheet = () => {
    dispatch(setShowShareActionSheet(!showShareActionSheet));
  };

  // const shareActionSheetItems = [
  //   !hideChat && {
  //     title: t("SHARE_USING_CHAT"),
  //     action: () => {
  //       navigation.navigate("ShareWithScreen", {
  //         selectedMessages: [
  //           {
  //             msgType: "TEXT",
  //             text: `${RESOURCE_URL}/home.do?&clubId=${selectedLeague?.clubId}`,
  //           },
  //         ],
  //         shareExternally: true,
  //       });
  //     },
  //     imageSource: "",
  //   },
  //   {
  //     title: t("SHARE_EXTERNALLY"),
  //     action: () => {
  //       handleShare({
  //         title: `Hey, Check this out on the ${
  //           customClubName !== "" ? customClubName : "CricClubs"
  //         } app. It's interesting.`,
  //         link: `${RESOURCE_URL}/home.do?&clubId=${selectedLeague?.clubId}`,
  //       });
  //     },
  //     imageSource: "",
  //   },
  // ].filter(Boolean);
  const getTabname = (ind: number) => {
    const tab = tabsList.find((_, index) => index === ind);
    return tab?.tabName;
  };
  const shareActionSheetItems = useMemo(() => {
    return getShareActionSheetItems({
      navigation,
      clubId: selectedLeague?.clubId,
      t,
      type: "league",
      leagueName: leagueDetails?.clubName,
      seriesName: selectedSeriesGlobal?.name,
      selectedTab: selectedTab,
      onPressAction: () => {
        toggleShareActionSheet();
      },
      tabName: getTabname(tabIndex),
      logoFilePath: leagueDetails?.logoFilePath,
      seriesId: selectedSeriesGlobal?.id,
      year: selectedYearGlobal,
      matchTab:
        selectedTab == "" || selectedTab == "Results" ? "Results" : "Schedule",
    });
  }, [
    leagueDetails,
    navigation,
    selectedLeague,
    t,
    tabIndex,
    tabsList,
    selectedSeriesGlobal?.name,
    selectedTab,
  ]);

  useEffect(() => {
    getDataHandler();
  }, []);

  const actionSheetItems = [
    leagueDetails?.canApprovePlayers === 1 && {
      title: t("CREATE_STANDARD_SERIES"),
      action: () => {
        navigation?.navigate("ManageSeriesScreen", {
          mode: "Add",
          type: "standard",
        });
      },
      imageSource: "",
    },
    leagueDetails?.canApprovePlayers === 1 && {
      title: t("CREATE_ADVANCED_SERIES"),
      action: () => {
        navigation?.navigate("ManageAdvancedSeriesScreen", { mode: "Add" });
      },
      imageSource: "",
    },
    leagueDetails?.canApprovePlayers === 1 && {
      title: t("CREATE_TEAM"),
      action: () => {
        navigation.navigate("CreateOrUpdateTeamScreen", {
          screenTitle: t("CREATE_TEAM"),
          showAllSeries: true,
          ...createTeamProps,
        });
        // swiperTabsRef.current?.changeActiveIndex(4);
      },
      imageSource: "",
    },
    leagueDetails?.canApprovePlayers === 1 && {
      title: t("CREATE_SCHEDULE"),
      action: () => {
        navigation.navigate("ManageFixtureScreen", { mode: "Add" });
      },
      imageSource: "",
    },
    leagueDetails?.canApprovePlayers === 1 && {
      title: `${t("APPROVE_PLAYERS")} (${leagueDetails?.approvePlayersCount ?? 0
        })`,
      action: () => {
        navigation.navigate("ApprovePlayersScreen");
      },
      imageSource: "",
    },
    leagueDetails?.canApproveProfileClaims === 1 && {
      title: `${t("PLAYER_PROFILE_CLAIMS")} (${leagueDetails?.profileClaimsCount ?? 0
        })`,
      action: () => {
        navigation.navigate("PlayerProfileClaimScreen");
      },
      imageSource: "",
    },
  ].filter(Boolean);

  const closeFixtureActionSheetHandler = useCallback(() => {
    setFixtureActionSheetProps((prev) => ({ ...prev, open: false }));
  }, []);

  const closeDeleteConfirmationModalHandler = useCallback(() => {
    setShowDeleteConfirmationModal(false);
  }, []);

  const deleteFixtureHandler = useCallback(async () => {
    closeDeleteConfirmationModalHandler();
    const response = await unwrapResult(
      await dispatch(
        deleteFixtureThunk({
          fixtureId: String(fixtureActionSheetProps?.fixture?.fixtureId),
          clubId: String(selectedLeague?.clubId ?? ""),
        })
      )
    );
    matchesScreenRef.current?.onRefresh();
    if (response?.responseState) {
      ShowToast({
        title: "Fixture Deleted Successfully",
        toast,
        variant: "Success",
      });
    } else {
      ShowToast({
        title: response?.errorMessage,
        toast,
        variant: "Error",
      });
    }
  }, [selectedLeague, fixtureActionSheetProps]);

  useEffect(() => {
    if (showShareActionSheet) {
      shareActionSheetRef?.current?.open();
    } else {
      shareActionSheetRef?.current?.close();
    }
    if (showActionSheet) {
      controlPanelActionSheetRef?.current?.open();
    } else {
      controlPanelActionSheetRef?.current?.close();
    }
  }, [showShareActionSheet, showActionSheet]);

  useEffect(() => {
    dispatch(resetFilters());
  }, []);

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack
          flex={1}
          mb={showLeagueDetailsInHome && from === "bottomBar" ? 70 : undefined}
        >
          {/* <CollapsableTabView
            initialTab={MATCHES}
            Header={LeagueHeader}
            data={collapsableTabs}
            onRefreshCallback={getDataHandler}
          /> */}

          {bgLoading && <BgLoader />}

          <SwiperTabs
            tabs={collapsableTabs}
            Header={<LeagueHeader getLoading={setBgLoading} />}
            initialTab={initialTab}
            ref={swiperTabsRef}
            selectedTabIndex={(selectedTab) => setTabIndex(selectedTab)}
          />

          <ActionSheetComponent
            handleClose={toggleActionSheet}
            ref={controlPanelActionSheetRef}
            actionSheetItems={actionSheetItems}
            title={t("CONTROL_PANEL")}
          />
          <ActionSheetComponent
            // showActionSheet={fixtureActionSheetProps?.open}
            ref={fixtureActionSheetRef}
            // handleClose={closeFixtureActionSheetHandler}
            actionSheetItems={fixtureActionSheetItems}
          />

          <ActionSheetComponent
            // showActionSheet={fixtureActionSheetProps?.open}
            ref={seriesActionSheetRef}
            // handleClose={closeFixtureActionSheetHandler}
            actionSheetItems={seriesActionSheetItems}
          />

          <ActionSheetComponent
            title={t("SELECT_SHARE_OPTION")}
            ref={shareActionSheetRef}
            handleClose={toggleShareActionSheet}
            // showActionSheet={showShareActionSheet}
            actionSheetItems={shareActionSheetItems}
          />
          <DeleteModal
            showModal={showDeleteConfirmationModal}
            description={t("ARE_YOU_SURE_YOU_WANT_TO_DELETE_SCHEDULE")}
            onClickCancel={closeDeleteConfirmationModalHandler}
            onClose={closeDeleteConfirmationModalHandler}
            onClickOk={deleteFixtureHandler}
          />
          <AdBanner adUnitId={stickyFooterAdUnitId[0].id} />
        </VStack>
      }
    />
  );
};
