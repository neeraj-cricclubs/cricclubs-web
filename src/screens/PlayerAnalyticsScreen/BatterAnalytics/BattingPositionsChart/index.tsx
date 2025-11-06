import {View, VStack} from '@gluestack-ui/themed';
import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {getBattingPositionThunk} from '../../../../api/thunks/playerAnalyticsThunk';
import {ConditionalRender} from '../../../../components/ConditionalRender';
import {CustomizedBarGraph2} from '../../../../components/CustomizedBarGraph';
import LoaderComponent from '../../../../components/LoaderComponent';
import {PlayerAnalyticsHeader} from '../../../../components/PlayerAnalyticsHeader';
import {
  getBattingPositions,
  getSelectedPlayerId,
} from '../../../../store/selector';
import {dispatch} from '../../../../store/store';
import {isAllYValuesAreZeros} from '../../../../utils/chartUtils';
import {ChartDescriptionText} from '../../ChartDescriptionText';
import {EmptyChartDataComponent} from '../../EmptyChartDataComponent';
import {CruxProps} from './BattingPositionsChart.interfaces';

export const BattingPositionsChart = () => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const battingPositions = useSelector(getBattingPositions);
  const [filter, setFilter] = useState<string>();

  const [loading, setLoading] = useState(true);
  const [crux, setCrux] = useState<CruxProps>();

  const calculateBattingAnalytics = () => {
    if (battingPositions && Object.keys(battingPositions)) {
      let battingPositionInnings = battingPositions.innings;
      let maxBatPositionInningsValue = Object.entries(
        battingPositionInnings,
      ).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );
      let batPositionInningsTotalValues = Object.values(
        battingPositionInnings,
      ).reduce((a: any, b: any) => a + b, 0);

      let battingPositionRuns = battingPositions.runs;
      let maxBatPositionRunsValue = Object.entries(battingPositionRuns).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );
      let batPositionRunsTotalValues = Object.values(
        battingPositionRuns,
      ).reduce((a: any, b: any) => a + b, 0);

      let battingPositionAverage = battingPositions.averages;
      let maxBatPositionAverageValue = Object.entries(
        battingPositionAverage,
      ).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );

      let batPositionAverageTotalValues = Object.values(
        battingPositionAverage,
      ).reduce((a: any, b: any) => a + b, 0);

      let battingPositionStrikeRate = battingPositions.strikeRates;
      let maxBatPositionStrikeRateValue = Object.entries(
        battingPositionStrikeRate,
      ).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );

      let batPositionStrikeRateTotalValues = Object.values(
        battingPositionStrikeRate,
      ).reduce((a: any, b: any) => a + b, 0);

      setCrux(prev => ({
        ...prev,
        batPositionInningsTotalValues,
        batPositionAverageTotalValues,
        batPositionStrikeRateTotalValues,
        batPositionRunsTotalValues,
        maxBatPositionInningsLabel: String(
          Number(maxBatPositionInningsValue[0]) + 1,
        ),
        maxBatPositionRunsLabel: String(Number(maxBatPositionRunsValue[0]) + 1),
        maxBatPositionAverageLabel: String(
          Number(maxBatPositionAverageValue[0]) + 1,
        ),
        maxBatPositionAverageValue: maxBatPositionAverageValue[1],
        maxBatPositionStrikeRateLabel: String(
          Number(maxBatPositionStrikeRateValue[0]) + 1,
        ),
        maxBatPositionStrikeRateValue:
          maxBatPositionStrikeRateValue[1].toFixed(2),
      }));
    }
  };

  const isValidChartData = (data: number[]) => {
    const barcharyData = barchartDataHandler(data ?? []);
    return (
      !isAllYValuesAreZeros(barcharyData) && (barcharyData?.length ?? 0) > 0
    );
  };

  const getDataHandler = async () => {
    if (selectedPlayerId) {
      setLoading(true);
      await dispatch(
        getBattingPositionThunk({playerId: selectedPlayerId, filter}),
      );
      setLoading(false);
    }
  };

  const barchartDataHandler = (data: number[]) =>
    data.map((item, index) => ({x: index + 1, y: item > 0 ? item : 0}));

  useEffect(() => {
    calculateBattingAnalytics();
  }, [battingPositions]);

  useEffect(() => {
    getDataHandler();
  }, [filter]);

  return (
    <PlayerAnalyticsHeader
      title="Batting Postion Analysis"
      getFiltersString={setFilter}>
      <ConditionalRender
        condition={loading}
        ifTrue={
                  <View minHeight={1200}>
                    <LoaderComponent />
                  </View>
                }
        ifFalse={
          <ConditionalRender
            condition={
              !(
                isValidChartData(battingPositions?.innings ?? []) ||
                isValidChartData(battingPositions?.runs ?? []) ||
                isValidChartData(battingPositions?.averages ?? []) ||
                isValidChartData(battingPositions?.strikeRates ?? [])
              )
            }
            ifTrue={<EmptyChartDataComponent />}
            ifFalse={
              <VStack>
                {isValidChartData(battingPositions?.innings ?? []) && (
                  <CustomizedBarGraph2
                    data={[
                      barchartDataHandler(battingPositions?.innings ?? []),
                    ]}
                    xAxisLabel="Position"
                    yAxisLabel="Matches"
                  />
                )}

                {(crux?.batPositionInningsTotalValues ?? 0) > 0 && (
                  <ChartDescriptionText
                    text={`Frequently bats at position ${crux?.maxBatPositionInningsLabel}`}
                  />
                )}

                {isValidChartData(battingPositions?.runs ?? []) && (
                  <CustomizedBarGraph2
                    data={[barchartDataHandler(battingPositions?.runs ?? [])]}
                    xAxisLabel="Position"
                    yAxisLabel="Runs"
                  />
                )}

                {(crux?.batPositionRunsTotalValues ?? 0) > 0 && (
                  <ChartDescriptionText
                    text={`Scored most runs batting at position ${crux?.maxBatPositionRunsLabel}`}
                  />
                )}

                {isValidChartData(battingPositions?.averages ?? []) && (
                  <CustomizedBarGraph2
                    data={[
                      barchartDataHandler(battingPositions?.averages ?? []),
                    ]}
                    xAxisLabel="Position"
                    yAxisLabel="Average"
                  />
                )}

                {(crux?.batPositionAverageTotalValues ?? 0) > 0 && (
                  <ChartDescriptionText
                    text={`Averages ${crux?.maxBatPositionAverageValue} when batting at position ${crux?.maxBatPositionAverageLabel}`}
                  />
                )}

                {isValidChartData(battingPositions?.strikeRates ?? []) && (
                  <CustomizedBarGraph2
                    data={[
                      barchartDataHandler(battingPositions?.strikeRates ?? []),
                    ]}
                    xAxisLabel="Position"
                    yAxisLabel="Strike Rate"
                  />
                )}

                {(crux?.batPositionStrikeRateTotalValues ?? 0) > 0 && (
                  <ChartDescriptionText
                    text={`Strikes at ${crux?.maxBatPositionStrikeRateValue}} when batting at position ${crux?.maxBatPositionStrikeRateLabel}`}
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
