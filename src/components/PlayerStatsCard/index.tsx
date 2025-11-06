import { HStack, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import React from "react";
import LinearGradient from "react-native-linear-gradient";
import { newDesignColors } from "../../styles/colors";
import { getProfileImageUrl } from "../../utils/common";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { Avatar } from "../Avatar";
import { Dimensions, ViewStyle } from "react-native";

interface PlayerStatsCardProps {
  type: string;
  icon: string;
  teamName: string;
  playerName: string;
  value: string;
  onPress: () => void;
  style?: ViewStyle;
}

const deviceWidth = Dimensions.get("window").width;

export const PlayerStatsCard = ({
  icon,
  playerName,
  teamName,
  type,
  value,
  onPress,
  style,
}: PlayerStatsCardProps) => {
  return (
    <Pressable
      p={10}
      mx={13}
      borderWidth={1}
      borderRadius={15}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
      onPress={onPress}
      style={style}
    >
      {type && (
        <LinearGradient
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 0 }}
          colors={["#8DBEEB00", "#286DAD66"]}
          locations={[0, 0.7, 1]}
          style={{
            marginBottom: 8,
            borderRadius: 150,
            paddingVertical: 3,
            paddingHorizontal: 7,
            alignSelf: "flex-start",
          }}
        >
          <Text variant="mediumText9Primary">{type}</Text>
        </LinearGradient>
      )}
      <HStack alignItems="flex-start" justifyContent="space-between">
        <HStack gap={10} alignItems="center">
          <Avatar
            size={42}
            fontSize={14}
            title={teamName}
            logoFilePath={icon}
          />

          <VStack gap={8}>
            <HtmlEntitiesText text={teamName} variant="regularText11Black" />
            <Text maxWidth={deviceWidth - 200} variant="boldText11DotColor">{playerName}</Text>
          </VStack>
        </HStack>

        <Text textAlign="right" variant="semiBoldText15Black">
          {value}
        </Text>
      </HStack>
    </Pressable>
  );
};
