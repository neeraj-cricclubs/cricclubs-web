import {View, VStack} from '@gluestack-ui/themed';
import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {getBowlerBallByBallExtrasThunk} from '../../../../api/thunks/playerAnalyticsThunk';
import {ConditionalRender} from '../../../../components/ConditionalRender';
import {CustomizedBarGraph2} from '../../../../components/CustomizedBarGraph';
import LoaderComponent from '../../../../components/LoaderComponent';
import {PlayerAnalyticsHeader} from '../../../../components/PlayerAnalyticsHeader';
import {
  getBowlerBallByBallExtras,
  getSelectedPlayerId,
} from '../../../../store/selector';
import {dispatch} from '../../../../store/store';
import {isAllYValuesAreZeros} from '../../../../utils/chartUtils';
import {ChartDescriptionText} from '../../ChartDescriptionText';
import {EmptyChartDataComponent} from '../../EmptyChartDataComponent';
import {colorsObj} from '../../PlayerAnalyticsScreen.helpers';
import {getBallLabel} from './BallByBallExtrasChart.helpers';
import {CruxProps} from './BallByBallExtrasChart.interface';

export const BallByBallExtrasChart = () => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const bowlerBallByBallExtras = useSelector(getBowlerBallByBallExtras);

  const [loading, setLoading] = useState(false);
  const [crux, setCrux] = useState<CruxProps>({
    maxNoBallsLabel: '',
    maxWideBallsLabel: '',
  });
  const [filter, setFilter] = useState<string>();

  const getModifiedData = () => {
    const insightTemp = bowlerBallByBallExtras ?? [];
    const newInsightObj: any = {
      noOfNoBalls: {},
      noOfWides: {},
    };
    // create new object to replace key with actual label as key
    for (const ins of insightTemp) {
      newInsightObj['noOfNoBalls'][ins.ball] = ins.noOfNoBalls;
      newInsightObj['noOfWides'][ins.ball] = ins.noOfWides;
    }
    return newInsightObj;
  };

  const getNoBallsChartData = () => {
    if (bowlerBallByBallExtras && bowlerBallByBallExtras?.length > 0) {
      return bowlerBallByBallExtras?.map((item, index) => ({
        x: item?.ball,
        y: item?.noOfNoBalls,
        fill: colorsObj[index],
      }));
    }
  };

  const getWidesChartData = () => {
    if (bowlerBallByBallExtras && bowlerBallByBallExtras?.length > 0) {
      return bowlerBallByBallExtras?.map((item, index) => ({
        x: item?.ball,
        y: item?.noOfWides,
        fill: colorsObj[index],
      }));
    }
  };

  const getBowlerAnalytics = () => {
    const data = getModifiedData();
    let maxWideBallsLabel = '';
    let maxNoBallsLabel = '';

    if (data && data.noOfNoBalls && Object.keys(data.noOfNoBalls).length > 0) {
      let maxNoBallsValue = Object.entries(data.noOfNoBalls).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );
      maxNoBallsLabel =
        'Most likely to give a No ball every ' +
        getBallLabel(maxNoBallsValue[0]) +
        ' ball of the over.';
    }
    if (data && data.noOfWides && Object.keys(data.noOfWides).length > 0) {
      let maxWideBallsValue = Object.entries(data.noOfWides).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );
      maxWideBallsLabel =
        'Most likely to give a Wide every ' +
        getBallLabel(maxWideBallsValue[0]) +
        ' ball of the over.';
    }

    setCrux({
      maxNoBallsLabel,
      maxWideBallsLabel,
    });
  };

  const getDataHandler = async () => {
    if (selectedPlayerId) {
      setLoading(true);
      await dispatch(
        getBowlerBallByBallExtrasThunk({playerId: selectedPlayerId, filter}),
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    bowlerBallByBallExtras && getBowlerAnalytics();
  }, [bowlerBallByBallExtras]);

  useEffect(() => {
    getDataHandler();
  }, [filter]);

  return (
    <PlayerAnalyticsHeader
      title="Ball by Ball Analysis"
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
                (getNoBallsChartData()?.length ?? 0) > 0 &&
                (getWidesChartData()?.length ?? 0) > 0
              )
            }
            ifTrue={<EmptyChartDataComponent />}
            ifFalse={
              <VStack>
                {!isAllYValuesAreZeros(getNoBallsChartData() ?? []) &&
                  (getNoBallsChartData()?.length ?? 0) > 0 && (
                    <CustomizedBarGraph2
                      data={[getNoBallsChartData() ?? []]}
                      xAxisLabel="Balls"
                      yAxisLabel="No balls"
                    />
                  )}
                {crux?.maxNoBallsLabel && (
                  <ChartDescriptionText text={crux?.maxNoBallsLabel} />
                )}

                <CustomizedBarGraph2
                  data={[getWidesChartData() ?? []]}
                  xAxisLabel="Balls"
                  yAxisLabel="Wides"
                />
                {crux?.maxWideBallsLabel && (
                  <ChartDescriptionText text={crux?.maxWideBallsLabel} />
                )}
              </VStack>
            }
          />
        }
      />
    </PlayerAnalyticsHeader>
  );
};
