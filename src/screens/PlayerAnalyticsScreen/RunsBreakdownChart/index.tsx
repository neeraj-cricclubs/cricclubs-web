import {HStack, Text, View, VStack} from '@gluestack-ui/themed';
import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {
  getBatsmanRunsBreakDownThunk,
  getBowlerRunsBreakDownThunk,
} from '../../../api/thunks/playerAnalyticsThunk';
import {ConditionalRender} from '../../../components/ConditionalRender';
import {CustomizedBarGraph2} from '../../../components/CustomizedBarGraph';
import {CustomizedPieChart} from '../../../components/CustomizedPieChart';
import LoaderComponent from '../../../components/LoaderComponent';
import {PlayerAnalyticsHeader} from '../../../components/PlayerAnalyticsHeader';
import {
  getBatsmanRunsBreakDown,
  getBowlerRunsBreakDown,
  getSelectedPlayerId,
  getUserDetails,
} from '../../../store/selector';
import {setMaxRunsNoOfTimesPercent} from '../../../store/slices/playerAnalyticsSlice';
import {dispatch} from '../../../store/store';
import {ChartAxisDataProps} from '../../AnalyticsScreen/AnalyticsScreen.interfaces';
import {ChartDescriptionText} from '../ChartDescriptionText';
import {EmptyChartDataComponent} from '../EmptyChartDataComponent';
import {colorsObj} from '../PlayerAnalyticsScreen.helpers';
import {convertDataToBarTypeChart} from './RunsBreakdownChart.helpers';
import {
  CruxProps,
  RunsBreakdownChartProps,
} from './RunsBreakdownChart.interface';

export const RunsBreakdownChart = ({type}: RunsBreakdownChartProps) => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const batsmanRunsBreakDown = useSelector(getBatsmanRunsBreakDown);
  const bowlerRunsBreakDown = useSelector(getBowlerRunsBreakDown);
  const playerDetails = useSelector(getUserDetails);
  const [filter, setFilter] = useState<string>();

  const [loading, setLoading] = useState(false);
  const [pieChartData, setPieChartData] = useState<ChartAxisDataProps[]>();

  const [crux, setCrux] = useState<CruxProps>({
    maxRunsNoOfTimesLabel: '',
    maxRunsNoOfTimesPercent: 0,
    maxRunsTotalLabel: '',
    maxRunsTotalPercent: 0,
  });

  const calculateAnalytics = () => {
    const data = convertDataToBarTypeChart(
      type === 'batting' ? batsmanRunsBreakDown : bowlerRunsBreakDown,
      'total',
      'noOfTimes',
      true,
    );
    if (data && data?.datasetObjInPercentage) {
      let dougnutData: ChartAxisDataProps[] = [];
      Object?.keys(data?.datasetObjInPercentage ?? {})?.map(item =>
        dougnutData?.push({
          x: item,
          y: data?.datasetObjInPercentage?.[item as any] as number,
        }),
      );
      setPieChartData(dougnutData);
    }
    if (data && Object.keys(data).length > 0) {
      let runsBreakDownNoOfTimes = data.datasetObj1;
      let maxRunsNoOfTimesValue = Object.entries(runsBreakDownNoOfTimes).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );
      let runsNoOfTimesTotalValues = Object.values(
        runsBreakDownNoOfTimes,
      ).reduce((a: any, b: any) => a + b, 0);

      let runsBreakDownTotal = data.datasetObj2;
      let maxRunsTotalValue = Object.entries(runsBreakDownTotal).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity],
      );
      let runsTotalTotalValues = Object.values(runsBreakDownTotal).reduce(
        (a: any, b: any) => a + b,
        0,
      );

      const maxRunsNoOfTimesPercent = Math.round(
        (Number(maxRunsNoOfTimesValue[1]) / Number(runsNoOfTimesTotalValues)) *
          100,
      );

      dispatch(setMaxRunsNoOfTimesPercent(maxRunsNoOfTimesPercent));

      setCrux(prev => ({
        ...prev,
        maxRunsNoOfTimesLabel: maxRunsNoOfTimesValue[0],
        maxRunsNoOfTimesPercent,
        maxRunsTotalLabel: maxRunsTotalValue[0],
        maxRunsTotalPercent: Math.round(
          (Number(maxRunsTotalValue[1]) / Number(runsTotalTotalValues)) * 100,
        ),
      }));
    }
  };

  const getDataHandler = async () => {
    if (selectedPlayerId) {
      setLoading(true);
      if (type === 'batting') {
        await dispatch(
          getBatsmanRunsBreakDownThunk({playerId: selectedPlayerId, filter}),
        );
      } else
        await dispatch(
          getBowlerRunsBreakDownThunk({playerId: selectedPlayerId, filter}),
        );
      setTimeout(() => {
        setLoading(false);
      }, 400);
    }
  };

  const getTotalBargraphData = () => {
    return batsmanRunsBreakDown
      ? batsmanRunsBreakDown?.map((item, index) => ({
          x: `${item?.runs}s`,
          y: item?.total,
          fill: colorsObj[index],
        }))
      : [];
  };

  const getNoOfTimesGraphData = () => {
    return batsmanRunsBreakDown
      ? batsmanRunsBreakDown?.map((item, index) => ({
          x: `${item?.runs}s`,
          y: item?.noOfTimes,
          fill: colorsObj[index],
        }))
      : [];
  };

  useEffect(() => {
    if (batsmanRunsBreakDown || bowlerRunsBreakDown) {
      calculateAnalytics();
    }
  }, [batsmanRunsBreakDown, bowlerRunsBreakDown]);

  useEffect(() => {
    getDataHandler();
  }, [filter]);

  return (
    <PlayerAnalyticsHeader title="Runs Breakdown" getFiltersString={setFilter}>
      <ConditionalRender
        condition={loading}
           ifTrue={
                  <View minHeight={1100}>
                    <LoaderComponent />
                  </View>
                }
        ifFalse={
          <ConditionalRender
            condition={
              !(
                getTotalBargraphData()?.length > 0 ||
                getNoOfTimesGraphData()?.length > 0 ||
                (pieChartData?.length ?? 0) > 0
              )
            }
            ifTrue={<EmptyChartDataComponent />}
            ifFalse={
              <VStack>
                {getTotalBargraphData()?.length > 0 && (
                  <CustomizedBarGraph2
                    data={[getTotalBargraphData()]}
                    xAxisLabel="Runs"
                    yAxisLabel="Total"
                  />
                )}
                {crux?.maxRunsNoOfTimesPercent > 0 && (
                  <ChartDescriptionText
                    text={
                      type === 'batting'
                        ? `Most likely to hit ${crux?.maxRunsNoOfTimesLabel}, ${crux?.maxRunsNoOfTimesPercent}% of the times`
                        : `Batsmen scores ${
                            crux.maxRunsNoOfTimesLabel
                          } when they face ${playerDetails?.firstName ?? ' '} ${
                            playerDetails?.lastName ?? ''
                          } bowling ${
                            crux?.maxRunsNoOfTimesPercent
                          }% of the time.`
                    }
                  />
                )}
                {getNoOfTimesGraphData()?.length > 0 && (
                  <CustomizedBarGraph2
                    data={[getNoOfTimesGraphData()]}
                    xAxisLabel="Runs"
                    yAxisLabel="No.of Times"
                  />
                )}

                {crux?.maxRunsTotalPercent > 0 && (
                  <ChartDescriptionText
                    text={
                      type === 'batting'
                        ? `Most likely to play ${crux?.maxRunsTotalLabel}, ${crux?.maxRunsTotalPercent}% of the times`
                        : `Gave ${crux?.maxRunsTotalPercent}% of the total runs to the batsmen via ${crux?.maxRunsTotalLabel}`
                    }
                  />
                )}
                <HStack alignItems="center" justifyContent="space-around">
                  {(pieChartData?.length ?? 0) > 0 && (
                    <CustomizedPieChart
                      data={pieChartData}
                      colorScale={colorsObj}
                    />
                  )}
                  <VStack gap={10}>
                    {pieChartData?.map((item, index) => (
                      <ConditionalRender
                        condition={!!item?.y}
                        ifTrue={
                          <HStack gap={10} alignItems="center" key={index}>
                            <View
                              h={15}
                              w={15}
                              borderRadius={20}
                              bg={colorsObj?.[index]}></View>
                            <Text variant="mediumText10DotColor">{`${
                              item?.x
                            } (${Number(item?.y ?? 0)?.toFixed(2)}%)`}</Text>
                          </HStack>
                        }
                        ifFalse={<></>}
                      />
                    ))}
                  </VStack>
                </HStack>
              </VStack>
            }
          />
        }
      />
    </PlayerAnalyticsHeader>
  );
};
