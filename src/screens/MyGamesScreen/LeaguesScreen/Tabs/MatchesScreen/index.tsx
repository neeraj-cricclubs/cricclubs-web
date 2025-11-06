import React, { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { LeagueMatchesTopTabs } from "../../../../../routes/LeagueMatchesTopTabs";

export const MatchesScreen = forwardRef(
  (
    {
      onChangeTab,
      onPressCard,
      selectedTab,
      showTeamAvailability = false,
    }: {
      onChangeTab?: (key: string) => void;
      onPressCard?: (data: any) => void;
      selectedTab: string;
      showTeamAvailability?: boolean;
    },
    ref
  ) => {
    const { t } = useTranslation();


    return (
      <LeagueMatchesTopTabs
        teamId={""}
        seriesId={""}
        hideFilters={true}
        ref={ref}
        onChangeTab={onChangeTab}
        onPressCard={onPressCard}
        selectedTab={selectedTab}
        showTeamAvailability={showTeamAvailability}
        resultsEmptyString={t("LEAGUE_RESULTS_EMPTY")}
        type="league"
      />
    );
  }
);
