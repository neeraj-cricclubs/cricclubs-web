import React, { forwardRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { setSelectedSeriesId } from "../../../../../../../store/slices/leagueSeriesSlice";
import { dispatch } from "../../../../../../../store/store";
import { PointsTableScreen } from "../../../PointsTableScreen";
// import { getSelectedTeam } from "../../../../../../../store/selector";
import {
  getSelectedGlobalSeries,
  getSelectedTeam,
} from "../../../../../../../store/selector";
export const TeamPointsTableScreen = forwardRef(
  ({ seriesId }: { seriesId: number }, ref) => {
    const { t } = useTranslation();

    const selectedTeamId = useSelector(getSelectedTeam);
    const selectedSeriesGlobal = useSelector(getSelectedGlobalSeries);

    // useEffect(() => {
    //   dispatch(setSelectedSeriesId(seriesId));
    // }, []);

    const effectiveSeriesId = selectedSeriesGlobal?.id !== 'All Series'
      ? Number(selectedSeriesGlobal.id)
      : seriesId;

    // Ensure the series is selected when navigating to team tabs
    useEffect(() => {
      dispatch(setSelectedSeriesId(effectiveSeriesId));
    }, [effectiveSeriesId]);

    return (
      // <ConditionalRender
      //   condition={isFocused}
      //   ifTrue={
      <PointsTableScreen
        // seriesId={seriesId}
        seriesId={effectiveSeriesId.toString()}
        showFilters={false}
        ref={ref}
        emptyDataString={t("TEAM_POINTS_EMPTY")}
        selectedTeamId={selectedTeamId}
        isFromTeamPointsTableScreen={true}
      />
      //   }
      //   ifFalse={<LoaderComponent />}
      // />
    );
  }
);
