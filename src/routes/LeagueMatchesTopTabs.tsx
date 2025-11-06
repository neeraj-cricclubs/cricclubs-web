import { t } from "i18next";
import React, { forwardRef } from "react";
import { Tabs } from "../components/Tabs";
import { StringOrNumber } from "../interfaces/ScoringInterface";
import { ResultsScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/MatchesScreen/Tabs/ResultsScreen";
import { ScheduleScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/MatchesScreen/Tabs/ScheduleScreen";
import { newDesignColors } from "../styles/colors";
import { RESULTS, SCHEDULE } from "../utils/strings";

export type LeagueMatchesTopTabsParamList = {
  [RESULTS]: {
    teamId: StringOrNumber;
    seriesId: StringOrNumber;
    hideFilters: boolean;
    showOnlyTeamsFilters: boolean;
  };
  [SCHEDULE]: {
    teamId: StringOrNumber;
    seriesId: StringOrNumber;
    hideFilters: boolean;
    showOnlyTeamsFilters: boolean;
  };
};

export const LeagueMatchesTopTabs = forwardRef(
  (
    {
      teamId,
      seriesId,
      hideFilters,
      showOnlyTeamsFilters = false,
      onChangeTab,
      onPressCard,
      selectedTab,
      showTeamAvailability,
      resultsEmptyString,
      scheduleEmptyString,
      type,
    }: {
      teamId: StringOrNumber;
      seriesId: StringOrNumber;
      hideFilters: boolean;
      showOnlyTeamsFilters?: boolean;
      onChangeTab?: (key: string) => void;
      onPressCard?: (data: any) => void;
      selectedTab: string;
      showTeamAvailability?: boolean;
      resultsEmptyString?: string;
      scheduleEmptyString?: string;
      type?: "league" | "series" | "team";
    },
    ref
  ) => {
    
    const tabsData = [
      {
        title: t("RESULTS"),
        key: RESULTS,
        children: (
          <ResultsScreen
            route={{
              params: {
                teamId,
                seriesId,
                hideFilters,
                showOnlyTeamsFilters,
                resultsEmptyString,
              },
            }}
            ref={ref}
          />
        ),
      },
      {
        title: t("SCHEDULE"),
        key: SCHEDULE,
        children: (
          <ScheduleScreen
            route={{
              params: {
                teamId,
                seriesId,
                hideFilters,
                showOnlyTeamsFilters,
                onPressCard,
                showTeamAvailability,
                scheduleEmptyString,
                type,
              },
            }}
            ref={ref}
          />
        ),
      },
    ];

    return (
      <Tabs
        data={tabsData}
        onChangeTab={onChangeTab}
        defaultTab={selectedTab}
        tabsContainerStyle={{
          paddingHorizontal: 13,
          backgroundColor: newDesignColors.white,
        }}
        tabType="normal"
        activeTextColor={newDesignColors?.primaryColor}
        tabTextVariant="cardText"
      />
    );
  }
);
