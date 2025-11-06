import { RefreshControl } from "@gluestack-ui/themed";
import React, { useRef, useState } from "react";
import { NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import { ScrollView } from "react-native-virtualized-view";
import { newDesignColors } from "../../styles/colors";
import { ConditionalRender } from "../ConditionalRender";
import { FixtureCardAnimatedScrollViewProps } from "./FixtureCardAnimatedScrollView.interfaces";
import { ListWrapper } from "../../utils/common";

export const FixtureCardAnimatedScrollView = ({
  children,
  scrollViewStyle,
  onRefreshHandler,
  renderType = "scrollView",
  flashListProps,
}: FixtureCardAnimatedScrollViewProps) => {
  const threshold = 30;
  const [loading, setLoading] = useState(false);
  const initialRender = useRef(true);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetY = event.nativeEvent.contentOffset.y;
    if (contentOffsetY >= threshold) {
      // dispatch(setBeginAnimation(true));
    } else if (contentOffsetY < threshold) {
      // dispatch(setBeginAnimation(false));
    }
  };

  const refreshHandler = () => {
    initialRender.current && setLoading(true);
    onRefreshHandler?.();
    setTimeout(() => {
      setLoading(false);
      initialRender.current = false;
    }, 300);
  };

  return (
    <ConditionalRender
      condition={renderType === "scrollView"}
      ifTrue={
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 13,
            paddingVertical: 15,
            flexGrow: 1,
            ...scrollViewStyle,
          }}
          onScroll={handleScroll}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refreshHandler}
              colors={[newDesignColors.primaryColor]}
            />
          }
        >
          {/* <ConditionalRender
        condition={loading}
        ifTrue={<LoaderComponent />}
        ifFalse={children}
      /> */}
          {children}
        </ScrollView>
      }
      ifFalse={
        <ListWrapper
          {...flashListProps}
          contentContainerStyle={{
            paddingHorizontal: 13,
            paddingVertical: 15,
          }}
          onScroll={handleScroll}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refreshHandler}
              colors={[newDesignColors.primaryColor]}
            />
          }
        />
      }
    />
  );
};
