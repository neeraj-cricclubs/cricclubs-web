import {HStack, Text, View, VStack} from '@gluestack-ui/themed';
import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {
  getBattingOutTypesThunk,
  getBowlingOutTypesThunk,
} from '../../../api/thunks/playerAnalyticsThunk';
import {ConditionalRender} from '../../../components/ConditionalRender';
import {CustomizedBarGraph2} from '../../../components/CustomizedBarGraph';
import {CustomizedPieChart} from '../../../components/CustomizedPieChart';
import LoaderComponent from '../../../components/LoaderComponent';
import {PlayerAnalyticsHeader} from '../../../components/PlayerAnalyticsHeader';
import {
  getBattingOutTypes,
  getBowlingOutTypes,
  getSelectedPlayerId,
} from '../../../store/selector';
import {dispatch} from '../../../store/store';
import {ChartAxisDataProps} from '../../AnalyticsScreen/AnalyticsScreen.interfaces';
import {ChartDescriptionText} from '../ChartDescriptionText';
import {EmptyChartDataComponent} from '../EmptyChartDataComponent';
import {colorsObj, outTypesObj} from '../PlayerAnalyticsScreen.helpers';
import {CruxProps, OutTypesChartProps} from './OutTypesChart.interfaces';

export const OutTypesChart = ({type}: OutTypesChartProps) => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const battingOutTypes = useSelector(getBattingOutTypes);
  const bowlingOutTypes = useSelector(getBowlingOutTypes);

  const [loading, setLoading] = useState(false);
  const [piechartData, setPieChartData] = useState<ChartAxisDataProps[]>();
  const [barchartData, setBarchartData] = useState<ChartAxisDataProps[]>();
  const [filter, setFilter] = useState<string>();

  const [crux, seCrux] = useState<CruxProps>({
    maxOutTypesLabel: '',
    maxOutTypesPercent: 0,
    minOutTypesLabel: '',
    minOutTypesPercent: 0,
  });

  const calculateBattingAnalytics = () => {
    if (battingOutTypes && Object.keys(battingOutTypes)) {
      let maxOutTypesValue = Object.entries(battingOutTypes).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );
      let minOutTypesValue = Object.entries(battingOutTypes).reduce(
        (min: any, entry: any) =>
          entry[1] <= min[1] && entry[1] > 0 ? entry : min,
        [0, +Infinity],
      );
      let outTypesTotalValues = Object.values(battingOutTypes).reduce(
        (a: any, b: any) => a + b,
        0,
      );

      seCrux(prev => ({
        ...prev,
        maxOutTypesLabel: maxOutTypesValue[0],
        maxOutTypesPercent: Math.round(
          (Number(maxOutTypesValue[1]) / Number(outTypesTotalValues)) * 100,
        ),
        minOutTypesLabel: minOutTypesValue[0],
        minOutTypesPercent: Math.round(
          (Number(minOutTypesValue[1]) / Number(outTypesTotalValues)) * 100,
        ),
      }));
    }
  };

  const calculateBowlingAnalytics = () => {
    if (bowlingOutTypes && Object.keys(bowlingOutTypes)) {
      let maxOutTypesValue = Object.entries(bowlingOutTypes).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );
      let minOutTypesValue = Object.entries(bowlingOutTypes).reduce(
        (min: any, entry: any) =>
          entry[1] <= min[1] && entry[1] > 0 ? entry : min,
        [0, +Infinity],
      );
      let outTypesTotalValues = Object.values(bowlingOutTypes).reduce(
        (a: any, b: any) => a + b,
        0,
      );

      seCrux(prev => ({
        ...prev,
        maxOutTypesLabel: maxOutTypesValue[0],
        maxOutTypesPercent: Math.round(
          (Number(maxOutTypesValue[1]) / Number(outTypesTotalValues)) * 100,
        ),
        minOutTypesLabel: minOutTypesValue[0],
        minOutTypesPercent: Math.round(
          (Number(minOutTypesValue[1]) / Number(outTypesTotalValues)) * 100,
        ),
      }));
    }
  };

  const getDataHandler = async () => {
    if (selectedPlayerId) {
      setLoading(true);
      if (type === 'batting')
        await dispatch(
          getBattingOutTypesThunk({playerId: selectedPlayerId, filter}),
        );
      else
        await dispatch(
          getBowlingOutTypesThunk({playerId: selectedPlayerId, filter}),
        );
      setLoading(false);
    }
  };

  useEffect(() => {
    if (battingOutTypes || bowlingOutTypes) {
      const playerType = type === 'batting' ? battingOutTypes : bowlingOutTypes;
      const data = Object?.keys(playerType ?? {})?.map((item, index) => ({
        x: outTypesObj?.[item],
        y: playerType?.[item],
      }));

      const data1 = Object?.keys(playerType ?? {})?.map((item, index) => ({
        x: outTypesObj?.[item],
        y: playerType?.[item],
        fill: colorsObj?.[index],
      }));
      setPieChartData(data);
      setBarchartData(data1);
      if (type === 'batting') {
        calculateBattingAnalytics();
      } else {
        calculateBowlingAnalytics();
      }
    }
  }, [battingOutTypes, bowlingOutTypes]);

  useEffect(() => {
    getDataHandler();
  }, [filter]);

  return (
    <PlayerAnalyticsHeader title="Out type" getFiltersString={setFilter}>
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
                (piechartData?.length ?? 0) > 0 &&
                (barchartData?.length ?? 0) > 0
              )
            }
            ifTrue={<EmptyChartDataComponent />}
            ifFalse={
              <VStack>
                {(piechartData?.length ?? 0) > 0 && (
                  <HStack alignItems="center" justifyContent="space-around">
                    <CustomizedPieChart
                      data={piechartData}
                      colorScale={colorsObj}
                    />
                    <VStack gap={10}>
                      {piechartData?.map((item, index) => (
                        <ConditionalRender
                          condition={!!item?.y}
                          ifTrue={
                            <HStack gap={10} alignItems="center" key={index}>
                              <View
                                h={15}
                                w={15}
                                borderRadius={20}
                                bg={colorsObj?.[index]}></View>
                              <Text variant="mediumText10DotColor">{`${item?.x} (${item?.y})`}</Text>
                            </HStack>
                          }
                          ifFalse={<></>}
                        />
                      ))}
                    </VStack>
                  </HStack>
                )}
                {crux?.maxOutTypesPercent > 0 && type === 'batting' && (
                  <ChartDescriptionText
                    text={`Have ${crux.maxOutTypesPercent}% probability to get dismissed by being ${crux.maxOutTypesLabel} out`}
                  />
                )}

                {(barchartData?.length ?? 0) > 0 && (
                  <CustomizedBarGraph2
                    data={[barchartData]}
                    angle={(barchartData?.length ?? 0) > 3 ? 55 : 0}
                  />
                )}

                {crux?.minOutTypesPercent > 0 && (
                  <ChartDescriptionText
                    text={
                      type === 'batting'
                        ? `Have ${crux.minOutTypesPercent}% probability to get dismissed by being ${crux.minOutTypesLabel} out`
                        : `Gets a dismissal ${crux.maxOutTypesPercent}% by ${crux.maxOutTypesLabel}`
                    }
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
