import { useIsFocused } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  getBattingStatsThunk,
  getTeamsListThunk,
} from "../../../../../../../api/thunks/leaguesThunk";
import { AdBanner } from "../../../../../../../components/AdComponent/AdBanner";
import LoaderComponent from "../../../../../../../components/LoaderComponent";
import { StringOrNumber } from "../../../../../../../interfaces/ScoringInterface";
import { BattingStatsTopTabs } from "../../../../../../../routes/BattingStatsTopTabs";
import {
  getBattingStatsFilters,
  getSelectedLeague,
  getTransformedSeriesList,
} from "../../../../../../../store/selector";
import { setBattingStatsFilters } from "../../../../../../../store/slices/leaguesSlice";
import { dispatch, ReducerState } from "../../../../../../../store/store";
import { stickyFooterAdUnitId } from "../../../../../../../utils/constants";

export const BattingStats = ({ route }) => {
  const {
    seriesId,
    showSeriesDropdown,
    useTeamIdToMakeStatsApi = false,
    initialTab = '',
  } = route?.params ?? {};

  const [isLoading, setIsLoading] = useState(true);

  const isFocused = useIsFocused();

  const selectedLeague = useSelector(getSelectedLeague);
  const battingStatsFilters = useSelector(getBattingStatsFilters);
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
    teamId?: StringOrNumber;
    powerplay?: number;
  }) => {
    setIsLoading(true);

    await Promise.all([
      dispatch(
        getBattingStatsThunk({
          clubId: Number(selectedLeague?.clubId),
          seriesId,
          teamId: teamId,
          powerplay: powerplay,
        })
      ),

      dispatch(
        getTeamsListThunk({
          clubId: Number(selectedLeague?.clubId),
          seriesID: seriesId,
        })
      ),
    ]);

    setIsLoading(false);
  };

  useEffect(() => {
    if (isFocused) {
      getData({ seriesId, teamId: selectedTeam });
    }
    return () => {
      dispatch(
        setBattingStatsFilters({
          selectedSeries: null,
          selectedTeam: null,
          selectedPowerplay: null,
        })
      );
    };
  }, [isFocused]);

  useEffect(() => {
    if (transformedSeriesList) {
      const filteredSeries = transformedSeriesList.find(
        (series) => Number(series?.id) === Number(seriesId)
      );
      dispatch(
        setBattingStatsFilters({
          ...battingStatsFilters,
          selectedSeries: filteredSeries,
        })
      );
    }
  }, []);

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <>
      <BattingStatsTopTabs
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
