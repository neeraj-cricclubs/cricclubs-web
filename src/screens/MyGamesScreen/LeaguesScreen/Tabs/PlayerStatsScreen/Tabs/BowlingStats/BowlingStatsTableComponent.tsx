import { Divider, FlatList, HStack, Text, VStack } from "@gluestack-ui/themed";
import React from "react";
import { ViewStyle } from "react-native";
import { BowlingStats } from "../../../../../../../interfaces/LeaguesInterface";
import { newDesignColors } from "../../../../../../../styles/colors";
import { formulaEcon, getBowlingDataByCategory } from "./BowlingStats.helpers";
import { Category } from "./BowlingStats.interfaces";

const headerLabels = ["M", "Inn"];

interface BattingStatsTableComponentProps {
  category: Category;
  containerStyle?: ViewStyle;
  headerStyle?: ViewStyle;
  data: BowlingStats[] | undefined;
  headerLabels: string[];
}

interface TeamStatsProps {
  position: number;
  playerName: string;
  teamName: string;
  match: number;
  innings: number;
  economy: string;
  categoryValue: any;
  showDivider: boolean;
  index: number;
}

export const BowlingStatsTableComponent = ({
  data,
  category,
  headerStyle,
  headerLabels,
  containerStyle,
}: BattingStatsTableComponentProps) => {
  return (
    <VStack style={containerStyle}>
      <HStack
        py={10}
        px={13}
        borderTopLeftRadius={15}
        borderTopRightRadius={15}
        bg={newDesignColors.borderColor}
        style={headerStyle}
      >
        <HStack flex={0.5}>
          <Text flex={0.25} variant="regularText11Black">
            Pos
          </Text>
          <Text flex={0.8} variant="regularText11Black">
            Name
          </Text>
        </HStack>
        <HStack flex={0.5} flexShrink={1}>
          {headerLabels?.map((label, index) => (
            <Text
              key={index}
              textAlign={"center"}
              flex={index !== headerLabels?.length - 1 ? 0.8 : 1}
              flexShrink={1}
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
          item: BowlingStats;
          index: number;
        }) => (
          <TeamStats
            key={index}
            index={index}
            position={index + 1}
            match={item?.matches}
            innings={item?.innings}
            categoryValue={getBowlingDataByCategory(item, category)}
            teamName={item?.teamName}
            economy={formulaEcon({
              balls: item?.balls,
              runs: item?.runs,
            })}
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
  innings,
  match,
  position,
  categoryValue,
  teamName,
  economy,
}: TeamStatsProps) => {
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
        <HStack flex={0.5} alignItems="flex-start">
          <Text flex={0.25} flexWrap="wrap" variant="mediumText12Black">
            {position}
          </Text>
          <VStack flex={0.8}>
            <Text flexWrap="wrap" variant="mediumText12Black">
              {playerName}
            </Text>
            <Text flexWrap="wrap" variant="regularText11DotColor">
              {teamName}
            </Text>
          </VStack>
        </HStack>
        <HStack flex={0.5} alignItems="flex-start">
          <Text flex={0.8} variant="mediumText12Black" textAlign={"center"}>
            {match}
          </Text>
          <Text flex={0.8} variant="mediumText12Black" textAlign={"center"}>
            {innings}
          </Text>
          <Text flex={0.8} variant={"mediumText12Black"} textAlign={"center"}>
            {economy}
          </Text>
          <Text flex={1} variant={"boldText12Black"} textAlign={"center"}>
            {categoryValue}
          </Text>
        </HStack>
      </HStack>
      {showDivider && (
        <Divider my={10} h={1} borderColor={newDesignColors.borderColor} />
      )}
    </VStack>
  );
};
