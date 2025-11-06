import { FlatList, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useCallback } from "react";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import { LiveScoringSectionHeaderComponent } from "../../../../../components/LiveScoringSectionHeaderComponent";
import { Sponsors } from "../../../../../interfaces/LeaguesInterface";
import { getSponsors } from "../../../../../store/selector";
import { newDesignColors } from "../../../../../styles/colors";
import { getProfileImageUrl } from "../../../../../utils/common";
import { SPONSORS } from "../../../../../utils/strings";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const RenderSponsors = () => {
  const navigation = useNavigation();
  const sponsorsList = useSelector(getSponsors);

  const renderItem = useCallback(
    ({ item, index }: { item: Sponsors; index: number }) => {
      return (
        <Pressable
          p={8}
          flex={1}
          key={index}
          rounded={10}
          borderWidth={1}
          bg={newDesignColors.white}
          borderColor={newDesignColors.borderColor}
          onPress={() => {
            if (item?.link) {
              if (Platform.OS !== "web") {
                navigation.navigate("WebViewScreen", {
                  link: item?.link,
                  title: item?.title,
                });
              } else if (typeof window !== "undefined") {
                window?.open(item?.link, "_blank");
              }
            }
          }}
        >
          {Platform.OS === "web" ? (
            <Image
              source={{ uri: getProfileImageUrl(item?.imagePath ?? "") }}
              style={{ height: 90, width: 153 }}
              resizeMode={"contain"}
            />
          ) : (
            <FastImage
              source={{ uri: getProfileImageUrl(item?.imagePath ?? "") }}
              style={{ height: 90, width: 153 }}
              resizeMode={FastImage.resizeMode.contain}
            />
          )}

          <Text mt={10} variant="mediumText11">
            {item?.title}
          </Text>
        </Pressable>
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
        title={t("SPONSORS")}
        isMoreClicked={false}
        showrightArrow={true}
        onPress={() => {
          navigation.navigate(SPONSORS);
        }}
      />

      <FlatList
        mx={13}
        numColumns={2}
        initialNumToRender={5} // Render only 5 items initially
        windowSize={3} // Optimize scrolling performance
        columnWrapperStyle={{ gap: 10, marginBottom: 10 }}
        data={[sponsorsList?.[0], sponsorsList?.[1]]}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
      />
    </VStack>
  );
};
