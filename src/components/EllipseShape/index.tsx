import {View} from '@gluestack-ui/themed';
import React from 'react';
import {Dimensions} from 'react-native';
import Svg, {Ellipse} from 'react-native-svg';

// Get the device width
const {width} = Dimensions.get('window');

// Set the desired height to 142
const ellipseHeight = 142;

export const EllipseShape = () => {
  return (
    <View style={{transform: [{rotate: '180deg'}]}}>
      <Svg
        width={width} // Full screen width
        height={ellipseHeight} // Fixed height of 142
        viewBox={`0 0 ${width} ${ellipseHeight}`} // Adjust the viewBox to match the new height and width
        fill="none"
        style={{position: 'absolute'}}>
        <Ellipse
          cx={width / 2} // Position the center horizontally in the middle of the screen
          cy={ellipseHeight / 2} // Position the center vertically in the middle of the height
          rx={width / 2} // Horizontal radius will be half of the screen width
          ry={ellipseHeight / 2} // Vertical radius will be half of the fixed height
          fill="#FFFFFF"
        />
      </Svg>
    </View>
  );
};
