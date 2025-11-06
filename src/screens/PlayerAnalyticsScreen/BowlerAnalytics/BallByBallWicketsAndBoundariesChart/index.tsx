import {View, VStack} from '@gluestack-ui/themed';
import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {getBowlerBallByBallWicketsBoundaryThunk} from '../../../../api/thunks/playerAnalyticsThunk';
import {ConditionalRender} from '../../../../components/ConditionalRender';
import {CustomizedBarGraph2} from '../../../../components/CustomizedBarGraph';
import LoaderComponent from '../../../../components/LoaderComponent';
import {PlayerAnalyticsHeader} from '../../../../components/PlayerAnalyticsHeader';
import {
  getBowlerBallByBallWicketsBoundary,
  getSelectedPlayerId,
} from '../../../../store/selector';
import {dispatch} from '../../../../store/store';
import {ChartDescriptionText} from '../../ChartDescriptionText';
import {EmptyChartDataComponent} from '../../EmptyChartDataComponent';
import {colorsObj} from '../../PlayerAnalyticsScreen.helpers';
import {getBallLabel} from '../BallByBallExtrasChart/BallByBallExtrasChart.helpers';
import {CruxProps} from './BallByBallWicketsAndBoundariesChart.interface';

export const BallByBallWicketsAndBoundariesChart = () => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const bowlerBallByBallWicketsBoundary = useSelector(
    getBowlerBallByBallWicketsBoundary,
  );

  const [loading, setLoading] = useState(true);
  const [crux, setCrux] = useState<CruxProps>({
    maxBoundariesLabel: '',
    maxBoundariesValue: 0,
    maxWicketsLabel: '',
    maxWicketsValue: 0,
  });
  const [filter, setFilter] = useState<string>();

  const getModifiedData = () => {
    if (bowlerBallByBallWicketsBoundary) {
      const insightTemp = bowlerBallByBallWicketsBoundary;
      const newInsightObj: any = {
        noOfBoundaries: {},
        noOfWickets: {},
      };
      // create new object to replace key with actual label as key
      for (const ins of insightTemp) {
        newInsightObj['noOfBoundaries'][ins.ball] = ins.noOfBoundaries;
        newInsightObj['noOfWickets'][ins.ball] = ins.noOfWickets;
      }
      return newInsightObj;
    }
  };

  const getBowlerAnalytics = () => {
    const data = getModifiedData();
    let boundaryValue = 0;
    let maxBoundariesLabel = '';
    let wicketsValue = 0;
    let maxWicketsLabel = '';
    if (
      data &&
      data.noOfBoundaries &&
      Object.keys(data.noOfBoundaries).length > 0
    ) {
      let maxBoundariesValue = Object.entries(data.noOfBoundaries).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );
      let boundariesTotalValues = Object.values(data.noOfBoundaries).reduce(
        (a: any, b: any) => a + b,
        0,
      );
      boundaryValue = Math.round(
        (Number(maxBoundariesValue[1]) / Number(boundariesTotalValues)) * 100,
      );
      if (Number(boundariesTotalValues) > 0)
        maxBoundariesLabel =
          'Have ' +
          maxBoundariesValue +
          '% probability to give a boundary for ' +
          getBallLabel(maxBoundariesValue[0]) +
          ' ball of the over.';
    }
    if (data && data.noOfWickets && Object.keys(data.noOfWickets).length > 0) {
      let maxWicketsValue = Object.entries(data.noOfWickets).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );
      let wicketsTotalValues = Object.values(data.noOfWickets).reduce(
        (a: any, b: any) => a + b,
        0,
      );
      wicketsValue = Math.round(
        (Number(maxWicketsValue[1]) / Number(wicketsTotalValues)) * 100,
      );
      if (Number(wicketsTotalValues) > 0)
        maxWicketsLabel =
          'Have ' +
          boundaryValue +
          '% probability to give a boundary for ' +
          getBallLabel(maxWicketsValue[0]) +
          ' ball of the over.';
    }
    setCrux({
      maxBoundariesLabel,
      maxBoundariesValue: boundaryValue,
      maxWicketsLabel,
      maxWicketsValue: wicketsValue,
    });
  };

  const getBoundariesChartData = () => {
    if (bowlerBallByBallWicketsBoundary) {
      return bowlerBallByBallWicketsBoundary.map((item, index) => ({
        x: item.ball,
        y: item.noOfBoundaries,
        fill: colorsObj[index],
      }));
    }
  };

  const getWicketsChartData = () => {
    if (bowlerBallByBallWicketsBoundary) {
      return bowlerBallByBallWicketsBoundary.map((item, index) => ({
        x: item.ball,
        y: item.noOfWickets,
        fill: colorsObj[index],
      }));
    }
  };

  const getDataHandler = async () => {
    if (selectedPlayerId) {
      setLoading(true);
      await dispatch(
        getBowlerBallByBallWicketsBoundaryThunk({
          playerId: selectedPlayerId,
          filter,
        }),
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    bowlerBallByBallWicketsBoundary && getBowlerAnalytics();
  }, [bowlerBallByBallWicketsBoundary]);

  useEffect(() => {
    getDataHandler();
  }, [filter]);

  return (
    <PlayerAnalyticsHeader
      title="Ball by Ball Wickets & Boundaries"
      getFiltersString={setFilter}>
      <ConditionalRender
        condition={loading}
           ifTrue={
              <View minHeight={800}>
                <LoaderComponent />
              </View>
            }
        ifFalse={
          <ConditionalRender
            condition={
              !(
                (getBoundariesChartData()?.length ?? 0) > 0 &&
                (getWicketsChartData()?.length ?? 0) > 0
              )
            }
            ifTrue={<EmptyChartDataComponent />}
            ifFalse={
              <VStack>
                {(getBoundariesChartData()?.length ?? 0) > 0 && (
                  <CustomizedBarGraph2
                    data={[getBoundariesChartData() ?? []]}
                    xAxisLabel="Ball"
                    yAxisLabel="Boundaries"
                  />
                )}

                {crux?.maxBoundariesLabel && (
                  <ChartDescriptionText text={crux?.maxBoundariesLabel} />
                )}

                {(getWicketsChartData()?.length ?? 0) > 0 && (
                  <CustomizedBarGraph2
                    data={[getWicketsChartData() ?? []]}
                    xAxisLabel="Ball"
                    yAxisLabel="Wickets"
                  />
                )}

                {crux?.maxWicketsLabel && (
                  <ChartDescriptionText text={crux?.maxWicketsLabel} />
                )}
              </VStack>
            }
          />
        }
      />
    </PlayerAnalyticsHeader>
  );
};
