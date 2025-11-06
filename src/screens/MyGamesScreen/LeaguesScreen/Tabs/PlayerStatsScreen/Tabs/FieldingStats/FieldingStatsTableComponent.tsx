import {
  Divider,
  FlatList,
  HStack,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { ViewStyle } from "react-native";
import { FieldingStats } from "../../../../../../../interfaces/LeaguesInterface";
import { setSelectedPlayerId } from "../../../../../../../store/slices/userProfileSlice";
import { dispatch } from "../../../../../../../store/store";
import { newDesignColors } from "../../../../../../../styles/colors";

interface FieldingStatsTableComponentProps {
  headerLabels: string[];
  containerStyle?: ViewStyle;
  headerStyle?: ViewStyle;
  data: FieldingStats[] | undefined;
}

interface TeamStatsProps {
  stump: number;
  total: number;
  index: number;
  direct: number;
  catches: number;
  position: number;
  teamName: string;
  inDirect: number;
  playerId: number;
  playerName: string;
  showDivider: boolean;
}

export const FieldingStatsTableComponent = ({
  data,
  headerStyle,
  headerLabels,
  containerStyle,
}: FieldingStatsTableComponentProps) => {
  return (
    <VStack style={containerStyle}>
      <HStack
        py={10}
        px={13}
        alignItems="center"
        borderTopLeftRadius={15}
        borderTopRightRadius={15}
        bg={newDesignColors.borderColor}
        style={headerStyle}
      >
        <HStack flex={0.4}>
          <Text flex={0.2} variant="regularText11Black">
            Pos
          </Text>
          <Text flex={0.8} variant="regularText11Black">
            Name
          </Text>
        </HStack>
        <HStack flex={0.6} alignItems="center">
          <Text textAlign={"center"} flex={1.2} variant="mediumText11">
            Wk Cat
          </Text>
          {headerLabels?.map((label, index) => (
            <Text
              key={index}
              textAlign={"center"}
              flex={index !== headerLabels?.length - 2 ? 0.8 : 1}
              variant="mediumText11"
            >
              {label}
            </Text>
          ))}
        </HStack>
      </HStack>

      <FlatList
        data={data}
        keyExtractor={(item, index) => index}
        renderItem={({
          item,
          index,
        }: {
          item: FieldingStats;
          index: number;
        }) => (
          <TeamStats
            key={index}
            index={index}
            total={item?.total}
            position={index + 1}
            direct={item?.direct}
            catches={item?.wkcatches}
            stump={item?.stumpings}
            teamName={item?.teamName}
            inDirect={item?.indirect}
            playerId={item?.playerID}
            showDivider={data && data?.length - 1 === index ? false : true}
            playerName={`${(item?.firstName).trim()} ${(item?.lastName).trim()}`}
          />
        )}
      />
    </VStack>
  );
};

const TeamStats = ({
  playerName,
  showDivider,
  index,
  catches,
  direct,
  inDirect,
  stump,
  total,
  position,
  teamName,
  playerId,
}: TeamStatsProps) => {
  const navigation = useNavigation();
  return (
    <VStack
      px={13}
      flex={1}
      borderLeftWidth={1}
      borderRightWidth={1}
      pt={index === 0 ? 10 : 0}
      mb={!showDivider ? 10 : 0}
      pb={!showDivider ? 10 : 0}
      borderBottomWidth={!showDivider ? 1 : 0}
      borderColor={newDesignColors.borderColor}
      borderBottomRightRadius={!showDivider ? 15 : 0}
      borderBottomLeftRadius={!showDivider ? 15 : 0}
      bg={newDesignColors.white}
    >
      <HStack flex={1} alignItems="flex-start">
        <HStack flex={0.4} alignItems="flex-start">
          <Text flex={0.2} flexWrap="wrap" variant="mediumText12Black">
            {position}
          </Text>
          <VStack flex={0.8}>
            <Pressable
              onPress={() => {
                dispatch(setSelectedPlayerId(playerId));
                navigation.navigate("UserProfileTabs");
              }}
            >
              <Text flexWrap="wrap" variant="mediumText12Black">
                {playerName}
              </Text>
            </Pressable>
            <Text flexWrap="wrap" variant="regularText11DotColor">
              {teamName}
            </Text>
          </VStack>
        </HStack>
        <HStack flex={0.6} alignItems="flex-start">
          <Text flex={1.2} variant="mediumText12Black" textAlign={"center"}>
            {catches}
          </Text>
          <Text flex={0.8} variant="mediumText12Black" textAlign={"center"}>
            {direct}
          </Text>
          <Text flex={0.8} variant="mediumText12Black" textAlign={"center"}>
            {inDirect}
          </Text>
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
            {stump}
          </Text>
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
            {total}
          </Text>
        </HStack>
      </HStack>
      {showDivider && (
        <Divider my={10} h={1} borderColor={newDesignColors.borderColor} />
      )}
    </VStack>
  );
};
