import {Text} from '@gluestack-ui/themed';
import React from 'react';
import {AxisLabelsProps} from './AxisLabels.interfaces';

export const AxisLabels = ({
  xAxisLabel,
  yAxisLabel,
  xAxisLabelStyle,
  yAxisLabelStyle,
}: AxisLabelsProps) => {
  return (
    <>
      {/* X-Axis Label */}
      <Text
        variant="mediumText10Black"
        mb={5}
        position="absolute"
        bottom={8}
        style={xAxisLabelStyle}>
        {xAxisLabel}
      </Text>

      {/* Y-Axis Label */}
      <Text
        variant="mediumText10Black"
        mb={5}
        position="absolute"
        alignSelf="flex-start"
        textAlign="center"
        top="50%"
        left={-65} // Adjust for better alignment
        w={150} // Increase width if necessary
        style={{
          transform: [{rotate: '-90deg'}], // Negative for correct rotation
          ...yAxisLabelStyle,
        }}>
        {yAxisLabel}
      </Text>
    </>
  );
};
