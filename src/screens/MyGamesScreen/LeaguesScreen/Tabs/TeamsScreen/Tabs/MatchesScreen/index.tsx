import { useIsFocused } from "@react-navigation/native";
import React, { forwardRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { LeagueMatchesTopTabs } from "../../../../../../../routes/LeagueMatchesTopTabs";
import { dispatch, ReducerState } from "../../../../../../../store/store";
import { setMatchesResultFilter } from "../../../../../../../store/slices/leaguesSlice";
import { useTranslation } from "react-i18next";

export const MatchesScreen = forwardRef(
  (
    {
      seriesId,
      onPressCard,
    }: { seriesId: number; onPressCard?: (data: any) => void },
    ref
  ) => {
    const selectedTeam = useSelector(
      (state: ReducerState) => state.leagueTeam.selectedTeam
    );
    const { t } = useTranslation();

    useEffect(() => {
      dispatch(
        setMatchesResultFilter({
          teamId: selectedTeam,
        })
      );
    }, []);

    return (
      // <ConditionalRender
      //   condition={isFocused}
      //   ifTrue={
      <LeagueMatchesTopTabs
        teamId={Number(selectedTeam)}
        seriesId={seriesId}
        hideFilters={false}
        ref={ref}
        onPressCard={onPressCard}
        resultsEmptyString={t("TEAM_RESULTS_EMPTY")}
        type="team"
      />
      //   }
      //   ifFalse={<LoaderComponent />}
      // />
    );
  }
);
