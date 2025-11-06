import {View, VStack} from '@gluestack-ui/themed';
import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {getBowlerPerformVSDiffPhasesThunk} from '../../../../api/thunks/playerAnalyticsThunk';
import {ConditionalRender} from '../../../../components/ConditionalRender';
import {CustomizedBarGraph2} from '../../../../components/CustomizedBarGraph';
import LoaderComponent from '../../../../components/LoaderComponent';
import {PlayerAnalyticsHeader} from '../../../../components/PlayerAnalyticsHeader';
import {
  getBowlerPerformVSDiffPhases,
  getMaxRunsNoOfTimesPercent,
  getSelectedPlayerId,
} from '../../../../store/selector';
import {dispatch} from '../../../../store/store';
import {ChartDescriptionText} from '../../ChartDescriptionText';
import {EmptyChartDataComponent} from '../../EmptyChartDataComponent';
import {colorsObj} from '../../PlayerAnalyticsScreen.helpers';
import {CruxProps} from './BowlerPerformanceChart.interfaces';

export const BowlerPerformanceChart = () => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const bowlerPerformVSDiffPhases = useSelector(getBowlerPerformVSDiffPhases);
  const maxRunsNoOfTimesPercent = useSelector(getMaxRunsNoOfTimesPercent);
  const [filter, setFilter] = useState<string>();

  const [loading, setLoading] = useState(true);
  const [crux, setCrux] = useState<CruxProps>({
    maxBowlerPerformExtrasLabel: '',
    maxBowlerPerformWicketsLabel: '',
    maxEconomyLabel: '',
    maxEconomyValue: '',
    minBowlerPerformExtrasLabel: '',
    minEconomyValue: '',
    minBowlerPerformWicketsLabel: '',
    minEconomyLabel: '',
  });

  const getModifiedData = () => {
    const insightTemp = bowlerPerformVSDiffPhases ?? [];
    const newInsightObj: any = {
      extras: {},
      noOfOvers: {},
      runs: {},
      wickets: {},
      economy: {},
    };
    // create new object to replace key with actual label as key
    for (const ins of insightTemp) {
      newInsightObj['extras'][ins.overs] = ins.extras;
      newInsightObj['noOfOvers'][ins.overs] = ins.noOfOvers;
      newInsightObj['runs'][ins.overs] = ins.runs;
      newInsightObj['wickets'][ins.overs] = ins.wickets;
      newInsightObj['economy'][ins.overs] = ins.economy;
    }
    return newInsightObj;
  };

  const calculateBowlerPerformVSDiffPhasesAnalytics = () => {
    const data = getModifiedData();
    let maxEconomyValue = Object.entries(data.economy).reduce(
      (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
      [0, -Infinity],
    );
    let minEconomyValue = Object.entries(data.economy).reduce(
      (min: any, entry: any) =>
        entry[1] <= min[1] && entry[1] > 0 ? entry : min,
      [0, +Infinity],
    );

    // least wickets and highest wickets
    let minWicketsValue = Object.entries(data.wickets).reduce(
      (min: any, entry: any) =>
        entry[1] <= min[1] && entry[1] > 0 ? entry : min,
      [0, +Infinity],
    );
    let tempMinWicketValue = 0;
    tempMinWicketValue =
      Number(minWicketsValue[1]) / Number(data.noOfOvers[minWicketsValue[0]]);
    tempMinWicketValue = Number((1 / tempMinWicketValue).toFixed(2));

    let maxWicketsValue = Object.entries(data.wickets).reduce(
      (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
      [0, -Infinity],
    );
    let tempMaxWicketValue = 0;
    tempMaxWicketValue =
      Number(maxWicketsValue[1]) / Number(data.noOfOvers[maxWicketsValue[0]]);
    tempMaxWicketValue = Number((1 / tempMaxWicketValue).toFixed(2));

    // least extras and highest extras
    let minExtrasValue = Object.entries(data.extras).reduce(
      (min: any, entry: any) =>
        entry[1] <= min[1] && entry[1] > 0 ? entry : min,
      [0, +Infinity],
    );
    let tempMinExtrasValue = 0;
    tempMinExtrasValue =
      Number(minExtrasValue[1]) / Number(data.noOfOvers[minExtrasValue[0]]);
    tempMinExtrasValue = Number((1 / tempMinExtrasValue).toFixed(2));

    let maxExtrasValue = Object.entries(data.extras).reduce(
      (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
      [0, -Infinity],
    );
    let tempMaxExtrasValue = 0;
    tempMaxExtrasValue =
      Number(maxExtrasValue[1]) / Number(data.noOfOvers[maxExtrasValue[0]]);
    tempMaxExtrasValue = Number((1 / tempMaxExtrasValue).toFixed(2));

    setCrux(prev => ({
      ...prev,
      maxEconomyLabel: maxEconomyValue[0],
      maxEconomyValue: maxEconomyValue[1],
      minEconomyLabel: minEconomyValue[0],
      minEconomyValue: minEconomyValue[1],
      minBowlerPerformWicketsLabel:
        'Best bowling performance: 1 wicket in ' +
        tempMinWicketValue +
        ' overs in ' +
        minWicketsValue[0] +
        ' overs slot',
      maxBowlerPerformWicketsLabel:
        'Poor bowling performance: 1 wicket in ' +
        tempMaxWicketValue +
        ' overs in ' +
        maxWicketsValue[0] +
        ' overs slot',
      minBowlerPerformExtrasLabel:
        'Gave least number of extras between ' +
        minExtrasValue[0] +
        ' overs at the rate of 1 extra per ' +
        tempMinExtrasValue +
        ' overs',
      maxBowlerPerformExtrasLabel:
        'Gave most number of extras between ' +
        maxExtrasValue[0] +
        ' overs at the rate of 1 extra per ' +
        tempMaxExtrasValue +
        ' overs',
    }));
  };

  const getDataHandler = async () => {
    if (selectedPlayerId) {
      setLoading(true);
      await dispatch(
        getBowlerPerformVSDiffPhasesThunk({playerId: selectedPlayerId, filter}),
      );
      setLoading(false);
    }
  };

  const getNoOfOversChartData = () => {
    return bowlerPerformVSDiffPhases?.map((item, index) => ({
      x: item?.overs,
      y: item?.noOfOvers,
      fill: colorsObj[index],
    }));
  };

  const getRunsChartData = () => {
    return bowlerPerformVSDiffPhases?.map((item, index) => ({
      x: item?.overs,
      y: item?.runs,
      fill: colorsObj[index],
    }));
  };

  const getWicketsChartData = () => {
    return bowlerPerformVSDiffPhases?.map((item, index) => ({
      x: item?.overs,
      y: item?.wickets,
      fill: colorsObj[index],
    }));
  };

  const getExtrasChartData = () => {
    return bowlerPerformVSDiffPhases?.map((item, index) => ({
      x: item?.overs,
      y: item?.extras,
      fill: colorsObj[index],
    }));
  };

  useEffect(() => {
    bowlerPerformVSDiffPhases && calculateBowlerPerformVSDiffPhasesAnalytics();
  }, [bowlerPerformVSDiffPhases]);

  useEffect(() => {
    getDataHandler();
  }, [filter]);

  return (
    <PlayerAnalyticsHeader
      title="Bowler Performance"
      getFiltersString={setFilter}>
      <ConditionalRender
        condition={loading}
           ifTrue={
              <View minHeight={1900}>
                <LoaderComponent />
              </View>
            }
        ifFalse={
          <ConditionalRender
            condition={
              !(
                (getNoOfOversChartData()?.length ?? 0) > 0 ||
                (getRunsChartData()?.length ?? 0) > 0 ||
                (getWicketsChartData()?.length ?? 0) > 0 ||
                (getExtrasChartData()?.length ?? 0) > 0
              )
            }
            ifTrue={<EmptyChartDataComponent />}
            ifFalse={
              <VStack>
                {(getNoOfOversChartData()?.length ?? 0) > 0 && (
                  <CustomizedBarGraph2
                    data={[getNoOfOversChartData() ?? []]}
                    xAxisLabel="Overs"
                    yAxisLabel="No.of.overs"
                  />
                )}
                {(getRunsChartData()?.length ?? 0) > 0 && (
                  <CustomizedBarGraph2
                    data={[getRunsChartData() ?? []]}
                    xAxisLabel="Overs"
                    yAxisLabel="Runs"
                  />
                )}
                {(maxRunsNoOfTimesPercent ?? 0) > 0 && (
                  <ChartDescriptionText
                    text={`Best economy rate:  ${crux.minEconomyValue}/over between ${crux.minEconomyLabel} overs.`}
                  />
                )}
                {(maxRunsNoOfTimesPercent ?? 0) > 0 && (
                  <ChartDescriptionText
                    text={`Poor economy rate - ${crux.maxEconomyValue}/over between ${crux.maxEconomyLabel} overs.`}
                  />
                )}
                {(getWicketsChartData()?.length ?? 0) > 0 && (
                  <CustomizedBarGraph2
                    data={[getWicketsChartData() ?? []]}
                    xAxisLabel="Overs"
                    yAxisLabel="Wickets"
                  />
                )}
                {crux?.minBowlerPerformWicketsLabel && (
                  <ChartDescriptionText
                    text={crux?.minBowlerPerformWicketsLabel}
                  />
                )}
                {crux?.maxBowlerPerformWicketsLabel && (
                  <ChartDescriptionText
                    text={crux?.maxBowlerPerformWicketsLabel}
                  />
                )}
                {(getExtrasChartData()?.length ?? 0) > 0 && (
                  <CustomizedBarGraph2
                    data={[getExtrasChartData() ?? []]}
                    xAxisLabel="Overs"
                    yAxisLabel="Extras"
                  />
                )}

                {crux?.maxBowlerPerformExtrasLabel && (
                  <ChartDescriptionText
                    text={crux?.maxBowlerPerformExtrasLabel}
                  />
                )}
                {crux?.minBowlerPerformExtrasLabel && (
                  <ChartDescriptionText
                    text={crux?.minBowlerPerformExtrasLabel}
                  />
                )}
              </VStack>
            }
          />
        }
      />
    </PlayerAnalyticsHeader>
  );
};
