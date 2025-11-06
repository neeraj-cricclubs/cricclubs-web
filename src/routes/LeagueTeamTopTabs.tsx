import { useToast } from "@gluestack-ui/themed";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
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
import { deleteFixtureThunk } from "../api/thunks/leaguesThunk";
import { getTeamThunk } from "../api/thunks/leagueTeamsThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../components/ActionSheetComponent";
import { BgLoader } from "../components/BgLoader";
import { ConditionalRender } from "../components/ConditionalRender";
import { DeleteModal } from "../components/DeleteModal";
import LoaderComponent from "../components/LoaderComponent";
import { ShowToast } from "../components/ShowToast";
import { SwiperTabs } from "../components/SwiperTabs";
import { TeamsHeader } from "../components/TeamsHeader";
import { FixtureList } from "../interfaces/LeaguesInterface";
import { AlbumsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/AlbumsScreen";
import { MatchesScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/MatchesScreen";
import { PlayersScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen";
import { TeamPlayerStatsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayerStatsScreen";
import { TeamPointsTableScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PointsTableScreen";
import {
  getSelectedGlobalSeries,
  getSelectedLeague,
  getSelectedTeam,
  getShowShareActionSheetForTeam,
  getTeamsList,
} from "../store/selector";
import { setShowShareActionSheetForTeam } from "../store/slices/leagueTeamSlice";
import { dispatch } from "../store/store";
import {
  ALBUMS,
  MATCHES,
  PLAYER_STATS,
  PLAYERS,
  POINT_TABLE,
} from "../utils/strings";
import { AppStackParamList } from "./AppStack";

export type LeagueTeamTopTabsParamList = {
  [PLAYERS]: { seriesId: number };
  [MATCHES]: { seriesId: number };
  [POINT_TABLE]: { seriesId: number };
  [PLAYER_STATS]: { seriesId: number };
  [ALBUMS]: undefined;
};

const TeamTabConfig: Record<number, string> = {
  0: PLAYERS,
  1: MATCHES,
  2: POINT_TABLE,
  3: PLAYER_STATS,
  4: ALBUMS,
};

import { IdValue } from "../interfaces/ScoringInterface";
import { getTransformedTeamsList } from "../utils/common";
import { getShareActionSheetItems } from "../utils/shareActionSheetItems";

const Tab = createMaterialTopTabNavigator<LeagueTeamTopTabsParamList>();

export const LeagueTeamTopTabs = ({
  seriesId,
  fromDeepLink,
  initialTab,
}: {
  seriesId: number;
  fromDeepLink?: boolean;
  initialTab?: number;
}) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const selectedLeague = useSelector(getSelectedLeague);
  const selectedTeam = useSelector(getSelectedTeam);
  const [selectedTab, setSelectedTab] = useState(initialTab ?? 0);
  const teamsList = useSelector(getTeamsList) || [];
  const transformedTeamsList = useMemo(
    () => getTransformedTeamsList(teamsList),
    [teamsList]
  );
  const selectedTeamRef = useRef<IdValue>({
    id: "All Teams",
    value: "All Teams",
  });
  const showShareActionSheetForTeam = useSelector(
    getShowShareActionSheetForTeam
  );
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [bgLoading, setBgLoading] = useState(false);
  const [showDeleteConfirmationModal, setShowDeleteConfirmationModal] =
    useState(false);
  const [fixtureActionSheetProps, setFixtureActionSheetProps] = useState<{
    open: boolean;
    fixture?: FixtureList;
  }>({
    open: false,
    fixture: undefined,
  });

  const playersScreenRef = useRef(null);
  const matchesScreenRef = useRef(null);
  const pointsTableScreenRef = useRef(null);
  const playerStatsScreenRef = useRef(null);
  const albumsScreenRef = useRef(null);
  const fixtureActionSheetRef = useRef<ActionSheetComponentRefProps>(null);
  const shareActionSheetRefForTeam = useRef<ActionSheetComponentRefProps>(null);
  const selectedSeriesGlobal = useSelector(getSelectedGlobalSeries);

  const tabs = [
    {
      label: t("PLAYERS"),
      component: <PlayersScreen {...{ seriesId }} ref={playersScreenRef} />,
      ref: playersScreenRef,
    },
    {
      label: t("MATCHES"),
      component: (
        <MatchesScreen
          {...{ seriesId }}
          ref={matchesScreenRef}
          onPressCard={(item) => {
            setFixtureActionSheetProps({ open: true, fixture: item });
          }}
        />
      ),
      ref: matchesScreenRef,
    },
    {
      label: t("POINT_TABLE"),
      component: (
        <TeamPointsTableScreen {...{ seriesId }} ref={pointsTableScreenRef} />
      ),
      ref: pointsTableScreenRef,
    },
    {
      label: t("PLAYER_STATS"),
      component: (
        <TeamPlayerStatsScreen
          {...{ seriesId, fromDeepLink }}
          ref={playerStatsScreenRef}
        />
      ),
      ref: playerStatsScreenRef,
    },
    {
      label: t("ALBUMS"),
      component: <AlbumsScreen ref={albumsScreenRef} />,
      ref: albumsScreenRef,
    }, // No initialParams for ALBUMS
  ];

  const fixtureActionSheetItems = [
    fixtureActionSheetProps?.fixture?.canUpdate === 1 && {
      title: t("EDIT_FIXTURE"),
      action: () => {
        navigation.navigate("ManageFixtureScreen", {
          mode: "Edit",
          fixtureData: fixtureActionSheetProps?.fixture,
        });
      },
      imageSource: "",
    },
    fixtureActionSheetProps?.fixture?.canDelete === 1 && {
      title: t("DELETE_FIXTURE"),
      action: () => {
        setShowDeleteConfirmationModal(true);
      },
      imageSource: "",
    },
  ].filter(Boolean);

  const toggleShareActionSheet = () => {
    dispatch(setShowShareActionSheetForTeam(!showShareActionSheetForTeam));
  };

  const shareActionSheetItems = useMemo(() => {
    return getShareActionSheetItems({
      navigation,
      leagueName: selectedLeague?.clubName,
      seriesName: selectedSeriesGlobal.name,
      teamName: selectedTeamRef.current.value,
      clubId: selectedLeague?.clubId,
      seriesId,
      teamId: selectedTeam,
      t,
      type: "team",
      onPressAction: () => {
        toggleShareActionSheet();
      },
      selectedTab: TeamTabConfig[selectedTab],
    });
  }, [
    navigation,
    selectedLeague,
    selectedLeague?.clubId,
    seriesId,
    selectedTeam,
    t,
    selectedTab,
    selectedTeamRef.current,
    selectedSeriesGlobal,
  ]);

  const getDataHandler = async () => {
    setLoading(true);
    await dispatch(
      getTeamThunk({
        clubId: Number(selectedLeague?.clubId),
        seriesId,
        teamId: Number(selectedTeam),
      })
    );
    setLoading(false);
  };

  useEffect(() => {
    if (selectedTeam) {
      selectedTeamRef.current = transformedTeamsList?.find(
        (item) => item?.id == selectedTeam
      ) ?? {
        id: "All Teams",
        value: "All Teams",
      };
    }
  }, [transformedTeamsList, selectedTeam]);

  useEffect(() => {
    getDataHandler();
  }, []);

  useEffect(() => {
    if (fixtureActionSheetProps?.open && fixtureActionSheetItems?.length > 0)
      fixtureActionSheetRef.current?.open();
  }, [fixtureActionSheetProps]);

  useEffect(() => {
    if (showShareActionSheetForTeam) {
      shareActionSheetRefForTeam.current?.open();
    } else {
      shareActionSheetRefForTeam.current?.close();
    }
  }, [showShareActionSheetForTeam]);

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

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <>
          {bgLoading && <BgLoader />}
          <SwiperTabs
            tabs={tabs}
            Header={<TeamsHeader getLoading={setBgLoading} />}
            initialTab={selectedTab}
            selectedTabIndex={(index: number) => setSelectedTab(index)}
          />

          <ActionSheetComponent
            // showActionSheet={fixtureActionSheetProps?.open}
            ref={fixtureActionSheetRef}
            // handleClose={closeFixtureActionSheetHandler}
            actionSheetItems={fixtureActionSheetItems}
          />
          <ActionSheetComponent
            title={t("SELECT_SHARE_OPTION")}
            ref={shareActionSheetRefForTeam}
            handleClose={toggleShareActionSheet}
            actionSheetItems={shareActionSheetItems}
          />
          <DeleteModal
            showModal={showDeleteConfirmationModal}
            description={t("ARE_YOU_SURE_YOU_WANT_TO_DELETE_SCHEDULE")}
            onClickCancel={closeDeleteConfirmationModalHandler}
            onClose={closeDeleteConfirmationModalHandler}
            onClickOk={deleteFixtureHandler}
          />
        </>
        // <CollapsableTabView
        //   data={tabs}
        // Header={TeamsHeader}
        // initialTab={MATCHES}
        //   onRefreshCallback={getDataHandler}
        // />
      }
    />
  );
};
