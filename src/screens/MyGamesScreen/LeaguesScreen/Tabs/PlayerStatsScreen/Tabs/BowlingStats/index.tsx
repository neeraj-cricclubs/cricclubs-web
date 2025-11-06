import { useIsFocused } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  getBowlingStatsThunk,
  getTeamsListThunk,
} from "../../../../../../../api/thunks/leaguesThunk";
import { AdBanner } from "../../../../../../../components/AdComponent/AdBanner";
import LoaderComponent from "../../../../../../../components/LoaderComponent";
import { StringOrNumber } from "../../../../../../../interfaces/ScoringInterface";
import { BowlingStatsTopTabs } from "../../../../../../../routes/BowlingStatsTopTabs";
import {
  getBowlingStatsFilters,
  getSelectedLeague,
  getTransformedSeriesList,
} from "../../../../../../../store/selector";
import { setBowlingStatsFilters } from "../../../../../../../store/slices/leaguesSlice";
import { dispatch, ReducerState } from "../../../../../../../store/store";
import { stickyFooterAdUnitId } from "../../../../../../../utils/constants";

export const BowlingStats = ({ route }) => {
  const {
    seriesId,
    showSeriesDropdown,
    useTeamIdToMakeStatsApi = false,
    initialTab = '',
  } = route.params;

  const [isLoading, setIsLoading] = useState(false);

  const isFocused = useIsFocused();

  const selectedLeague = useSelector(getSelectedLeague);
  const bowlingStatsFilters = useSelector(getBowlingStatsFilters);
  const transformedSeriesList = useSelector(getTransformedSeriesList);
  const selectedTeam = useTeamIdToMakeStatsApi
    ? useSelector((state: ReducerState) => state.leagueTeam.selectedTeam)
    : undefined;

  const getData = async ({
    seriesId,
    teamId = "",
    powerplay = 0,
  }: {
    seriesId: number;
    powerplay?: number;
    teamId?: StringOrNumber;
  }) => {
    setIsLoading(true);

    await Promise.all([
      await dispatch(
        getBowlingStatsThunk({
          clubId: Number(selectedLeague?.clubId),
          seriesId,
          teamId: teamId,
          powerplay: powerplay,
        })
      ),

      await dispatch(
        getTeamsListThunk({
          clubId: Number(selectedLeague?.clubId),
          seriesID: seriesId,
        })
      ),
    ]);

    setIsLoading(false);
  };

  useEffect(() => {
    if (transformedSeriesList) {
      const filteredSeries = transformedSeriesList.find(
        (series) => Number(series?.id) === Number(seriesId)
      );

      dispatch(
        setBowlingStatsFilters({
          ...bowlingStatsFilters,
          selectedSeries: filteredSeries,
        })
      );
    }
  }, []);

  useEffect(() => {
    if (isFocused) {
      getData({ seriesId, teamId: selectedTeam });
    }

    return () => {
      dispatch(
        setBowlingStatsFilters({
          selectedSeries: null,
          selectedTeam: null,
          selectedPowerplay: null,
        })
      );
    };
  }, [isFocused]);

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <>
      <BowlingStatsTopTabs
        seriesId={seriesId}
        callBack={async ({ teamId, seriesId, powerplay }) => {
          await getData({ seriesId, teamId, powerplay });
        }}
        showSeries={showSeriesDropdown}
        initialTab={initialTab}
      />
      <AdBanner adUnitId={stickyFooterAdUnitId[0].id} />
    </>
  );
};
