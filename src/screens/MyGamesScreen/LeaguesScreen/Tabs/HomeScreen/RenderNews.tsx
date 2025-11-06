import { FlatList, Pressable, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useCallback } from "react";
import { Platform } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";
import { useSelector } from "react-redux";
import YouTube from "react-youtube";
import { LiveScoringSectionHeaderComponent } from "../../../../../components/LiveScoringSectionHeaderComponent";
import { NewsCard } from "../../../../../components/NewsCard";
import { News } from "../../../../../interfaces/LeaguesInterface";
import { getInternationalNews, getNews } from "../../../../../store/selector";

interface RenderNewsParams {
  isInternational?: boolean;
  clubId: number;
}

const opts = {
  height: "219",
  width: `100%`,
  // playerVars: {
  //   // https://developers.google.com/youtube/player_parameters
  //   autoplay: 1,
  // },
};

export const RenderNews = ({
  isInternational = false,
  clubId,
}: RenderNewsParams) => {
  const navigation = useNavigation();
  const newsList = useSelector(getNews);
  const internationalNews = useSelector(getInternationalNews);

  const renderItem = useCallback(
    ({ item, index }: { item: News; index: number }) => {
      const videoId = item?.videoUrl?.split("/").pop();
      return item?.videoUrl ? (
        <Pressable
          borderRadius={15}
          overflow="hidden"
          onPress={() => {
            navigation.navigate("NewsDetailsScreen", { item });
          }}
        >
          {Platform.OS === "web" ? (
            <YouTube videoId={videoId} opts={opts} />
          ) : (
            <YoutubePlayer
              height={219}
              play={false}
              videoId={videoId}
              onChangeState={(event) => {}}
            />
          )}
        </Pressable>
      ) : (
        <NewsCard
          key={index}
          title={item?.title}
          date={item?.date}
          image={item?.image}
          onPress={() => navigation.navigate("NewsDetailsScreen", { item })}
          type="news"
        />
      );
    },
    []
  );

  const keyExtractor = useCallback(
    (_: any, index: number) => index.toString(),
    []
  );

  return (
    <VStack>
      <LiveScoringSectionHeaderComponent
        title={t("NEWS")}
        isMoreClicked={false}
        showrightArrow={true}
        onPress={() => {
          navigation.navigate("NewsScreen", { clubId, isInternational });
        }}
      />

      <FlatList
        pt={10}
        mb={10}
        mx={13}
        gap={10}
        data={isInternational ? internationalNews : [newsList?.[0]]}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        initialNumToRender={5} // Render only 5 items initially
        windowSize={3} // Optimize scrolling performance
      />
    </VStack>
  );
};
