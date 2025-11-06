import React, { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { ReducerState } from "../../../../../../../store/store";
import { PlayerStatsScreen } from "../../../PlayerStatsScreen";

export const TeamPlayerStatsScreen = forwardRef(
  (
    { seriesId, fromDeepLink }: { seriesId: number; fromDeepLink?: boolean },
    ref
  ) => {
    const selectedTeam = useSelector(
      (state: ReducerState) => state.leagueTeam.selectedTeam
    );

    const { t } = useTranslation();

    return (
      // <ConditionalRender
      //   condition={isFocused}
      //   ifTrue={
      <PlayerStatsScreen
        teamId={Number(selectedTeam)}
        seriesId={seriesId}
        otherStats={true}
        showSeriesDropdown={false}
        ref={ref}
        showFilterInTopPerformersList={false}
        emptyDataString={t("TEAM_PLAYER_STATS_EMPTY")}
        useTeamIdToMakeStatsApi={true}
      />
    );
  }
);
