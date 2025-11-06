import { View, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useCallback } from "react";
import { LiveScoringSectionHeaderComponent } from "../../../components/LiveScoringSectionHeaderComponent";
import { LiveStreamCard } from "../../../components/LiveStreamCard";
import { ReAnimatedCarousel } from "../../../components/ReAnimatedCarousel";
import { LiveStreams } from "../../../interfaces/homeInterface";
import { AppStackParamList } from "../../../routes/AppStack";
import { setSelectedMatch } from "../../../store/slices/myMatchesSlice";
import { dispatch } from "../../../store/store";
import { width } from "../../../utils/common";
import { SCORE_CARD_SCREEN } from "../../../utils/strings";
import { LiveStreamsCarouselProps } from "./LiveStreamsCarousel.interface";

export const LiveStreamsCarousel = ({
  streamsData,
}: LiveStreamsCarouselProps) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const renderItem = useCallback(
    ({ item }: { item: LiveStreams }) => (
      <View px={13} flex={1}>
        <LiveStreamCard
          city={item?.city}
          state={item?.state}
          country={item?.country}
          clubName={item?.clubName}
          isComplete={item?.iscomplete}
          teamOneName={item?.teamOneName}
          teamTwoName={item?.teamTwoName}
          image={item?.live_streaming_link}
          onPress={() => {
            // dispatch(clearScorecardData({}));
            dispatch(
              setSelectedMatch({ ...item, isComplete: item?.iscomplete })
            );
            navigation.navigate(SCORE_CARD_SCREEN, {
              showVideo: true,
              enableShare: true,
            });
          }}
        />
      </View>
    ),
    []
  );

  return (
    <VStack flex={1}>
      <LiveScoringSectionHeaderComponent
        title={t("LIVE_STREAMS")}
        isMoreClicked={false}
        showrightArrow={true}
        onPress={() => {
          navigation.navigate("LiveStreamsScreen");
        }}
      />

      <ReAnimatedCarousel
        data={streamsData ?? []}
        renderItem={renderItem}
        width={width}
        height={180}
        type="default"
      />
    </VStack>
  );
};
