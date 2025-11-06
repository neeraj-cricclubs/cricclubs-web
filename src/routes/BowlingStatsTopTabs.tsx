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
import { BestBowlingAverageScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BowlingStats/BestBowlingAverageScreen";
import { BestBowlingEconomyRateScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BowlingStats/BestBowlingEconomyRateScreen";
import { BestBowlingStrikeRateScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BowlingStats/BestBowlingStrikeRateScreen";
import { getBowlingTopPerformanceByCategory } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BowlingStats/BowlingStats.helpers";
import { FiveWicketsHaulScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BowlingStats/FiveWicketsHaulScreen";
import { FourWicketsHaulScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BowlingStats/FourWicketsHaulScreen";
import { MostDotBallsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BowlingStats/MostDotBallsScreen";
import { MostWicketsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BowlingStats/MostWicketsScreen";
import {
  getBowlingStats,
  getBowlingStatsFilters,
  getLeaguesSeriesList,
  getSelectedLeague,
  getTeamsList,
} from "../store/selector";
import { setBowlingStatsFilters } from "../store/slices/leaguesSlice";
import { dispatch } from "../store/store";
import { newDesignColors } from "../styles/colors";
import {
  BEST_BOWLING_AVERAGE,
  BEST_BOWLING_ECONOMY_RATE,
  BEST_BOWLING_STRIKE_RATE,
  FIVE_WICKETS_HAUL,
  FOUR_WICKETS_HAUL,
  MOST_DOT_BALLS,
  MOST_WICKETS,
} from "../utils/strings";

export type BowlingStatsTopTabsParamList = {
  [MOST_WICKETS]: undefined;
  [MOST_DOT_BALLS]: undefined;
  [BEST_BOWLING_AVERAGE]: undefined;
  [BEST_BOWLING_STRIKE_RATE]: undefined;
  [BEST_BOWLING_ECONOMY_RATE]: undefined;
  [FOUR_WICKETS_HAUL]: undefined;
  [FIVE_WICKETS_HAUL]: undefined;
  Empty: undefined;
};

interface BowlingStatsTopTabsProps {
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

const Tab = createMaterialTopTabNavigator<BowlingStatsTopTabsParamList>();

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

export const BowlingStatsTopTabs = ({
  seriesId,
  callBack,
  showSeries,
  initialTab = "",
}: BowlingStatsTopTabsProps) => {
  const { t } = useTranslation();

  const swiperTabsRef = useRef<SwiperTabsMethods>();

  const selectedLeague = useSelector(getSelectedLeague);
  const seriesList = useSelector(getLeaguesSeriesList) || [];
  const teamList = useSelector(getTeamsList) || [];
  const bowlingStatsFilters = useSelector(getBowlingStatsFilters);
  const bowlingStats = useSelector(getBowlingStats) || [];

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
      seriesId: bowlingStatsFilters?.selectedSeries?.id ?? seriesId,
      teamId: bowlingStatsFilters?.selectedTeam?.id,
      powerplay:
        bowlingStatsFilters?.selectedPowerplay?.id === "Powerplay" ? 1 : 0,
    });
    filterCloseHandler();
  }, [bowlingStatsFilters]);

  const mostWickets = getBowlingTopPerformanceByCategory(
    bowlingStats,
    "Most Wickets"
  );
  const mostDotBalls = getBowlingTopPerformanceByCategory(
    bowlingStats,
    "Most Dot Balls"
  );
  const bestBowlingAverage = getBowlingTopPerformanceByCategory(
    bowlingStats,
    "Best Bowling Average"
  );
  const bestBowlingStrikeRate = getBowlingTopPerformanceByCategory(
    bowlingStats,
    "Best Bowling Strike Rate"
  );
  const bestBowlingEconomyRate = getBowlingTopPerformanceByCategory(
    bowlingStats,
    "Best Bowling Economy Rate"
  );
  const fourWicketsHaul = getBowlingTopPerformanceByCategory(
    bowlingStats,
    "4 Wickets Haul"
  );
  const fiveWicketsHaul = getBowlingTopPerformanceByCategory(
    bowlingStats,
    "5 Wickets Haul"
  );

  const renderTabNavigator =
    mostWickets?.length > 0 ||
    mostDotBalls?.length > 0 ||
    bestBowlingAverage?.length > 0 ||
    bestBowlingStrikeRate?.length > 0 ||
    bestBowlingStrikeRate?.length > 0 ||
    bestBowlingEconomyRate?.length > 0 ||
    fourWicketsHaul?.length > 0 ||
    fiveWicketsHaul?.length > 0;

  const tabs = [
    mostWickets?.length > 0 && {
      label: t("MOST_WICKETS"),
      component: <MostWicketsScreen data={mostWickets} />,
    },
    mostDotBalls?.length > 0 && {
      label: t("MOST_DOT_BALLS"),
      component: <MostDotBallsScreen data={mostDotBalls} />,
    },
    bestBowlingAverage?.length > 0 && {
      label: t("BEST_BOWLING_AVERAGE"),
      component: <BestBowlingAverageScreen data={bestBowlingAverage} />,
    },
    bestBowlingStrikeRate?.length > 0 && {
      label: t("BEST_BOWLING_STRIKE_RATE"),
      component: <BestBowlingStrikeRateScreen data={bestBowlingStrikeRate} />,
    },
    bestBowlingEconomyRate?.length > 0 && {
      label: t("BEST_BOWLING_ECONOMY_RATE"),
      component: <BestBowlingEconomyRateScreen data={bestBowlingEconomyRate} />,
    },
    fourWicketsHaul?.length > 0 && {
      label: t("FOUR_WICKETS_HAUL"),
      component: <FourWicketsHaulScreen data={fourWicketsHaul} />,
    },
    fiveWicketsHaul?.length > 0 && {
      label: t("FIVE_WICKETS_HAUL"),
      component: <FiveWicketsHaulScreen data={fiveWicketsHaul} />,
    },
  ].filter(Boolean);

  const getInitialTabs = (initialTab: string) => {
    if (initialTab) {
      if (initialTab === "Most Wickets") {
        return 0;
      } else if (initialTab === "Most Dot Balls") {
        return 1;
      } else if (initialTab === "Best Bowling Average") {
        return 2;
      } else if (initialTab === "Best Bowling Strike Rate") {
        return 3;
      } else if (initialTab === "Best Bowling Economy Rate") {
        return 4;
      } else if (initialTab === "Most Four Wickets") {
        return 5;
      } else if (initialTab === "Most Five Wickets") {
        return 6;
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
        condition={renderTabNavigator}
        ifTrue={
          // <Tab.Navigator
          //   tabBar={(props) => (
          //     <MyTabBar
          //       {...props}
          //       render={<FilterIcon onPress={openModalHandler} />}
          //     />
          //   )}
          //   screenOptions={{ lazy: true }}
          // >
          //   {mostWickets?.length > 0 && (
          //     <Tab.Screen
          //       name={MOST_WICKETS}
          //       component={MostWicketsScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {mostDotBalls?.length > 0 && (
          //     <Tab.Screen
          //       name={MOST_DOT_BALLS}
          //       component={MostDotBallsScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {bestBowlingAverage?.length > 0 && (
          //     <Tab.Screen
          //       name={BEST_BOWLING_AVERAGE}
          //       component={BestBowlingAverageScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {bestBowlingStrikeRate?.length > 0 && (
          //     <Tab.Screen
          //       name={BEST_BOWLING_STRIKE_RATE}
          //       component={BestBowlingStrikeRateScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {bestBowlingEconomyRate?.length > 0 && (
          //     <Tab.Screen
          //       name={BEST_BOWLING_ECONOMY_RATE}
          //       component={BestBowlingEconomyRateScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {fourWicketsHaul?.length > 0 && (
          //     <Tab.Screen
          //       name={FOUR_WICKETS_HAUL}
          //       component={FourWicketsHaulScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {fiveWicketsHaul?.length > 0 && (
          //     <Tab.Screen
          //       name={FIVE_WICKETS_HAUL}
          //       component={FiveWicketsHaulScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          // </Tab.Navigator>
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
            <EmptyDataComponent title={t("BOWLING_STATS_NOT_AVAILABLE")} />
          </View>
        }
      />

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
                  (bowlingStatsFilters?.selectedSeries?.value as string) ?? ""
                }
                onPress={() => setOpenSeriesModal(true)}
              />
            )}
            <InfoCardDropdown
              title={t("TEAM")}
              value={(bowlingStatsFilters?.selectedTeam?.value as string) ?? ""}
              onPress={() => setOpenTeamsModal(true)}
            />
            <InfoCardDropdown
              title={t("POWERPLAY")}
              value={
                (bowlingStatsFilters?.selectedPowerplay?.value as string) ?? ""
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
          value={bowlingStatsFilters?.selectedSeries ?? undefined}
          onClickOk={async (data) => {
            await dispatch(
              getTeamsListThunk({
                clubId: Number(selectedLeague?.clubId),
                seriesID: Number(data?.id) ?? Number(seriesId),
              })
            );
            dispatch(
              setBowlingStatsFilters({
                ...bowlingStatsFilters,
                selectedSeries: data,
                selectedTeam:
                  data?.id === bowlingStatsFilters?.selectedSeries?.id
                    ? bowlingStatsFilters?.selectedTeam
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
          value={bowlingStatsFilters?.selectedTeam ?? undefined}
          onClickOk={(data) => {
            dispatch(
              setBowlingStatsFilters({
                ...bowlingStatsFilters,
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
          value={bowlingStatsFilters?.selectedPowerplay ?? undefined}
          onClickOk={(data) => {
            dispatch(
              setBowlingStatsFilters({
                ...bowlingStatsFilters,
                selectedPowerplay: data,
              })
            );
          }}
        />
      )}
    </>
  );
};
