import { FlatList, View, VStack } from "@gluestack-ui/themed";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { getAllLiveStreamingMatchesThunk } from "../../api/thunks/HomeThunk";
import { ConditionalRender } from "../../components/ConditionalRender";
import { LiveStreamCard } from "../../components/LiveStreamCard";
import LoaderComponent from "../../components/LoaderComponent";
import { LiveStreams } from "../../interfaces/homeInterface";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { getLiveStreams } from "../../store/selector";
import { setLiveStreams, setPagination } from "../../store/slices/homeSlice";
import { setSelectedMatch } from "../../store/slices/myMatchesSlice";
import { clearScorecardData } from "../../store/slices/scoreCardSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { SCORE_CARD_SCREEN } from "../../utils/strings";

export const LiveStreamsScreen = ({
  navigation,
}: StackParamsList<"LiveStreamsScreen">) => {
  const liveStreams = useSelector(getLiveStreams);

  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const isFetched = useRef(false);

  const fetchInitialData = async () => {
    if (!liveStreams?.length) {
      await dispatch(getAllLiveStreamingMatchesThunk({ limit: 20 }));
    }
  };

  useEffect(() => {
    if (!isFetched.current) {
      fetchInitialData();
      isFetched.current = true;
    }
  }, []);

  const handleLoadMore = async () => {
    if (loading || refreshing) return;

    setLoading(true);
    await dispatch(getAllLiveStreamingMatchesThunk({ limit: 20, page }));
    setPage((prev) => prev + 1);
    setLoading(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);

    dispatch(setLiveStreams([]));
    dispatch(setPagination({ liveStreamsPage: 0 }));

    await dispatch(getAllLiveStreamingMatchesThunk({ limit: 20, page: 1 }));
    setPage(2); // Reset pagination
    setRefreshing(false);
  };

  const renderItem = useCallback(
    ({ item, index }: { item: LiveStreams; index: number }) => (
      <View px={13}>
        <LiveStreamCard
          city={item.city}
          state={item.state}
          country={item.country}
          clubName={item.clubName}
          isComplete={item.iscomplete}
          teamOneName={item.teamOneName}
          teamTwoName={item.teamTwoName}
          image={item.live_streaming_link}
          onPress={() => {
            dispatch(clearScorecardData({}));
            dispatch(
              setSelectedMatch({ ...item, isComplete: item.iscomplete } as any)
            );
            navigation.navigate(SCORE_CARD_SCREEN, {
              showVideo: true,
              enableShare: true,
            });
          }}
          key={index}
        />
      </View>
    ),
    [navigation]
  );

  const keyExtractor = useCallback((_, index: number) => index.toString(), []);

  return (
    <FlatList
      pt={20}
      data={liveStreams}
      renderItem={renderItem}
      bg={newDesignColors.white}
      keyExtractor={keyExtractor}
      onEndReachedThreshold={refreshing ? null : 0.5}
      onEndReached={handleLoadMore}
      refreshing={refreshing}
      onRefresh={handleRefresh}
      ListFooterComponent={
        <ConditionalRender
          condition={loading}
          ifTrue={<LoaderComponent />}
          ifFalse={<VStack mb={20} />}
        />
      }
    />
  );
};
