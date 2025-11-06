import { Divider, HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React from "react";
import { ViewStyle } from "react-native";
import { AppStackParamList } from "../../routes/AppStack";
import { setSelectedTeam } from "../../store/slices/leagueTeamSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";

const headerLabels = ["M", "W", "L", "Tie", "N/R", "PTS", "NRR"];

export interface TeamDetails {
  SNo: number;
  teamName: string;
  matches: number;
  won: number;
  lost: number;
  tie: number;
  noResult: number;
  points: number;
  netRunRate: number;
  teamId: number;
}

interface PointsTableComponentProps {
  showIcon?: boolean;
  containerStyle?: ViewStyle;
  headerStyle?: ViewStyle;
  data: TeamDetails[] | undefined;
  seriesId: number;
  selectedTeamId?: number | string;
  isFromPointsTableScreen?: boolean;
}

interface TeamStatsProps {
  SNo: number;
  teamName: string;
  matches: number;
  won: number;
  lost: number;
  tie: number;
  noResult: number;
  points: number;
  netRunRate: number;
  showIcon?: boolean;
  teamDetails?: TeamDetails;
  showDivider: boolean;
  index: number;
  seriesId: number;
  teamId: number;
  isSelected: boolean;
  isFromPointsTableScreen?: boolean;
}

export const PointsTableComponent = ({
  data,
  showIcon,
  headerStyle,
  containerStyle,
  seriesId,
  selectedTeamId,
  isFromPointsTableScreen,
}: PointsTableComponentProps) => {
  return (
    <VStack style={containerStyle}>
      <HStack
        py={10}
        px={13}
        flex={1}
        borderTopLeftRadius={15}
        borderTopRightRadius={15}
        bg={newDesignColors.borderColor}
        style={headerStyle}
      >
        <HStack flex={0.35}>
          <Text flex={2} variant="regularText11Black">
            No
          </Text>
          <Text flex={8} variant="regularText11Black">
            Team Name
          </Text>
        </HStack>
        <HStack flex={0.65}>
          {headerLabels.map((label, index) => (
            <Text
              key={index}
              textAlign={
                headerLabels?.length - 1 === index ? "right" : "center"
              }
              flex={headerLabels?.length - 1 === index ? 1.5 : 1}
              variant="mediumText10Black"
            >
              {label}
            </Text>
          ))}
        </HStack>
      </HStack>

      {data?.map((item, index) => (
        <TeamStats
          key={index}
          SNo={index + 1}
          teamName={item?.teamName}
          matches={item?.matches}
          won={item?.won}
          lost={item?.lost}
          tie={item?.tie}
          noResult={item?.noResult}
          points={item?.points}
          netRunRate={item?.netRunRate}
          showIcon={showIcon}
          teamDetails={item}
          index={index}
          showDivider={data?.length - 1 === index ? false : true}
          seriesId={seriesId}
          teamId={item?.teamID}
          isSelected={item?.teamID === selectedTeamId}
          isFromPointsTableScreen={isFromPointsTableScreen}
        />
      ))}
    </VStack>
  );
};

const TeamStats = ({
  SNo,
  teamName,
  matches,
  won,
  lost,
  tie,
  noResult,
  points,
  netRunRate,
  showDivider,
  index,
  seriesId,
  teamId,
  isSelected,
  isFromPointsTableScreen,
}: TeamStatsProps) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  return (
    <VStack
      px={13}
      flex={1}
      borderLeftWidth={1}
      borderRightWidth={1}
      pt={index === 0 ? 10 : 0}
      pb={!showDivider ? 10 : 0}
      borderBottomWidth={!showDivider ? 1 : 0}
      borderColor={newDesignColors.borderColor}
      borderBottomRightRadius={!showDivider ? 15 : 0}
      borderBottomLeftRadius={!showDivider ? 15 : 0}
      bg={newDesignColors.white}
      // bg={
      //   isSelected
      //     ? newDesignColors.primaryColor50Opacity
      //     : newDesignColors.white
      // }
    >
      <HStack
        flex={1}
        alignItems="center"
        // bg={
        //   isSelected
        //     ? newDesignColors.primaryColor50Opacity
        //     : newDesignColors.white
        // }
      >
        <HStack flex={0.35}>
          <Text
            flex={2}
            variant="mediumText10Black"
            style={
              isSelected
                ? { fontWeight: 800, color: newDesignColors.primaryColor }
                : undefined
            }
          >
            {SNo}
          </Text>
          <Pressable
            flex={8}
            onPress={() => {
              if (!isFromPointsTableScreen) {
                dispatch(setSelectedTeam(Number(teamId)));

                navigation.navigate("LeagueTeamTabs", {
                  seriesId: Number(seriesId),
                });
              }
            }}
          >
            <Text
              flexWrap="wrap"
              variant="regularText10Black"
              style={
                isSelected
                  ? { fontWeight: 800, color: newDesignColors.primaryColor }
                  : undefined
              }
            >
              {teamName}
            </Text>
          </Pressable>
        </HStack>
        <HStack flex={0.65} alignItems="center">
          <Text
            flex={1}
            variant="regularText10Black"
            style={
              isSelected
                ? { fontWeight: 800, color: newDesignColors.primaryColor }
                : undefined
            }
            textAlign={"center"}
          >
            {matches}
          </Text>
          <Text
            flex={1}
            variant="regularText10Black"
            style={
              isSelected
                ? { fontWeight: 800, color: newDesignColors.primaryColor }
                : undefined
            }
            textAlign={"center"}
          >
            {won}
          </Text>
          <Text
            flex={1}
            variant="regularText10Black"
            style={
              isSelected
                ? { fontWeight: 800, color: newDesignColors.primaryColor }
                : undefined
            }
            textAlign={"center"}
          >
            {lost}
          </Text>
          <Text
            flex={1}
            variant="regularText10Black"
            style={
              isSelected
                ? { fontWeight: 800, color: newDesignColors.primaryColor }
                : undefined
            }
            textAlign={"center"}
          >
            {tie}
          </Text>
          <Text
            flex={1}
            variant="regularText10Black"
            style={
              isSelected
                ? { fontWeight: 800, color: newDesignColors.primaryColor }
                : undefined
            }
            textAlign={"center"}
          >
            {noResult}
          </Text>
          <Text
            flex={1}
            variant="regularText10Black"
            style={
              isSelected
                ? { fontWeight: 800, color: newDesignColors.primaryColor }
                : undefined
            }
            textAlign={"center"}
          >
            {points}
          </Text>
          <Text
            flex={1.5}
            textAlign="right"
            variant="regularText10Red"
            style={isSelected ? { fontWeight: 800 } : undefined}
          >
            {netRunRate?.toFixed(3)}
          </Text>
        </HStack>
      </HStack>
      {showDivider && (
        <Divider my={10} h={1} borderColor={newDesignColors.borderColor} />
      )}
    </VStack>
  );
};
