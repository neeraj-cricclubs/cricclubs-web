import React from 'react';
import {VictoryLine} from 'victory-native';
import {chartColorsObj} from '../CustomizedLineChart.helpers';

export const CustomizedVictoryLine = ({data}) => {
  return (
    <VictoryLine
      data={data}
      interpolation={'natural'}
      style={{
        data: {
          stroke: chartColorsObj[0],
        },
      }}
    />
  );
};
