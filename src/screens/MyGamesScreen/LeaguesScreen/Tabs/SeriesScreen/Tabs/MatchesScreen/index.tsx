import React, { forwardRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { getTeamsListThunk } from "../../../../../../../api/thunks/leaguesThunk";
import { LeagueMatchesTopTabs } from "../../../../../../../routes/LeagueMatchesTopTabs";
import {
  getCanCreateMatch,
  getMatchesResultFilter,
  getSelectedClubId,
  getSelectedLeague,
} from "../../../../../../../store/selector";
import { dispatch, ReducerState } from "../../../../../../../store/store";
import { MatchesScreenProps } from "./MatchesScreen.interface";
import { useTranslation } from "react-i18next";

export const MatchesScreen = forwardRef(
  (
    { seriesId, onChangeTab, onPressCard, selectedTab }: MatchesScreenProps,
    ref
  ) => {
    const { t } = useTranslation();


    const selectedLeague = useSelector(getSelectedLeague);
    const selectedClubId = useSelector(getSelectedClubId);
    const selectedTeam = useSelector(
      (state: ReducerState) => state.leagueTeam.selectedTeam
    );
    const filtersData = useSelector(getMatchesResultFilter);
    const canCreateMatch = useSelector(getCanCreateMatch);

    useEffect(() => {
      (async () => {
        await dispatch(
          getTeamsListThunk({
            clubId: !!selectedClubId
              ? selectedClubId
              : Number(selectedLeague?.clubId),
            seriesID: filtersData?.seriesId as number,
          })
        );
      })();
    }, []);

    return (
      // <ConditionalRender
      //   condition={isFocused}
      //   ifTrue={
      <LeagueMatchesTopTabs
        teamId={Number(selectedTeam)}
        seriesId={seriesId}
        hideFilters={false}
        showOnlyTeamsFilters={true}
        ref={ref}
        onChangeTab={onChangeTab}
        selectedTab={selectedTab}
        onPressCard={onPressCard}
        resultsEmptyString={t("SERIES_RESULTS_EMPTY")}
        type="series"
      />
      //   }
      //   ifFalse={<LoaderComponent />}
      // />
    );
  }
);
