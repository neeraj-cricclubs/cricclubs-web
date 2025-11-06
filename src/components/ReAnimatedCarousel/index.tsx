import { FlatList, VStack } from "@gluestack-ui/themed";
import React, { useCallback, useRef, useState } from "react";
import { Animated, Platform } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import Carousel, { ICarouselInstance } from "react-native-reanimated-carousel";
import { FlatList as FlatListProps } from "react-native-reanimated/lib/typescript/Animated";
import { newDesignColors } from "../../styles/colors";
import { width } from "../../utils/common";
import { ConditionalRender } from "../ConditionalRender";
import { DotContainer } from "../rn-insta-pagination-dots";
import { ReAnimatedCarouselProps } from "./ReAnimatedCarousel.interface";

const ReAnimatedCarouselComponent = (props: ReAnimatedCarouselProps) => {
  const ref = React.useRef<ICarouselInstance>(null);
  const progress = useSharedValue<number>(0);
  const [currentPage, setCurrentPage] = useState(props?.defaultIndex);

  // Calculate the range of dots to display (5 dots at a time, centering the active one)

  const [activeIndex, setActiveIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatListProps>(null);

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    {
      useNativeDriver: false,
      listener: (event) => {
        if (Platform.OS === "web") {
          const x = event?.nativeEvent?.contentOffset?.x;
          const index = Math.round(x / width);
          setActiveIndex(index);
        }
      },
    }
  );

  const handleViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0 && Platform.OS !== "web") {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  const keyExtractor = useCallback((_, index) => index.toString(), []);

  return (
    <VStack flex={1} alignItems="center" justifyContent="center" zIndex={9}>
      <ConditionalRender
        condition={props?.type === "default"}
        ifTrue={
          <FlatList
            ref={flatListRef}
            keyExtractor={keyExtractor}
            w={width}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
            onViewableItemsChanged={handleViewableItemsChanged}
            {...props}
          />
        }
        ifFalse={
          <Carousel
            key={props?.data?.length}
            pagingEnabled
            defaultIndex={props?.defaultIndex}
            ref={ref}
            loop={false}
            onScrollEnd={(index) => {
              setCurrentPage(index);
            }}
            scrollAnimationDuration={500}
            {...props}
          />
        }
      />

      {props?.data?.length > 1 && (
        <DotContainer
          inactiveDotColor={newDesignColors.borderColor}
          activeDotColor={newDesignColors.primaryColor}
          curPage={props?.type === "animated" ? currentPage : activeIndex}
          maxPage={props?.data?.length}
          sizeRatio={1.3}
          style={{ borderColor: newDesignColors.borderColor }}
        />
      )}
    </VStack>
  );
};

export const ReAnimatedCarousel = React.memo(ReAnimatedCarouselComponent);
