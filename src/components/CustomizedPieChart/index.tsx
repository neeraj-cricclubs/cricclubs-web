import {View} from '@gluestack-ui/themed';
import React from 'react';
import {VictoryPie, VictoryTheme} from 'victory-native';
import {width as windowWidth} from '../../utils/common';
import {CustomizedPieChartProps} from './CustomizedPieChart.interfaces';

export const CustomizedPieChart = ({
  data,
  width = windowWidth,
  colorScale,
  innerRadius = 50,
}: CustomizedPieChartProps) => {
  return (
    <View justifyContent="center" alignItems="center" py={10}>
      <VictoryPie
        data={data as any}
        width={(width ?? 0) / 1.8}
        height={250}
        theme={VictoryTheme.material}
        radius={100}
        innerRadius={innerRadius}
        labelComponent={<></>}
        animate={true}
        colorScale={colorScale}
      />
    </View>
  );
};
