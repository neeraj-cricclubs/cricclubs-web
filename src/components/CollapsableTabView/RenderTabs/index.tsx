import {useCallback} from 'react';
import {
  useCurrentTabScrollY,
  useHeaderMeasurements,
} from 'react-native-collapsible-tab-view';
import {runOnJS, useAnimatedReaction} from 'react-native-reanimated';
import {RenderTabsProps} from './RenderTabs.interfaces';

export const RenderTabs = ({getHeight, children}: RenderTabsProps) => {
  const {top, height} = useHeaderMeasurements();

  const scrollHandler = useCallback((value: number) => {
    getHeight?.({height: value, headerHeight: height});
  }, []);

  const scrollY = useCurrentTabScrollY();

  // From react-native-reanimated
  useAnimatedReaction(
    () => scrollY.value,
    y => {
      runOnJS(scrollHandler)(y);
    },
    [scrollHandler],
  );

  return children;
};
