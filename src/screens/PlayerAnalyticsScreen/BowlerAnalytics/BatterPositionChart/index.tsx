import {View, VStack} from '@gluestack-ui/themed';
import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {getBowlerBattingPositionVSWicketsThunk} from '../../../../api/thunks/playerAnalyticsThunk';
import {ConditionalRender} from '../../../../components/ConditionalRender';
import {CustomizedBarGraph2} from '../../../../components/CustomizedBarGraph';
import LoaderComponent from '../../../../components/LoaderComponent';
import {PlayerAnalyticsHeader} from '../../../../components/PlayerAnalyticsHeader';
import {
  getBowlerBattingPositionVSWickets,
  getSelectedPlayerId,
} from '../../../../store/selector';
import {dispatch} from '../../../../store/store';
import {ChartAxisDataProps} from '../../../AnalyticsScreen/AnalyticsScreen.interfaces';
import {ChartDescriptionText} from '../../ChartDescriptionText';
import {EmptyChartDataComponent} from '../../EmptyChartDataComponent';
import {colorsObj} from '../../PlayerAnalyticsScreen.helpers';
import {CruxProps} from './BatterPositionChart.interface';

export const BatterPositionChart = () => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const bowlerBattingPositionVSWickets = useSelector(
    getBowlerBattingPositionVSWickets,
  );

  const [loading, setLoading] = useState(true);
  const [crux, setCrux] = useState<CruxProps>({
    topOrderWicketsLabel: '',
    middleOrderWicketsLabel: '',
    bottomOrderWicketsLabel: '',
  });
  const [filter, setFilter] = useState<string>();

  const getBowlerBattingPositionPercentage = (type: string) => {
    let positionPercent = 0;
    if (
      bowlerBattingPositionVSWickets &&
      Object.keys(bowlerBattingPositionVSWickets).length > 0
    ) {
      let totalPositionPercent = Object.values(
        bowlerBattingPositionVSWickets,
      ).reduce((a: any, b: any) => a + b, 0);

      if (
        type == 'top' &&
        Object.keys(bowlerBattingPositionVSWickets).length > 3
      ) {
        for (let i = 0; i < 3; i++) {
          if (bowlerBattingPositionVSWickets[i])
            positionPercent += bowlerBattingPositionVSWickets[i];
        }
        positionPercent = Math.round(
          (Number(positionPercent) / Number(totalPositionPercent)) * 100,
        );
      } else if (
        type == 'middle' &&
        Object.keys(bowlerBattingPositionVSWickets).length >= 6
      ) {
        for (let i = 3; i < 6; i++) {
          if (bowlerBattingPositionVSWickets[i])
            positionPercent += bowlerBattingPositionVSWickets[i];
        }
        positionPercent = Math.round(
          (Number(positionPercent) / Number(totalPositionPercent)) * 100,
        );
      } else if (
        type == 'bottom' &&
        Object.keys(bowlerBattingPositionVSWickets).length > 6
      ) {
        for (
          let i = 6;
          i < Object.keys(bowlerBattingPositionVSWickets).length;
          i++
        ) {
          if (bowlerBattingPositionVSWickets[i])
            positionPercent += bowlerBattingPositionVSWickets[i];
        }
        positionPercent = Math.round(
          (Number(positionPercent) / Number(totalPositionPercent)) * 100,
        );
      }
    }
    return positionPercent;
  };

  const getBatterPositionChartAnalytics = () => {
    if (
      bowlerBattingPositionVSWickets &&
      Object.keys(bowlerBattingPositionVSWickets).length > 0
    ) {
      setCrux({
        topOrderWicketsLabel:
          getBowlerBattingPositionPercentage('top') + '% Top order wickets',
        middleOrderWicketsLabel:
          getBowlerBattingPositionPercentage('middle') +
          '% Middle order wickets',
        bottomOrderWicketsLabel:
          getBowlerBattingPositionPercentage('bottom') +
          '% Lower order wickets',
      });
    }
  };

  const getBarchartData = () => {
    const data: ChartAxisDataProps[] = [];
    if (bowlerBattingPositionVSWickets) {
      Object.keys(bowlerBattingPositionVSWickets).map((item, index) =>
        data.push({
          x: item,
          y: bowlerBattingPositionVSWickets[item],
          fill: colorsObj[index],
        }),
      );
    }
    return data;
  };

  const getDataHandler = async () => {
    if (selectedPlayerId) {
      setLoading(true);
      await dispatch(
        getBowlerBattingPositionVSWicketsThunk({
          playerId: selectedPlayerId,
          filter,
        }),
      );
      setLoading(false);
    }
  };

  useEffect(() => {
    bowlerBattingPositionVSWickets && getBatterPositionChartAnalytics();
  }, [bowlerBattingPositionVSWickets]);

  useEffect(() => {
    getDataHandler();
  }, [filter]);

  return (
    <PlayerAnalyticsHeader
      title="Batting Position"
      getFiltersString={setFilter}>
      <ConditionalRender
        condition={loading}
           ifTrue={
            <View minHeight={500}>
              <LoaderComponent />
            </View>
          }
        ifFalse={
          <ConditionalRender
            condition={getBarchartData()?.length > 0}
            ifTrue={
              <VStack>
                <CustomizedBarGraph2
                  data={[getBarchartData()]}
                  xAxisLabel="Position"
                  yAxisLabel="Wickets"
                />
                {crux?.topOrderWicketsLabel && (
                  <ChartDescriptionText text={crux?.topOrderWicketsLabel} />
                )}
                {crux?.middleOrderWicketsLabel && (
                  <ChartDescriptionText text={crux?.middleOrderWicketsLabel} />
                )}
                {crux?.bottomOrderWicketsLabel && (
                  <ChartDescriptionText text={crux?.bottomOrderWicketsLabel} />
                )}
              </VStack>
            }
            ifFalse={<EmptyChartDataComponent />}
          />
        }
      />
    </PlayerAnalyticsHeader>
  );
};
