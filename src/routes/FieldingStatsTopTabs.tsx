import { Image, Pressable, View, VStack } from "@gluestack-ui/themed";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { getTeamsListThunk } from "../api/thunks/leaguesThunk";
import { ConditionalRender } from "../components/ConditionalRender";
import { EmptyDataComponent } from "../components/EmptyDataComponent";
import { InfoCardDropdown } from "../components/InfoCardDropdown";
import ModalComponent from "../components/ModalComponent";
import { SelectModalComponent } from "../components/SelectModalComponent";
import { SwiperTabs, SwiperTabsMethods } from "../components/SwiperTabs";
import { StringOrNumber } from "../interfaces/ScoringInterface";
import { BestFielderScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/FieldingStats/BestFielderScreen";
import { BestWicketKeeperScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/FieldingStats/BestWicketKeeperScreen";
import { MostCatchesScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/FieldingStats/MostCatchesScreen";
import { MostIndirectRunoutsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/FieldingStats/MostIndirectRunoutsScreen";
import { MostRunoutsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/FieldingStats/MostRunoutsScreen";
import { OverallFieldingStatsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/FieldingStats/OverallFieldingStatsScreen";
import {
  getFieldingStats,
  getFieldingStatsFilters,
  getLeaguesSeriesList,
  getSelectedLeague,
  getTeamsList,
} from "../store/selector";
import { setFieldingStatsFilters } from "../store/slices/leaguesSlice";
import { dispatch } from "../store/store";
import { newDesignColors } from "../styles/colors";
import {
  BEST_FIELDER,
  BEST_WICKET_KEEPER,
  MOST_CATCHES,
  OVERALL_FIELDING_STATS,
} from "../utils/strings";

export type LeagueMatchesTopTabsParamList = {
  [MOST_CATCHES]: undefined;
  [BEST_WICKET_KEEPER]: undefined;
  [BEST_FIELDER]: undefined;
  [OVERALL_FIELDING_STATS]: undefined;
};

interface FieldingStatsTopTabsProps {
  seriesId: number;
  callBack: ({
    seriesId,
    teamId,
    powerplay,
  }: {
    powerplay?: number;
    teamId?: StringOrNumber;
    seriesId?: StringOrNumber;
  }) => void;
  showSeries?: boolean;
  initialTab?: string;
}

const Tab = createMaterialTopTabNavigator<LeagueMatchesTopTabsParamList>();

const FilterIcon = ({ onPress }) => (
  <Pressable
    p={13}
    ml={13}
    borderWidth={1}
    borderRadius={15}
    alignItems="center"
    alignSelf="flex-end"
    justifyContent="center"
    bg={newDesignColors.white}
    borderColor={newDesignColors.borderColor}
    onPress={onPress}
  >
    <Image
      w={17}
      h={17}
      alt=""
      source={require("../../assets/icons/filterIcon.png")}
    />
  </Pressable>
);

export const FieldingStatsTopTabs = ({
  seriesId,
  callBack,
  showSeries,
  initialTab = "",
}: FieldingStatsTopTabsProps) => {
  const { t } = useTranslation();

  const swiperTabsRef = useRef<SwiperTabsMethods>();

  const selectedLeague = useSelector(getSelectedLeague);
  const seriesList = useSelector(getLeaguesSeriesList) || [];
  const teamList = useSelector(getTeamsList) || [];
  const fieldingStatsFilters = useSelector(getFieldingStatsFilters);

  const fieldingStats = useSelector(getFieldingStats) ?? [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openTeamsModal, setOpenTeamsModal] = useState(false);
  const [openPowerplayModal, setOpenPowerplayModal] = useState(false);
  const [openSeriesModal, setOpenSeriesModal] = useState(false);

  const transformedSeriesList = useMemo(() => {
    return seriesList?.map((series) => ({
      id: series?.seriesID,
      value: series?.seriesName,
    }));
  }, [seriesList]);

  const transformedTeamList = teamList
    ?.filter((item) => item?.teams)
    ?.flatMap((item) =>
      item?.teams?.map((team) => ({
        id: team?.teamID,
        value: team?.teamName,
      }))
    );

  const filterCloseHandler = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const powerplayModalCloseHandler = useCallback(() => {
    setOpenPowerplayModal(false);
  }, []);

  const teamsModalCloseHandler = useCallback(() => {
    setOpenTeamsModal(false);
  }, []);

  const seriesModalCloseHandler = useCallback(() => {
    setOpenSeriesModal(false);
  }, []);

  const onConfirmFilterHandler = useCallback(() => {
    callBack({
      seriesId: fieldingStatsFilters?.selectedSeries?.id ?? seriesId,
      teamId: fieldingStatsFilters?.selectedTeam?.id,
      powerplay:
        fieldingStatsFilters?.selectedPowerplay?.id === "Powerplay" ? 1 : 0,
    });

    filterCloseHandler();
  }, [fieldingStatsFilters]);

  const tabs = [
    {
      label: t("MOST_CATCHES"),
      component: <MostCatchesScreen />,
    },
    {
      label: t("BEST_WICKET_KEEPER"),
      component: <BestWicketKeeperScreen />,
    },
    {
      label: t("BEST_FIELDER"),
      component: <BestFielderScreen />,
    },
    {
      label: t("OVERALL_FIELDING_STATS"),
      component: <OverallFieldingStatsScreen />,
    },
    {
      label: t("MOST_RUNOUTS"),
      component: <MostRunoutsScreen />,
    },
    {
      label: t("MOST_INDIRECT_RUNOUTS"),
      component: <MostIndirectRunoutsScreen />,
    },
  ].filter(Boolean);

  const getInitialTabs = (initialTab: string) => {
    if (initialTab) {
      if (initialTab === "Most Catches") {
        return 0;
      } else if (initialTab === "Best Wicket keeper") {
        return 1;
      } else if (initialTab === "Best Fielder") {
        return 2;
      } else if (initialTab === "Overall Fielding Stats") {
        return 3;
      } else if (initialTab === "Most Run Outs") {
        return 4;
      } else if (initialTab === "Most Indirect Run Outs") {
        return 5;
      }
    }
    return 0;
  };

  const openModalHandler = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  useEffect(() => {
    swiperTabsRef?.current?.changeActiveIndex?.(getInitialTabs(initialTab));
  }, [initialTab]);

  return (
    <>
      <ConditionalRender
        condition={fieldingStats?.slice(0, 3)?.length > 0}
        ifTrue={
          <SwiperTabs
            tabs={tabs}
            initialTab={getInitialTabs(initialTab)}
            renderInTabs={<FilterIcon onPress={openModalHandler} />}
            ref={swiperTabsRef}
          />
        }
        ifFalse={
          <View flex={1} py={10} px={13}>
            <FilterIcon onPress={openModalHandler} />
            <EmptyDataComponent title={t("FIELDING_STATS_NOT_AVAILABLE")} />
          </View>
        }
      />

      {/* <Tab.Navigator
        tabBar={(props) => (
          <MyTabBar
            {...props}
            render={
              <Pressable
                p={13}
                ml={13}
                borderWidth={1}
                borderRadius={15}
                alignItems="center"
                alignSelf="flex-end"
                justifyContent="center"
                bg={newDesignColors.white}
                borderColor={newDesignColors.borderColor}
                onPress={() => {
                  setIsModalOpen(true);
                }}
              >
                <Image
                  w={17}
                  h={17}
                  alt=""
                  source={require("../../assets/icons/filterIcon.png")}
                />
              </Pressable>
            }
          />
        )}
        screenOptions={{ lazy: true }}
      >
        <Tab.Screen
          name={MOST_CATCHES}
          component={MostCatchesScreen}
          options={{ lazy: true }}
        />
        <Tab.Screen
          name={BEST_WICKET_KEEPER}
          component={BestWicketKeeperScreen}
          options={{ lazy: true }}
        />
        <Tab.Screen
          name={BEST_FIELDER}
          component={BestFielderScreen}
          options={{ lazy: true }}
        />
        <Tab.Screen
          name={OVERALL_FIELDING_STATS}
          component={OverallFieldingStatsScreen}
          options={{ lazy: true }}
        />
      </Tab.Navigator> */}

      {isModalOpen && (
        <ModalComponent
          showModal={isModalOpen}
          onClose={filterCloseHandler}
          headerTitle={t("FILTER")}
          contentStyle={{ width: "80%" }}
          onClickCancel={filterCloseHandler}
          onClickOk={onConfirmFilterHandler}
        >
          <VStack gap={10}>
            {showSeries && (
              <InfoCardDropdown
                title={t("SERIES")}
                value={
                  (fieldingStatsFilters?.selectedSeries?.value as string) ?? ""
                }
                onPress={() => setOpenSeriesModal(true)}
              />
            )}
            <InfoCardDropdown
              title={t("TEAM")}
              value={
                (fieldingStatsFilters?.selectedTeam?.value as string) ?? ""
              }
              onPress={() => setOpenTeamsModal(true)}
            />
            <InfoCardDropdown
              title={t("POWERPLAY")}
              value={
                (fieldingStatsFilters?.selectedPowerplay?.value as string) ?? ""
              }
              onPress={() => setOpenPowerplayModal(true)}
            />
          </VStack>
        </ModalComponent>
      )}

      {openSeriesModal && (
        <SelectModalComponent
          showModal={openSeriesModal}
          headerTitle={t("SELECT_SERIES")}
          onClose={seriesModalCloseHandler}
          data={transformedSeriesList ?? []}
          contentStyle={{ width: "70%", maxHeight: "50%" }}
          onClickCancel={seriesModalCloseHandler}
          value={fieldingStatsFilters?.selectedSeries ?? undefined}
          onClickOk={async (data) => {
            await dispatch(
              getTeamsListThunk({
                clubId: Number(selectedLeague?.clubId),
                seriesID: Number(data?.id) ?? Number(seriesId),
              })
            );
            dispatch(
              setFieldingStatsFilters({
                ...fieldingStatsFilters,
                selectedSeries: data,
                selectedTeam:
                  data?.id === fieldingStatsFilters?.selectedSeries?.id
                    ? fieldingStatsFilters?.selectedTeam
                    : null,
              })
            );
          }}
        />
      )}

      {openTeamsModal && (
        <SelectModalComponent
          showModal={openTeamsModal}
          headerTitle={t("SELECT_TEAM")}
          onClose={teamsModalCloseHandler}
          data={transformedTeamList ?? []}
          contentStyle={{ width: "70%", maxHeight: "50%" }}
          onClickCancel={teamsModalCloseHandler}
          value={fieldingStatsFilters?.selectedTeam ?? undefined}
          onClickOk={(data) => {
            dispatch(
              setFieldingStatsFilters({
                ...fieldingStatsFilters,
                selectedTeam: data,
              })
            );
          }}
        />
      )}

      {openPowerplayModal && (
        <SelectModalComponent
          showModal={openPowerplayModal}
          headerTitle={t("POWERPLAY")}
          onClose={powerplayModalCloseHandler}
          data={[
            { id: "Overall", value: "Overall" },
            { id: "Powerplay", value: "Powerplay" },
          ]}
          contentStyle={{ width: "70%", maxHeight: "50%" }}
          onClickCancel={powerplayModalCloseHandler}
          value={fieldingStatsFilters?.selectedPowerplay ?? undefined}
          onClickOk={(data) => {
            dispatch(
              setFieldingStatsFilters({
                ...fieldingStatsFilters,
                selectedPowerplay: data,
              })
            );
          }}
        />
      )}
    </>
  );
};
