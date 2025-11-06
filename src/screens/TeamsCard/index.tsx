import { HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import React from "react";

import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import { Avatar } from "../../components/Avatar";
import { HtmlEntitiesText } from "../../components/HtmlEntitiesText";
import { setSelectedSeries } from "../../store/slices/filterSlice";
import { setSelectedSeriesId } from "../../store/slices/leagueSeriesSlice";
import {
  setMatchesResultFilter,
  setSelectedLeague,
} from "../../store/slices/leaguesSlice";
import {
  setSelectedClubId,
  setSelectedTeam,
} from "../../store/slices/leagueTeamSlice";
import { setIsMultiSportSupportModalOpen } from "../../store/slices/multiSportSupportSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

interface TeamsCardProps {
  teamLogo: string;
  teamName: string;
  leagueName: string;
  seriesName: string;
  seriesId: number;
  teamId: number;
  clubId: number;
  sport?: string;
}

export const TeamsCard = ({
  teamId,
  clubId,
  teamName,
  teamLogo,
  seriesId,
  leagueName,
  seriesName,
  sport,
}: TeamsCardProps) => {
  const { t } = useTranslation();

  const navigation = useNavigation();

  return (
    <Pressable
      onPress={() => {
        if (sport === "Cricket") {
          dispatch(setSelectedSeries({ id: seriesId, seriesName: "" }));
          dispatch(setSelectedSeriesId(seriesId));
          dispatch(setSelectedClubId(Number(clubId)));
          dispatch(setSelectedLeague({ clubId: Number(clubId) } as any));
          dispatch(setSelectedTeam(teamId));
          dispatch(
            setMatchesResultFilter({
              seriesId,
              teamId,
            })
          );
          navigation.navigate("LeagueTeamTabs", {
            seriesId: Number(seriesId),
          });
        } else {
          dispatch(setIsMultiSportSupportModalOpen(true));
        }
      }}
    >
      <HStack
        p={10}
        gap={10}
        rounded={15}
        borderWidth={1}
        alignItems="center"
        borderColor={newDesignColors.borderColor}
      >
        <Avatar
          logoFilePath={teamLogo}
          size={45}
          title={teamName}
          fontSize={13}
        />

        <VStack gap={5} flex={1} flexWrap="wrap">
          <Text variant="semiBoldText12Black">{teamName}</Text>
          <HStack alignItems="center" flex={1} flexWrap="wrap">
            <Text variant="mediumText11DotColor">{t("LEAGUE")}: </Text>
            <HtmlEntitiesText text={leagueName} variant="mediumText11" />
          </HStack>
          <HStack alignItems="center">
            <Text variant="mediumText11DotColor">{t("SERIES")}: </Text>
            <Text variant="mediumText11">{seriesName}</Text>
          </HStack>
        </VStack>
      </HStack>
    </Pressable>
  );
};
