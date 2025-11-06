import {
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { decode } from "html-entities";
import React from "react";
import { Platform } from "react-native";
import { Club } from "../../screens/MyGamesScreen/LeaguesScreen";
import { newDesignColors } from "../../styles/colors";
import { width } from "../../utils/common";
import { Avatar } from "../Avatar";
import { getColor, getTextColor, Role } from "./LeagueCard.helpers";

interface LeagueCardProps {
  item: Club;
  role: Role;
  logo?: string;
  location: string;
  leagueName: string;
  onClickLeagueCard: (data: Club) => void;
}

export const LeagueCard = ({
  item,
  role,
  logo,
  location,
  leagueName,
  onClickLeagueCard,
}: LeagueCardProps) => {
  return (
    <Pressable
      flex={1}
      onPress={() => {
        onClickLeagueCard(item);
      }}
    >
      <HStack mb={10} flex={1}>
        {Platform.OS === "web" ? (
          <View
            bg={getColor({ role })}
            borderTopLeftRadius={20}
            borderBottomLeftRadius={20}
            style={{
              width: 21,
              height: 70, // Adjust based on text length
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View style={{ transform: [{ rotate: "-90deg" }] }}>
              <Text
                numberOfLines={1}
                variant="mediumText9"
                fontWeight={400}
                color={getTextColor({ role })}
                style={{
                  textAlign: "center",
                }}
              >
                {role}
              </Text>
            </View>
          </View>
        ) : (
          <View
            bg={getColor({ role })}
            justifyContent="center"
            borderTopLeftRadius={20}
            borderBottomLeftRadius={20}
            style={{
              width: 21,
              alignItems: "center",
            }}
          >
            <Text
              numberOfLines={1}
              variant="mediumText9"
              fontWeight={400}
              color={getTextColor({ role })}
              style={{
                transform: [{ rotate: "-90deg" }],
                width: 100,
                textAlign: "center",
              }}
            >
              {role}
            </Text>
          </View>
        )}

        <HStack
          p={10}
          flex={9}
          borderTopLeftRadius={role ? undefined : 20}
          borderBottomLeftRadius={role ? undefined : 20}
          alignItems="center"
          borderTopRightRadius={15}
          bg={newDesignColors.white}
          borderBottomRightRadius={15}
          justifyContent="space-between"
        >
          <HStack gap={10} alignItems="center">
            {/* <Image
              w={45}
              h={45}
              alt=""
              source={{
                uri: getProfileImageUrl(logo ?? ""),
              }}
              borderRadius={45}
            /> */}
            <Avatar
              size={45}
              fontSize={14}
              title={leagueName}
              logoFilePath={logo}
            />
            <VStack gap={5}>
              <Text
                variant="semiBoldText12Black"
                style={{ maxWidth: width - 156 }}
              >
                {decode(leagueName)}
              </Text>
              <HStack gap={2}>
                <Image
                  w={16}
                  h={16}
                  alt=""
                  source={require("../../../assets/icons/location.png")}
                />
                <Text variant="regularText11DotColor">{location}</Text>
              </HStack>
            </VStack>
          </HStack>
          <Image
            w={24}
            h={24}
            alt=""
            source={require("../../../assets/icons/arrowRight.png")}
          />
        </HStack>
      </HStack>
    </Pressable>
  );
};
