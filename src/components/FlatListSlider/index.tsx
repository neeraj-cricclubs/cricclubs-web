import React, {useEffect, useRef, useState} from 'react';
import {
  Dimensions,
  FlatList,
  LayoutAnimation,
  Platform,
  StyleSheet,
  UIManager,
  View,
} from 'react-native';
import ChildItem from './ChildItem';
import Indicator from './Indicator';

const {width: screenWidth} = Dimensions.get('window');

const FlatListSlider = ({
  data = [],
  imageKey = 'image',
  local = false,
  width = Math.round(screenWidth),
  height = 230,
  separatorWidth = 0,
  loop = true,
  indicator = true,
  indicatorStyle = {},
  indicatorContainerStyle = {},
  indicatorActiveColor = '#3498db',
  indicatorInActiveColor = '#bdc3c7',
  indicatorActiveWidth = 6,
  animation = true,
  autoscroll = true,
  timer = 3000,
  onPress = () => {},
  contentContainerStyle = {},
  component = <ChildItem />,
  currentIndexCallback,
}) => {
  const [index, setIndex] = useState(0);
  const [sliderData, setSliderData] = useState(data);
  const sliderRef = useRef(null);
  const sliderTimer = useRef(null);

  if (Platform.OS === 'android') {
    UIManager.setLayoutAnimationEnabledExperimental &&
      UIManager.setLayoutAnimationEnabledExperimental(true);
  }

  useEffect(() => {
    if (autoscroll) {
      startAutoPlay();
    }

    return () => {
      if (autoscroll) {
        stopAutoPlay();
      }
    };
  }, []);

  useEffect(() => {
    setSliderData(data);
  }, [data]);

  const startAutoPlay = () => {
    sliderTimer.current = setInterval(changeSliderListIndex, timer);
  };

  const stopAutoPlay = () => {
    if (sliderTimer.current) {
      clearInterval(sliderTimer.current);
      sliderTimer.current = null;
    }
  };

  const changeSliderListIndex = () => {
    if (animation) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    setIndex(prevIndex => prevIndex + 1);
    sliderRef.current.scrollToIndex({
      index: index,
      animated: true,
    });
  };

  const onViewableItemsChanged = ({viewableItems}) => {
    if (viewableItems.length > 0) {
      const currentIndex = viewableItems[0].index;

      if (currentIndex % data.length === data.length - 1 && loop) {
        setSliderData(prevData => [...prevData, ...data]);
        setIndex(currentIndex);
      } else {
        setIndex(currentIndex);
      }

      if (currentIndexCallback) {
        currentIndexCallback(currentIndex);
      }
    }
  };

  const viewabilityConfig = {
    viewAreaCoveragePercentThreshold: 50,
  };

  const itemWidth = width;
  const totalItemWidth = itemWidth + separatorWidth;

  return (
    <View>
      <FlatList
        ref={sliderRef}
        horizontal
        pagingEnabled
        snapToInterval={totalItemWidth}
        decelerationRate="fast"
        bounces={false}
        contentContainerStyle={contentContainerStyle}
        data={sliderData}
        showsHorizontalScrollIndicator={false}
        renderItem={({item, index}) =>
          React.cloneElement(component, {
            style: {width},
            item,
            imageKey,
            onPress,
            index: index % data.length,
            active: index === index,
            local,
            height,
          })
        }
        ItemSeparatorComponent={() => <View style={{width: separatorWidth}} />}
        keyExtractor={(item, idx) => item.toString() + idx}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={(data, index) => ({
          length: totalItemWidth,
          offset: totalItemWidth * index,
          index,
        })}
        windowSize={1}
        initialNumToRender={1}
        maxToRenderPerBatch={1}
        removeClippedSubviews
      />
      {indicator && (
        <Indicator
          itemCount={data.length}
          currentIndex={index % data.length}
          indicatorStyle={indicatorStyle}
          indicatorContainerStyle={[
            styles.indicatorContainerStyle,
            indicatorContainerStyle,
          ]}
          indicatorActiveColor={indicatorActiveColor}
          indicatorInActiveColor={indicatorInActiveColor}
          indicatorActiveWidth={indicatorActiveWidth}
          style={{...styles.indicator, ...indicatorStyle}}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  image: {
    height: 230,
    resizeMode: 'stretch',
  },
  indicatorContainerStyle: {
    marginTop: 18,
  },
  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: 'black',
        shadowOffset: {width: 3, height: 3},
        shadowOpacity: 0.4,
        shadowRadius: 10,
      },
      android: {
        elevation: 5,
      },
    }),
  },
});

export default FlatListSlider;
