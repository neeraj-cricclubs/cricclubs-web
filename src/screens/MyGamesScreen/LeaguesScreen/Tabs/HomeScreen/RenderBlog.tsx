import { FlatList, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useCallback } from "react";
import { useSelector } from "react-redux";
import { LiveScoringSectionHeaderComponent } from "../../../../../components/LiveScoringSectionHeaderComponent";
import { NewsCard } from "../../../../../components/NewsCard";
import { Article } from "../../../../../interfaces/LeaguesInterface";
import { getBlogs } from "../../../../../store/selector";

export const RenderBlog = () => {
  const navigation = useNavigation();
  const blogsList = useSelector(getBlogs);

  const renderItem = useCallback(
    ({ item, index }: { item: Article; index: number }) => {
      return (
        <NewsCard
          key={index}
          title={item?.title}
          date={item?.date}
          image={item?.image}
          onPress={() => navigation.navigate("BlogDetailsScreen", { item })}
          type="blog"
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
        title={t("BLOGS")}
        isMoreClicked={false}
        showrightArrow={true}
        onPress={() => {
          navigation.navigate("BlogsScreen");
        }}
      />

      <FlatList
        pt={10}
        mb={10}
        mx={13}
        gap={10}
        data={[blogsList?.[0]]}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        initialNumToRender={5} // Render only 5 items initially
        windowSize={3} // Optimize scrolling performance
      />
    </VStack>
  );
};
