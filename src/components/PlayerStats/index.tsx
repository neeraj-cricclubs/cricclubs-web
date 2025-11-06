import { HStack, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import React from "react";
import { Platform } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { newDesignColors } from "../../styles/colors";
import { getProfileImageUrl } from "../../utils/common";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { PointsBadge } from "../PointsBadge";
import { Stats } from "../Stats";
import { PlayerStatsProps } from "./PlayerStats.interfaces";
import { Avatar } from "../Avatar";

export const PlayerStats = ({
  onPress,
  isSelected,
  name,
  profileUrl,
  totalPoints,
  gradientText,
  teamName,
  stats,
  isBatter,
  isBowler,
}: PlayerStatsProps) => {
  return (
    <Pressable
      onPress={onPress}
      borderWidth={1}
      borderRadius={15}
      borderColor={newDesignColors.borderColor}
      p={12}
      mb={15}
      bg={
        isSelected
          ? newDesignColors.highlightedTextColor
          : newDesignColors.white
      }
    >
      {!!totalPoints && (
        <PointsBadge
          style={{ position: "absolute", right: 15 }}
          points={totalPoints}
        />
      )}
      <HStack gap={12} alignItems="center" pb={10}>
        {/* <Image
          source={{
            uri: getProfileImageUrl(profileUrl ?? ""),
          }}
          h={42}
          w={42}
          alt=""
          style={{ borderRadius: 100 }}
        /> */}

        <Avatar
          logoFilePath={profileUrl ?? ""}
          size={42}
          title={name}
          fontSize={13}
        />

        <HStack alignItems="center" justifyContent="space-between" flex={1}>
          <VStack flex={1}>
            <HStack alignItems="center" gap={10} flex={1}>
              <HtmlEntitiesText
                text={name}
                variant="cardText"
                style={{
                  maxWidth: gradientText ? "50%" : "90%",
                }}
                numberOfLines={1}
              />
              {gradientText && Platform.OS !== "web" && (
                <LinearGradient
                  start={{ x: 1, y: 0 }}
                  end={{ x: 0, y: 0 }}
                  colors={[
                    "#8DBEEB00", // Start of gradient at 0%
                    "#286DAD66", // Approximate 40% color stop
                    newDesignColors.gradientColor1, // End color
                  ]}
                  locations={[0, 0.7, 1]} // Approximate position: 0%, 40%, and 100%
                  style={{
                    borderRadius: 150,
                    paddingHorizontal: 7,
                    paddingVertical: 3,
                    maxWidth: "50%",
                  }}
                >
                  <Text variant="mediumText9Primary" numberOfLines={1}>
                    {gradientText}
                  </Text>
                </LinearGradient>
              )}
            </HStack>
            <HtmlEntitiesText
              text={teamName ?? ""}
              variant="mediumText11DotColor"
            />
          </VStack>
          {isBatter && (
            <Image
              source={require("../../../assets/icons/bat.png")}
              h={13}
              w={13}
              alt=""
            />
          )}
          {isBowler && (
            <Image
              source={require("../../../assets/icons/ball.png")}
              h={13}
              w={13}
              alt=""
            />
          )}
        </HStack>
      </HStack>

      <HStack
        alignItems="center"
        justifyContent="space-between"
        pt={10}
        borderTopWidth={1}
        borderTopColor={
          isSelected ? newDesignColors.white : newDesignColors.borderColor
        }
      >
        {stats?.map((item, index) => (
          <Stats {...item} key={`stat-${index + 1}`} />
        ))}
      </HStack>
    </Pressable>
  );
};
