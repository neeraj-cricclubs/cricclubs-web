import {useHeaderMeasurements} from 'react-native-collapsible-tab-view';
import {
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';

export function useCenterAlignedTabContent() {
  const {top, height: headerHeight} = useHeaderMeasurements();
  const translateY = useDerivedValue(() => {
    return interpolate(
      headerHeight,
      [0, headerHeight || 0],
      [(headerHeight || 0) / 2, 0],
    );
  }, [headerHeight]);

  const animatedStyles = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: translateY.value,
        },
      ],
      flex: 1,
    };
  });

  return animatedStyles;
}
