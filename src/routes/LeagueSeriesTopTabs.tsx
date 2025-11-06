import { Image, useToast } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { getSeriesDetailsThunk } from "../api/thunks/leagueSeriesThunk";
import { deleteFixtureThunk } from "../api/thunks/leaguesThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../components/ActionSheetComponent";
import { BgLoader } from "../components/BgLoader";
import { CollapsableTabViewData } from "../components/CollapsableTabView/CollapsableTabView.interface";
import { ConditionalRender } from "../components/ConditionalRender";
import CustomButton from "../components/CustomButton";
import { DeleteModal } from "../components/DeleteModal";
import LoaderComponent from "../components/LoaderComponent";
import { SeriesHeader } from "../components/SeriesHeader";
import { ShowToast } from "../components/ShowToast";
import { SubmitButton } from "../components/SubmitButton";
import { SwiperTabs } from "../components/SwiperTabs";
import { FixtureList } from "../interfaces/LeaguesInterface";
import { IdValue } from "../interfaces/ScoringInterface";
import { AlbumsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/SeriesScreen/Tabs/AlbumsScreen";
import { InfoScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/SeriesScreen/Tabs/InfoScreen";
import { MatchesScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/SeriesScreen/Tabs/MatchesScreen";
import { SeriesPlayerStatsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/SeriesScreen/Tabs/PlayerStatsScreen";
import { SeriesPointsTableScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/SeriesScreen/Tabs/PointsTableScreen";
import { SeriesTeamsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/SeriesScreen/Tabs/TeamsScreen";
import {
  getCanCreateMatch,
  getCanCreateTeam,
  getLeagueMatches,
  getLeagueSchedule,
  getMatchesResultFilter,
  getSelectedGlobalSeries,
  getSelectedLeague,
  getShowShareActionSheetForSeries,
  getSkipLogin,
  getTeamsList,
} from "../store/selector";
import {
  setSelectedSeriesId,
  setShowShareActionSheetForSeries,
} from "../store/slices/leagueSeriesSlice";
import { setSelectedSeries } from "../store/slices/leagueTeamSlice";
import { dispatch } from "../store/store";
import { getTransformedTeamsList } from "../utils/common";
import { getShareActionSheetItems } from "../utils/shareActionSheetItems";
import {
  ALBUMS,
  INFO,
  MATCHES,
  PLAYER_STATS,
  POINT_TABLE,
  SCHEDULE,
  TEAMS,
} from "../utils/strings";
import { AppStackParamList } from "./AppStack";

export type LeagueSeriesTopTabsParamList = {
  [INFO]: { seriesId: number };
  [MATCHES]: { seriesId: number };
  [POINT_TABLE]: { seriesId: number };
  [PLAYER_STATS]: { seriesId: number };
  [TEAMS]: { seriesId: number };
  [ALBUMS]: { seriesId: number };
};

const seriesTabConfig: Record<number, string> = {
  0: INFO,
  1: MATCHES,
  2: POINT_TABLE,
  3: PLAYER_STATS,
  4: TEAMS,
  5: ALBUMS,
};

export const getKeyByValue = (
  obj: Record<number, string>,
  value: string
): number | undefined => {
  return Number(Object.keys(obj).find((key) => obj[Number(key)] === value));
};

const AddIcon = () => (
  <Image
    source={require("../../assets/icons/addCircleWhite.png")}
    h={15}
    w={15}
    alt=""
  />
);

export const LeagueSeriesTopTabs = ({
  seriesId,
  fromDeepLink = false,
  initialTab,
  matchesTab,
}: {
  seriesId: number;
  fromDeepLink?: boolean;
  initialTab?: string;
  matchesTab?: string;
}) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const toast = useToast();

  const skipLogin = useSelector(getSkipLogin);
  const selectedLeague = useSelector(getSelectedLeague);
  const canCreateTeam = useSelector(getCanCreateTeam);
  const canCreateMatch = useSelector(getCanCreateMatch);
  const scheduleList = useSelector(getLeagueSchedule);
  const teamsList = useSelector(getTeamsList);
  const showShareActionSheetForSeries = useSelector(
    getShowShareActionSheetForSeries
  );
  const selectedSeriesGlobal = useSelector(getSelectedGlobalSeries);
  const filtersData = useSelector(getMatchesResultFilter);

  const transformedTeamsList = useMemo(
    () => getTransformedTeamsList(teamsList),
    [teamsList]
  );
 const matchesList = useSelector(getLeagueMatches);
  const [createTeamProps, setCreateTeamProps] = useState<{
    seriesDetails: IdValue;
    teamName: string;
  }>();
  const [loading, setLoading] = useState(true);
  const [bgLoading, setBgLoading] = useState(false);
  // const [selectedTab, setSelectedTab] = useState(matchesTab);
  console.log("matchesList?.length matchesTab",matchesList?.length,matchesTab);
  
  const [selectedTab, setSelectedTab] = useState(matchesList?.length==0?"Schedule":matchesTab);
  const [fixtureActionSheetProps, setFixtureActionSheetProps] = useState<{
    open: boolean;
    fixture?: FixtureList;
  }>({
    open: false,
    fixture: undefined,
  });
  const [showDeleteConfirmationModal, setShowDeleteConfirmationModal] =
    useState(false);
  const [selectedSeriesTab, setSelectedSeriesTab] = useState(1);

  const infoScreenRef = useRef(null);
  const matchesScreenRef = useRef(null);
  const pointsTableScreenRef = useRef(null);
  const albumsScreenRef = useRef(null);
  const teamsScreenRef = useRef(null);
  const playerStatsScreenRef = useRef(null);
  const fixtureActionSheetRef = useRef<ActionSheetComponentRefProps>(null);
  const shareActionSheetRefForSeries =
    useRef<ActionSheetComponentRefProps>(null);
  const selectedTeam = useRef<IdValue>({
    id: "All Teams",
    value: "All Teams",
  });

  useEffect(() => {
  if (!matchesList ) return; 
  setSelectedTab(matchesList.length === 0 ? "Schedule" : matchesTab);

}, [matchesList, matchesTab]);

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

  const tabsConfig: CollapsableTabViewData[] = [
    {
      label: t("INFO"),
      component: <InfoScreen {...{ seriesId }} ref={infoScreenRef} />,
      ref: infoScreenRef,
    },
    {
      label: t("MATCHES"),
      component: (
        <MatchesScreen
          {...{ seriesId }}
          ref={matchesScreenRef}
          onChangeTab={setSelectedTab}
          selectedTab={selectedTab}
          onPressCard={(item) => {
            setFixtureActionSheetProps({ open: true, fixture: item });
          }}
        />
      ),
      ref: matchesScreenRef,
      render: (
        <ConditionalRender
          condition={
            selectedTab === SCHEDULE &&
            canCreateMatch === 1 &&
            scheduleList?.length > 0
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
                navigation.navigate("ManageFixtureScreen", {
                  mode: "Add",
                  seriesId,
                })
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
      component: <SeriesPointsTableScreen ref={pointsTableScreenRef} />,
      ref: pointsTableScreenRef,
    },
    {
      label: t("PLAYER_STATS"),
      component: (
        <SeriesPlayerStatsScreen
          {...{ seriesId, fromDeepLink }}
          ref={playerStatsScreenRef}
        />
      ),
      ref: playerStatsScreenRef,
    },
    {
      label: t("TEAMS"),
      component: (
        <SeriesTeamsScreen
          {...{ seriesId, getCreateTeamProps: setCreateTeamProps }}
          ref={teamsScreenRef}
        />
      ),
      render: canCreateTeam === 1 &&
        !skipLogin &&
        formattedData?.length > 0 && (
          <CustomButton
            title={t("CREATE_TEAM")}
            onPress={() => {
              dispatch(setSelectedSeriesId(selectedSeriesGlobal?.id));
              navigation.navigate("CreateOrUpdateTeamScreen", {
                screenTitle: t("CREATE_TEAM"),
                ...{
                  ...createTeamProps,
                  seriesDetails: {
                    id: selectedSeriesGlobal?.id,
                    value: selectedSeriesGlobal?.name,
                  },
                },
              });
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
      ref: teamsScreenRef,
    },
    {
      label: t("ALBUMS"),
      component: <AlbumsScreen ref={albumsScreenRef} />,
      ref: albumsScreenRef,
    },
  ];

  const fixtureActionSheetItems = [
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

  const toggleShareActionSheet = () => {
    dispatch(setShowShareActionSheetForSeries(!showShareActionSheetForSeries));
  };

  const shareActionSheetItems = useMemo(() => {
    return getShareActionSheetItems({
      navigation,
      clubId: selectedLeague?.clubId,
      seriesId: seriesId,
      t,
      type: "series",
      seriesName: selectedSeriesGlobal?.name,
      leagueName: selectedLeague?.clubName,
      onPressAction: () => {
        toggleShareActionSheet();
      },
      selectedTab: seriesTabConfig[selectedSeriesTab],
      matchsActiveTab: selectedTab,
      teamName: selectedTeam.current?.value,
    });
  }, [
    navigation,
    selectedLeague?.clubId,
    selectedSeriesGlobal,
    seriesId,
    t,
    selectedSeriesTab,
    selectedTab,
    selectedTeam.current,
  ]);

  const getDataHandler = async () => {
    if (selectedLeague) {
      setLoading(true);
      await dispatch(
        getSeriesDetailsThunk({ clubId: selectedLeague?.clubId, seriesId })
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    getDataHandler();
  }, [selectedLeague]);

  useEffect(() => {
    if (fixtureActionSheetProps?.open && fixtureActionSheetItems?.length > 0)
      fixtureActionSheetRef.current?.open();
  }, [fixtureActionSheetProps]);

  useEffect(() => {
    dispatch(setSelectedSeries(Number(seriesId)));
    dispatch(setSelectedSeriesId(Number(seriesId)));

    // return () => {
    //   dispatch(setSelectedSeries(null));
    // };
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
    if (showShareActionSheetForSeries) {
      shareActionSheetRefForSeries.current?.open();
    } else {
      shareActionSheetRefForSeries.current?.close();
    }
  }, [showShareActionSheetForSeries]);

  useEffect(() => {
    if (filtersData?.teamId && filtersData?.teamId !== "All Teams") {
      selectedTeam.current = transformedTeamsList?.find(
        (item) => item?.id == filtersData?.teamId
      ) ?? {
        id: "All Teams",
        value: "All Teams",
      };
    }
  }, [filtersData, transformedTeamsList]);

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <>
          {bgLoading && <BgLoader />}
          <SwiperTabs
            tabs={tabsConfig}
            Header={<SeriesHeader getLoading={setBgLoading} />}
            initialTab={getKeyByValue(seriesTabConfig, initialTab)}
            selectedTabIndex={(index: number) => {
              setSelectedSeriesTab(index);
            }}
          />

          <ActionSheetComponent
            // showActionSheet={fixtureActionSheetProps?.open}
            ref={fixtureActionSheetRef}
            // handleClose={closeFixtureActionSheetHandler}
            actionSheetItems={fixtureActionSheetItems}
          />
          <ActionSheetComponent
            title={t("SELECT_SHARE_OPTION")}
            ref={shareActionSheetRefForSeries}
            handleClose={toggleShareActionSheet}
            actionSheetItems={shareActionSheetItems}
          />

          <DeleteModal
            showModal={showDeleteConfirmationModal}
            description="Are You Sure Wnat to Delete Fixture?"
            onClickCancel={closeDeleteConfirmationModalHandler}
            onClose={closeDeleteConfirmationModalHandler}
            onClickOk={deleteFixtureHandler}
          />
        </>
        // <CollapsableTabView
        //   data={tabsConfig}
        //   Header={SeriesHeader}
        //   initialTab={MATCHES}
        //   onRefreshCallback={getDataHandler}
        // />
      }
    />
  );
};
