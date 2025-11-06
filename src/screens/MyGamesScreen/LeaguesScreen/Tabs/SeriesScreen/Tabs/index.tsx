import React, { useEffect } from "react";
import { AdBanner } from "../../../../../../components/AdComponent/AdBanner";
import { LeagueSeriesTopTabs } from "../../../../../../routes/LeagueSeriesTopTabs";
import { setSelectedTeam } from "../../../../../../store/slices/leagueTeamSlice";
import { setMatchesResultFilter } from "../../../../../../store/slices/leaguesSlice";
import { dispatch } from "../../../../../../store/store";
import { stickyFooterAdUnitId } from "../../../../../../utils/constants";

export const LeagueSeriesTabs = ({ route }) => {
  const {
    seriesId,
    fromDeepLink,
    initialTab = "Matches",
    matchesTab = "Results",
  } = route?.params ?? {};

  useEffect(() => {
    return () => {
      dispatch(setSelectedTeam(null));
      dispatch(setMatchesResultFilter({ seriesId: "All Series" }));
    };
  }, []);

  return (
    <>
      <LeagueSeriesTopTabs
        seriesId={seriesId}
        fromDeepLink={fromDeepLink}
        initialTab={initialTab}
        matchesTab={matchesTab}
      />
      <AdBanner adUnitId={stickyFooterAdUnitId[0].id} />
    </>
  );
};
