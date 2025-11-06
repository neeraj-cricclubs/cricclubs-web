import { FlatList, Image, Pressable, Text } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import { ConditionalRender } from "../../../../../components/ConditionalRender";
import { Sponsors } from "../../../../../interfaces/LeaguesInterface";
import { getSponsors } from "../../../../../store/selector";
import { newDesignColors } from "../../../../../styles/colors";
import { getProfileImageUrl } from "../../../../../utils/common";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const SponsorsScreen = () => {
  const navigation = useNavigation();

  const sponsorsList = useSelector(getSponsors);

  const renderItem = ({ item, index }: { item: Sponsors; index: number }) => {
    return (
      <Pressable
        p={8}
        flex={1}
        key={index}
        maxWidth={"48%"}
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
        <ConditionalRender
          condition={Platform.OS === "web"}
          ifTrue={
            <Image
              source={{ uri: getProfileImageUrl(item?.imagePath ?? "") }}
              style={{ height: 90, width: 153 }}
            />
          }
          ifFalse={
            <FastImage
              source={{ uri: getProfileImageUrl(item?.imagePath ?? "") }}
              style={{ height: 90, width: 153 }}
            />
          }
        />

        <Text mt={10} variant="mediumText11">
          {item?.title}
        </Text>
      </Pressable>
    );
  };

  return (
    <FlatList
      pt={10}
      mb={10}
      px={13}
      numColumns={2}
      columnWrapperStyle={{ gap: 10, marginBottom: 10 }}
      data={sponsorsList}
      renderItem={renderItem}
      keyExtractor={(item, index) => `${index}`}
    />
  );
};
