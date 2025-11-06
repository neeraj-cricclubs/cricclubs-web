import React, { useEffect } from "react";
import { AdBanner } from "../../../../../../components/AdComponent/AdBanner";
import { LeagueTeamTopTabs } from "../../../../../../routes/LeagueTeamTopTabs";
import { setMatchesResultFilter } from "../../../../../../store/slices/leaguesSlice";
import { setSelectedTeam } from "../../../../../../store/slices/leagueTeamSlice";
import { dispatch } from "../../../../../../store/store";
import { stickyFooterAdUnitId } from "../../../../../../utils/constants";

export const LeagueTeamTabs = ({ route }) => {
  const { seriesId, fromDeepLink, initialTab = 0 } = route?.params ?? {};

  useEffect(() => {
    return () => {
      dispatch(setSelectedTeam(undefined));
      dispatch(
        setMatchesResultFilter({
          teamId: undefined,
        })
      );
    };
  }, []);

  return (
    <>
      <LeagueTeamTopTabs
        seriesId={seriesId}
        fromDeepLink={fromDeepLink}
        initialTab={initialTab}
      />
      <AdBanner adUnitId={stickyFooterAdUnitId[0].id} />
    </>
  );
};
