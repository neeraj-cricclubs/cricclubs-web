import { HStack, Pressable, Text, VStack, View } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { ImageBackground } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { newDesignColors } from "../../styles/colors";
import { width } from "../../utils/common";
import { CRICCLUBS_LOGO_URL } from "../../utils/constants";

interface LiveStreamCardProps {
  city: string;
  state: string;
  image: string;
  country: string;
  clubName: string;
  onPress: () => void;
  teamOneName: string;
  teamTwoName: string;
  isComplete: number;
}

export const LiveStreamCard = ({
  city,
  state,
  image,
  country,
  clubName,
  isComplete,
  teamOneName,
  teamTwoName,
  onPress,
}: LiveStreamCardProps) => {
  return (
    <Pressable
      mb={10}
      w={width - 26}
      flex={1}
      borderRadius={15}
      position="relative"
      bg={newDesignColors.white}
      onPress={onPress}
    >
      <ImageBackground
        source={{
          uri: splitAndGetYoutubeVideoId(image)
            ? `https://img.youtube.com/vi/${splitAndGetYoutubeVideoId(
                image
              )}/maxresdefault.jpg`
            : CRICCLUBS_LOGO_URL,
        }}
        style={{
          width: "100%",
          height: 170,
        }}
        imageStyle={{
          borderRadius: 15,
        }}
      >
        <LinearGradient
          colors={["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 1)"]}
          style={{
            height: "100%",
            width: "100%",
            borderRadius: 15,
          }}
        />
      </ImageBackground>

      <VStack gap={6} left={10} bottom={10} position="absolute">
        <Text variant="boldText10White">{clubName}</Text>
        <Text variant="mediumText11White">
          {teamOneName} vs {teamTwoName}
        </Text>
        <Text variant="mediumText9White">
          {[city, state, country].filter(Boolean).join(", ")}
        </Text>
      </VStack>

      <VStack top={0} right={0} position="absolute">
        {isComplete === 1 ? (
          <View
            // p={8}
            rounded={"md"}
            backgroundColor={newDesignColors.liveGreen}
            py="$1"
            // px="$1"
            pl="$1"
            pr="$2"
            borderTopRightRadius={6}
            borderBottomLeftRadius={6}
          >
            <Text
              mt={1}
              mr={1}
              variant="mediumText12Green"
              fontWeight="$semibold"
              textAlign="center"
              color={newDesignColors.white}
            >
              • {t("COMPLETED")}
            </Text>
          </View>
        ) : (
          <View
            // p={8}
            rounded={"md"}
            backgroundColor={newDesignColors.liveRed}
            py="$1"
            pl="$1"
            pr="$2"
            borderTopRightRadius={6}
            borderBottomLeftRadius={6}
          >
            <Text color={newDesignColors.white}> • {t("LIVE")}</Text>
          </View>
        )}
      </VStack>
    </Pressable>
  );
};

const splitAndGetYoutubeVideoId = (link: string) => {
  const VID = link?.split("?v=")[1];
  if (VID == "null") {
    return false;
  } else {
    return VID;
  }
};
