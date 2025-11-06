import { View } from "@gluestack-ui/themed";
import { useIsFocused } from "@react-navigation/native";
import React, { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { getChartDataSetsThunk } from "../../api/thunks/analyticsThunk";
import {
  getBallByBallThunk,
  getMatchHeadersInfoThunk,
  getMatchInfoThunk,
} from "../../api/thunks/scoreCardsThunk";
import { FixtureCardAnimatedScrollView } from "../../components/FixtureCardAnimatedScrollView";
import { ScoreCardPitchMapAnalytics } from "../../components/ScoreCardPitchMapAnalytics";
import { ScoreCardShotsMapAnalytics } from "../../components/ScoreCardShotsMapAnalytics";
import { ScoreCardWagonWheelAnalytics } from "../../components/ScoreCardWagonWheelAnalytics";
import { getSelectedMatch } from "../../store/selector";
import { dispatch } from "../../store/store";
import { BoundaryBallPercentage } from "./BoundaryBallPercentage";
import { ExtrasChart } from "./ExtrasChart";
import { OutTypesBreakdownChart } from "./OutTypesBreakdownChart";
import { OverByOverChart } from "./OverByOverChart";
import { Patnership } from "./Patnership";
import { RunRateChart } from "./RunRateChart";
import { TypesOfRunsChart } from "./TypesOfRunsChart";
import { WormChart } from "./WormChart";

// const ScoreCardPitchMapAnalytics = lazy(() =>
//   import("../../components/ScoreCardPitchMapAnalytics").then((module) => ({
//     default: module.ScoreCardPitchMapAnalytics, // Adjust this to the named export
//   }))
// );

// const ScoreCardShotsMapAnalytics = lazy(() =>
//   import("../../components/ScoreCardShotsMapAnalytics").then((module) => ({
//     default: module.ScoreCardShotsMapAnalytics, // Adjust this to the named export
//   }))
// );

// const ScoreCardWagonWheelAnalytics = lazy(() =>
//   import("../../components/ScoreCardWagonWheelAnalytics").then((module) => ({
//     default: module.ScoreCardWagonWheelAnalytics, // Adjust this to the named export
//   }))
// );

export const AnalyticsScreen = React.memo(() => {
  const selectedMatch = useSelector(getSelectedMatch);

  const isFirstFetch = useRef(true);

  const isFocused = useIsFocused();

  const getDataHandler = async () => {
    if (selectedMatch) {
      await Promise.all([
        dispatch(
          getMatchHeadersInfoThunk({
            clubId: Number(selectedMatch?.clubId),
            matchId: Number(selectedMatch?.matchId),
          })
        ),

        dispatch(
          getBallByBallThunk({
            clubId: selectedMatch?.clubId ?? 0,
            matchId: selectedMatch?.matchId ?? 0,
          })
        ),
        dispatch(
          getMatchInfoThunk({
            clubId: selectedMatch?.clubId ?? 0,
            matchId: selectedMatch?.matchId ?? 0,
          })
        ),
        dispatch(
          getChartDataSetsThunk({
            clubId: selectedMatch.clubId,
            matchId: selectedMatch.matchId,
          })
        ),
      ]);
    }
  };

  useEffect(() => {
    let intervalId: NodeJS.Timeout | undefined;

    const fetchData = async () => {
      await getDataHandler();
      if (isFirstFetch.current) {
        isFirstFetch.current = false;
      }
    };

    if (isFocused) {
      fetchData();
      intervalId = setInterval(fetchData, 30000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isFocused, selectedMatch, dispatch]);

  return (
    <FixtureCardAnimatedScrollView onRefreshHandler={getDataHandler}>
      <View px={13} py={10}>
        <ScoreCardPitchMapAnalytics />
        <ScoreCardShotsMapAnalytics />
        <ScoreCardWagonWheelAnalytics />
        <OverByOverChart />
        <WormChart />
        <RunRateChart />
        <TypesOfRunsChart />
        <ExtrasChart />
        <Patnership />
        <BoundaryBallPercentage />
        <OutTypesBreakdownChart />
      </View>
    </FixtureCardAnimatedScrollView>
  );
});
