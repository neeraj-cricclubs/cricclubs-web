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
import { AdBanner } from "../../../../../../../components/AdComponent/AdBanner";
import { HtmlEntitiesText } from "../../../../../../../components/HtmlEntitiesText";
import { BattingStats } from "../../../../../../../interfaces/LeaguesInterface";
import { setSelectedPlayerId } from "../../../../../../../store/slices/userProfileSlice";
import { dispatch } from "../../../../../../../store/store";
import { newDesignColors } from "../../../../../../../styles/colors";
import { formulaAve, getDataByCategory } from "./BattingStats.helpers";
import { Category } from "./BattingStats.interfaces";

const headerLabels = ["M", "Inn"];

interface BattingStatsTableComponentProps {
  category: Category;
  containerStyle?: ViewStyle;
  headerStyle?: ViewStyle;
  data: BattingStats[] | undefined;
  headerLabels: string[];
}

interface TeamStatsProps {
  position: number;
  category: string;
  playerName: string;
  teamName: string;
  match: number;
  innings: number;
  average: string;
  categoryValue: any;
  showDivider: boolean;
  index: number;
  playerId: number;
  runsScored: number;
}

export const BattingStatsTableComponent = ({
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
        <HStack flex={0.5}>
          {headerLabels?.map((label, index) => (
            <Text
              key={index}
              textAlign={"center"}
              flex={1}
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
        showsVerticalScrollIndicator={false}
        renderItem={({
          item,
          index,
        }: {
          item: BattingStats;
          index: number;
        }) => {
          const position = data
            ?.slice(0, index)
            .filter((d) => d?.type !== "ad").length;

          return item?.type === "ad" ? (
            <VStack
              px={13}
              borderLeftWidth={1}
              borderRightWidth={1}
              bg={newDesignColors.white}
              borderColor={newDesignColors.borderColor}
            >
              {/* <AdScreen
                adUnitId={item?.id}
                sizes={item?.sizes}
                style={{
                  paddingTop: index === 0 ? 10 : 0,
                  backgroundColor: newDesignColors.white,
                }}
              /> */}
              <AdBanner adUnitId={item?.id} />
              {!(data && data?.length - 1 === index) && (
                <Divider
                  h={1}
                  my={10}
                  borderColor={newDesignColors.borderColor}
                />
              )}
            </VStack>
          ) : (
            <TeamStats
              key={index}
              index={index}
              position={position + 1}
              match={item?.matches}
              innings={item?.innings}
              playerId={item?.playerID}
              runsScored={item?.runsScored}
              categoryValue={getDataByCategory(item, category)}
              teamName={item?.teamName}
              average={formulaAve({
                runsScored: item?.runsScored,
                innings: item?.innings,
                notOuts: item?.notOuts,
              })}
              showDivider={data && data?.length - 1 === index ? false : true}
              playerName={`${(item?.firstName).trim()} ${(item?.lastName).trim()}`}
              category={category}
            />
          );
        }}
      />
    </VStack>
  );
};

const TeamStats = ({
  playerName,
  showDivider,
  index,
  average,
  innings,
  match,
  position,
  categoryValue,
  teamName,
  runsScored,
  category,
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
        <HStack flex={0.5} alignItems="flex-start">
          <Text flex={0.25} flexWrap="wrap" variant="mediumText12Black">
            {position}
          </Text>
          <VStack flex={0.8}>
            <Pressable
              onPress={() => {
                dispatch(setSelectedPlayerId(playerId));
                navigation.navigate("UserProfileTabs");
              }}
            >
              <HtmlEntitiesText text={playerName} variant="mediumText12Black" />
            </Pressable>
            <HtmlEntitiesText text={teamName} variant="regularText11DotColor" />
          </VStack>
        </HStack>
        <HStack flex={0.5} alignItems="flex-start">
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
            {match}
          </Text>
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
            {innings}
          </Text>
          <Text
            flex={1}
            variant={
              category === "Runs" ? "boldText12Black" : "mediumText12Black"
            }
            textAlign={"center"}
          >
            {runsScored}
          </Text>
          <Text
            flex={1}
            variant={
              category === "Runs" ? "mediumText12Black" : "boldText12Black"
            }
            textAlign={"center"}
          >
            {category === "Runs" ? average : categoryValue}
          </Text>
        </HStack>
      </HStack>
      {showDivider && (
        <Divider my={10} h={1} borderColor={newDesignColors.borderColor} />
      )}
    </VStack>
  );
};
