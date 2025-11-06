import {
  Divider,
  FlatList,
  HStack,
  Pressable,
  ScrollView,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useMemo } from "react";
import { ViewStyle } from "react-native";
import { useSelector } from "react-redux";
import { TopPerformerOfTheSeriesCard } from "../../../../../../../../components/TopPerformerOfTheSeriesCard";
import { FieldingStats } from "../../../../../../../../interfaces/LeaguesInterface";
import { getFieldingStats } from "../../../../../../../../store/selector";
import { setSelectedPlayerId } from "../../../../../../../../store/slices/userProfileSlice";
import { dispatch } from "../../../../../../../../store/store";
import { newDesignColors } from "../../../../../../../../styles/colors";

export const OverallFieldingStatsScreen = () => {
  const fieldingStats = useSelector(getFieldingStats) ?? [];
  const navigation = useNavigation();

  const filteredFieldingStats = useMemo(
    () =>
      fieldingStats
        ?.map((item: any) => ({
          ...item,
          catches: item.catches + item.direct + item.indirect + item.stumpings,
          total: item.catches + item.direct + item.indirect + item.stumpings,
        }))
        ?.sort((a, b) => b?.catches - a?.catches),
    [fieldingStats]
  );

  return (
    <ScrollView flex={1}>
      <VStack gap={10}>
        {filteredFieldingStats?.slice(0, 3)?.map((player, index) => (
          <TopPerformerOfTheSeriesCard
            key={player?.playerID || index}
            index={index + 1}
            icon={player?.profilepic_file_path}
            innings={player?.totalMatches}
            playerName={`${player?.firstName.trim()} ${player.lastName.trim()}`}
            teamName={player?.teamName}
            value={`${player?.total} Overall Stats`}
            onPress={() => {
              dispatch(setSelectedPlayerId(player?.playerID));
              navigation.navigate("UserProfileTabs");
            }}
          />
        ))}
      </VStack>

      <VStack mx={13}>
        <Text mb={9} mt={25} variant="semiBoldText12Black">
          {t("OVERALL_FIELDING_STATS")}
        </Text>

        <FieldingStatsTableComponent
          data={filteredFieldingStats}
          headerLabels={["Cat", "WC", "RO", "IRO", "S", "Total"]}
        />
      </VStack>
    </ScrollView>
  );
};

interface FieldingStatsTableComponentProps {
  headerLabels: string[];
  containerStyle?: ViewStyle;
  headerStyle?: ViewStyle;
  data: FieldingStats[] | undefined;
}

interface TeamStatsProps {
  position: number;
  playerName: string;
  teamName: string;
  catches: number;
  keeperCatches: number;
  direct: number;
  inDirect: number;
  stump: number;
  total: number;
  showDivider: boolean;
  index: number;
  playerId: number;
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
        <HStack flex={0.5}>
          <Text flex={0.25} variant="regularText11Black">
            Pos
          </Text>
          <Text flex={0.9} variant="regularText11Black">
            Name
          </Text>
        </HStack>
        <HStack flex={0.5} alignItems="center">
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
            catches={(item?.catches ?? 0) - (item?.wkcatches ?? 0)}
            stump={item?.stumpings}
            teamName={item?.teamName}
            inDirect={item?.indirect}
            playerId={item?.playerID}
            keeperCatches={item?.wkcatches}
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
  keeperCatches,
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
        <HStack gap={16} flex={0.5} alignItems="flex-start">
          <Text flex={0.1} flexWrap="wrap" variant="mediumText12Black">
            {position}
          </Text>
          <VStack flex={0.9}>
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
        <HStack flex={0.5} alignItems="flex-start">
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
            {catches}
          </Text>
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
            {keeperCatches}
          </Text>
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
            {direct}
          </Text>
          <Text flex={1} variant="mediumText12Black" textAlign={"center"}>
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
