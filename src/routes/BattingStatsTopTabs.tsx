import { Image, Pressable, View, VStack } from "@gluestack-ui/themed";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import React, { useCallback, useEffect, useRef, useState } from "react";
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
import { getTopPerformanceByCategory } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BattingStats/BattingStats.helpers";
import { BestBattingAverageScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BattingStats/BestBattingAverageScreen";
import { BestBattingStrikeRateScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BattingStats/BestBattingStrikeRateScreen";
import { HighestScoreScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BattingStats/HighestScoreScreen";
import { Most100sScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BattingStats/Most100sScreen";
import { Most50sScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BattingStats/Most50sScreen";
import { MostFoursScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BattingStats/MostFoursScreen";
import { MostRunsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BattingStats/MostRunsScreen";
import { MostSixesScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/PlayerStatsScreen/Tabs/BattingStats/MostSixesScreen";
import {
  getBattingStats,
  getBattingStatsFilters,
  getSelectedLeague,
  getTeamsList,
  getTransformedSeriesList,
} from "../store/selector";
import { setBattingStatsFilters } from "../store/slices/leaguesSlice";
import { dispatch } from "../store/store";
import { newDesignColors } from "../styles/colors";

export type BattingStatsTopTabsParamList = {
  "Most Runs": undefined;
  "Most Fours": undefined;
  "Most Sixes": undefined;
  "Most 50s": undefined;
  "Most 100s": undefined;
  "Highest Score": undefined;
  "Best Batting Average": undefined;
  "Best Batting Strike Rate": undefined;
  Empty: undefined;
};

interface BattingStatsTopTabsProps {
  seriesId: number;
  callBack: ({
    seriesId,
    teamId,
    powerplay,
  }: {
    seriesId?: StringOrNumber;
    teamId?: StringOrNumber;
    powerplay?: number;
  }) => void;
  showSeries?: boolean;
  initialTab?: string;
}

const Tab = createMaterialTopTabNavigator<BattingStatsTopTabsParamList>();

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

export const BattingStatsTopTabs = ({
  seriesId,
  callBack,
  showSeries,
  initialTab = "",
}: BattingStatsTopTabsProps) => {
  const { t } = useTranslation();

  const swiperTabsRef = useRef<SwiperTabsMethods>();

  const selectedLeague = useSelector(getSelectedLeague);
  const teamList = useSelector(getTeamsList) || [];
  const battingStatsFilters = useSelector(getBattingStatsFilters);

  const battingStats = useSelector(getBattingStats) || [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openTeamsModal, setOpenTeamsModal] = useState(false);
  const [openPowerplayModal, setOpenPowerplayModal] = useState(false);
  const [openSeriesModal, setOpenSeriesModal] = useState(false);

  const transformedSeriesList = useSelector(getTransformedSeriesList);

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
      seriesId: battingStatsFilters?.selectedSeries?.id ?? seriesId,
      teamId: battingStatsFilters?.selectedTeam?.id,
      powerPlay:
        battingStatsFilters?.selectedPowerplay?.id === "Powerplay" ? 1 : 0,
    });

    filterCloseHandler();
  }, [battingStatsFilters]);

  const runs = getTopPerformanceByCategory(battingStats, "Runs");
  const fours = getTopPerformanceByCategory(battingStats, "Fours");
  const sixes = getTopPerformanceByCategory(battingStats, "Sixes");
  const fifties = getTopPerformanceByCategory(battingStats, "50s");
  const hundreds = getTopPerformanceByCategory(battingStats, "100s");
  const highestScore = getTopPerformanceByCategory(battingStats, "HS");
  const bestBattingAverage = getTopPerformanceByCategory(battingStats, "Avg");
  const bestBattingStrikeRate = getTopPerformanceByCategory(
    battingStats,
    "S.R"
  );

  const renderTabNavigator =
    runs?.length > 0 ||
    fours?.length > 0 ||
    sixes?.length > 0 ||
    fifties?.length > 0 ||
    hundreds?.length > 0 ||
    highestScore?.length > 0 ||
    bestBattingAverage?.length > 0 ||
    bestBattingStrikeRate?.length > 0;

  const openModalHandler = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  const tabs = [
    runs?.length > 0 && {
      label: t("MOST_RUNS"),
      component: <MostRunsScreen data={runs} />,
    },
    fours?.length > 0 && {
      label: t("MOST_FOURS"),
      component: <MostFoursScreen data={fours} />,
    },
    sixes?.length > 0 && {
      label: t("MOST_SIXES"),
      component: <MostSixesScreen data={sixes} />,
    },
    fifties?.length > 0 && {
      label: t("MOST_50s"),
      component: <Most50sScreen data={fifties} />,
    },
    hundreds?.length > 0 && {
      label: t("MOST_100s"),
      component: <Most100sScreen data={hundreds} />,
    },
    highestScore?.length > 0 && {
      label: t("HIGHEST_SCORE"),
      component: <HighestScoreScreen data={highestScore} />,
    },
    bestBattingAverage?.length > 0 && {
      label: t("BEST_BATTING_AVERAGE"),
      component: <BestBattingAverageScreen data={bestBattingAverage} />,
    },
    bestBattingStrikeRate?.length > 0 && {
      label: t("BEST_BATTING_STRIKE_RATE"),
      component: <BestBattingStrikeRateScreen data={bestBattingStrikeRate} />,
    },
  ].filter(Boolean);

  const getInitialTabs = (initialTab: string) => {
    if (initialTab) {
      if (initialTab === "Most Runs") {
        return 0;
      } else if (initialTab === "Most Fours") {
        return 1;
      } else if (initialTab === "Most Sixes") {
        return 2;
      } else if (initialTab === "Most Fifties") {
        return 3;
      } else if (initialTab === "Most Hundreds") {
        return 4;
      } else if (initialTab === "Highest Score") {
        return 5;
      } else if (initialTab === "Best Batting Avg") {
        return 6;
      } else if (initialTab === "Best Batting Strike Rate") {
        return 7;
      } else if (initialTab === "Highest Strike Rate") {
        return 8;
      }
    }
    return 0;
  };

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
          //   {runs?.length > 0 && (
          //     <Tab.Screen
          //       name={"Most Runs"}
          //       component={MostRunsScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {fours?.length > 0 && (
          //     <Tab.Screen
          //       name={"Most Fours"}
          //       component={MostFoursScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {sixes?.length > 0 && (
          //     <Tab.Screen
          //       name={"Most Sixes"}
          //       component={MostSixesScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {fifties?.length > 0 && (
          //     <Tab.Screen
          //       name={"Most 50s"}
          //       component={Most50sScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {hundreds?.length > 0 && (
          //     <Tab.Screen
          //       name={"Most 100s"}
          //       component={Most100sScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {highestScore?.length > 0 && (
          //     <Tab.Screen
          //       name={"Highest Score"}
          //       component={HighestScoreScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {bestBattingAverage?.length > 0 && (
          //     <Tab.Screen
          //       name={"Best Batting Average"}
          //       component={BestBattingAverageScreen}
          //       options={{ lazy: true }}
          //     />
          //   )}
          //   {bestBattingStrikeRate?.length > 0 && (
          //     <Tab.Screen
          //       name={"Best Batting Strike Rate"}
          //       component={BestBattingStrikeRateScreen}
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
            <EmptyDataComponent title={t("BATTING_STATS_NOT_AVAILABLE")} />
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
                  (battingStatsFilters?.selectedSeries?.value as string) ?? ""
                }
                onPress={() => setOpenSeriesModal(true)}
              />
            )}
            <InfoCardDropdown
              title={t("TEAM")}
              value={(battingStatsFilters?.selectedTeam?.value as string) ?? ""}
              onPress={() => setOpenTeamsModal(true)}
            />
            <InfoCardDropdown
              title={t("POWERPLAY")}
              value={
                (battingStatsFilters?.selectedPowerplay?.value as string) ?? ""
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
          value={battingStatsFilters?.selectedSeries ?? undefined}
          onClickOk={async (data) => {
            await dispatch(
              getTeamsListThunk({
                clubId: Number(selectedLeague?.clubId),
                seriesID: Number(data?.id) ?? Number(seriesId),
              })
            );
            dispatch(
              setBattingStatsFilters({
                ...battingStatsFilters,
                selectedSeries: data,
                selectedTeam:
                  data?.id === battingStatsFilters?.selectedSeries?.id
                    ? battingStatsFilters?.selectedTeam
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
          value={battingStatsFilters?.selectedTeam ?? undefined}
          onClickOk={(data) => {
            dispatch(
              setBattingStatsFilters({
                ...battingStatsFilters,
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
          value={battingStatsFilters?.selectedPowerplay ?? undefined}
          onClickOk={(data) => {
            dispatch(
              setBattingStatsFilters({
                ...battingStatsFilters,
                selectedPowerplay: data,
              })
            );
          }}
        />
      )}
    </>
  );
};
