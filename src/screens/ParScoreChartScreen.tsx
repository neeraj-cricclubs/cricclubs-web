import {Text, View} from '@gluestack-ui/themed';
import {unwrapResult} from '@reduxjs/toolkit';
import {useEffect} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {parScoreThunk} from '../api/thunks/parscoreThunk';
import {ConditionalRender} from '../components/ConditionalRender';
import LoaderComponent from '../components/LoaderComponent';
import {ColumnProps, Table} from '../components/Table';
import {StackParamsList} from '../interfaces/NavigationInterface';
import {getParScoreData} from '../store/selector';
import {BallData, setParScoreInStore} from '../store/slices/parScoreSlice';
import {AppDispatch} from '../store/store';
import {colors} from '../styles/colors';
import React from 'react';

const wicketsCount = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export const ParScoreChartScreen = ({
  route,
  navigation,
}: StackParamsList<'PARSCORE CHART'>) => {
  const dispatch = useDispatch<AppDispatch>();

  const {clubId, matchId} = route.params;

  const parScoreData = useSelector(getParScoreData);

  const getParScoreDataHandler = async () => {
    const parScoreResult = unwrapResult(
      await dispatch(
        parScoreThunk({
          clubId: Number(clubId),
          matchId: Number(matchId),
        }),
      ),
    );

    dispatch(setParScoreInStore(parScoreResult?.data));
  };

  useEffect(() => {
    getParScoreDataHandler();
  }, []);

  const columns: ColumnProps<BallData>[] = [
    {
      title: 'Overs Bowled',
      style: {flex: 0.15},
      render: data => <Text fontSize={'$xs'}>{data?.oversBowled}</Text>,
    },
    {
      title: 'Overs Left',
      render: data => <Text fontSize={'$xs'}>{data?.oversRemaining}</Text>,
      style: {flex: 0.15},
    },
    {
      title: 'Wickets',
      style: {flex: 0.7},
      renderTitle: () => (
        <View
          borderWidth={1}
          borderColor={colors.borderColor3}
          alignItems="center"
          height={'90%'}
          m={3}
          position={'relative'}>
          <Text
            textAlign="center"
            fontSize={'$xs'}
            fontWeight={'$bold'}
            pt={'$1'}>
            Wickets
          </Text>
          <View
            flexDirection="row"
            w={'100%'}
            position={'absolute'}
            borderColor={colors.borderColor3}
            bottom={0}
            borderTopWidth={1}>
            {wicketsCount?.map((item, index) => (
              <Text
                key={index}
                borderRightWidth={index !== wicketsCount?.length - 1 ? 1 : 0}
                borderColor={colors.borderColor3}
                p={2}
                flex={1}
                textAlign="center"
                fontSize={'$xs'}
                fontWeight={'$bold'}>
                {item}
              </Text>
            ))}
          </View>
        </View>
      ),
      render: data => (
        <View
          flexDirection="row"
          borderWidth={1}
          borderColor={colors.borderColor3}
          h={'100%'}>
          {data?.data?.map((ball, index) => (
            <Text
              borderRightWidth={index !== data?.data?.length - 1 ? 1 : 0}
              borderColor={colors.borderColor3}
              fontSize={'$xs'}
              flex={1}
              textAlign="center"
              verticalAlign="middle"
              key={`ball-${index + 1}`}>
              {ball}
            </Text>
          ))}
        </View>
      ),
    },
  ];

  return (
    <ConditionalRender
      condition={parScoreData.meta.isLoading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <Table<BallData>
          dataSource={parScoreData?.data?.balls}
          columns={columns}
          headerHeight={50}
          rowHeight={30}
        />
      }
    />
  );
};
