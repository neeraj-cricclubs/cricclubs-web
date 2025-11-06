import { FlatList, View, VStack } from "@gluestack-ui/themed";
import React, { useCallback, useState } from "react";
import { Dimensions, FlatListProps } from "react-native";
import { interpolate } from "react-native-reanimated";
import { TAnimationStyle } from "react-native-reanimated-carousel";
import { useSelector } from "react-redux";
import { setIsMultiSportSupportModalOpen } from "../../store/slices/multiSportSupportSlice";
import { dispatch, ReducerState } from "../../store/store";
import { width } from "../../utils/common";
import { UPCOMING_GAMES } from "../../utils/strings";
import { ConditionalRender } from "../ConditionalRender";
import { LiveScoringCardComponent } from "../LiveScoringCardComponent";
import { ReAnimatedCarousel } from "../ReAnimatedCarousel";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";

interface LiveScoringMatchListComponentProps<T>
  extends Omit<FlatListProps<T>, "data" | "renderItem"> {
  matches: T[];
  matchType?: string;
  isMoreClicked: boolean;
  selectedMatch: (matchDetails: T) => void;
}

const windowWidth = Dimensions.get("window").width;

export const LiveScoringMatchListComponent = <T extends {}>({
  matches,
  matchType = "",
  isMoreClicked,
  selectedMatch,
  ...props
}: LiveScoringMatchListComponentProps<T>) => {
  const selectedLeagueDetails = useGlSelector(
    (state: ReducerState) => state.liveScoring.selectedClub
  );

  const [carouselIndex, setCarouselIndex] = useState<number>(0);

  const animationStyle: TAnimationStyle = useCallback((value: number) => {
    const zIndex = interpolate(value, [-1, 0, 1], [10, 20, 30]);
    const scale = interpolate(value, [-1, 0, 1], [1.25, 1, 0.25]);
    const opacity = interpolate(value, [-0.75, 0, 1], [0, 1, 0]);

    return {
      transform: [{ scale }],
      zIndex,
      opacity,
    };
  }, []);

  const renderItem = useCallback(
    ({ item, index }) => (
      <View
        mb={index !== matches?.length - 1 && isMoreClicked ? 15 : 0}
        mx={13}
        w={width - 26}
      >
        <LiveScoringCardComponent
          item={item}
          type={matchType}
          onPress={(data) => {
            if (
              selectedLeagueDetails?.sport === "Cricket" ||
              selectedLeagueDetails === undefined
            ) {
              selectedMatch(data);
            } else {
              dispatch(setIsMultiSportSupportModalOpen(true));
            }
          }}
          style={
            {
              // matches?.length == 1
              //   ? windowWidth - 26
              //   : !isMoreClicked
              //   ? windowWidth - 71
              //   : windowWidth - 26,
            }
          }
          seriesTextStyle={{
            maxWidth: windowWidth - 87,
            // matches?.length == 1
            //   ? windowWidth - 87
            //   : !isMoreClicked
            //   ? windowWidth - 132
            //   : windowWidth - 87,
          }}
        />
      </View>
    ),
    [matches, matchType, isMoreClicked, selectedLeagueDetails]
  );

  return (
    <ConditionalRender
      condition={isMoreClicked}
      ifTrue={
        <FlatList
          data={matches}
          horizontal={!isMoreClicked && matches?.length !== 1}
          showsHorizontalScrollIndicator={false}
          renderItem={renderItem}
          {...props}
        />
      }
      ifFalse={
        <VStack flex={1} alignItems="center" justifyContent="center" zIndex={9}>
          <ReAnimatedCarousel
            width={width}
            height={matchType === UPCOMING_GAMES ? 150 : 170}
            data={matches ?? []}
            renderItem={renderItem}
            defaultIndex={0}
            onScrollEnd={(index) => {
              setCarouselIndex(index);
            }}
            loop={false}
            // onSnapToItem={e => setCarouselIndex(e)}
            scrollAnimationDuration={500}
            type="default"
            // customAnimation={animationStyle}
          />
          {/* <VStack alignItems={'center'} justifyContent="center">
            <DotContainer
              inactiveDotColor={newDesignColors.white}
              activeDotColor={newDesignColors.primaryColor}
              curPage={carouselIndex}
              maxPage={matches?.length}
              sizeRatio={1.3}
              style={{borderColor: newDesignColors.borderColor}}
            />
          </VStack> */}
        </VStack>
      }
    />
  );
};
