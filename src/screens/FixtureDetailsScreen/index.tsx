import {
  HStack,
  Image,
  Pressable,
  ScrollView,
  Text,
} from "@gluestack-ui/themed";
import moment from "moment";
import React from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { Avatar } from "../../components/Avatar";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { getLeagueDetails, getSelectedLeague } from "../../store/selector";
import { setSelectedSeries } from "../../store/slices/filterSlice";
import { setSelectedSeriesId } from "../../store/slices/leagueSeriesSlice";
import { setSelectedLeague } from "../../store/slices/leaguesSlice";
import {
  setSelectedClubId,
  setSelectedTeam,
} from "../../store/slices/leagueTeamSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { formatDateMonth, getMatchType } from "../../utils/common";
import { DetailsStatsCard } from "../ScoreCardInfoScreen/DetailsStatsCard";

export const FixtureDetailsScreen = ({
  route,
  navigation,
}: StackParamsList<"FixtureDetailsScreen">) => {
  const { schedule } = route.params;

  const { t } = useTranslation();

  const leagueDetails = useSelector(getLeagueDetails);
  const selectedLeague = useSelector(getSelectedLeague);

  const formattedDate = moment(schedule?.date, "MM/DD/YYYY").isValid()
    ? moment(schedule?.date, "MM/DD/YYYY").format("MMM DD, YYYY")
    : schedule?.date;

  return (
    <ScrollView p={10}>
      <Text variant="bold15Black">{t("TEAMS")}</Text>

      <Pressable
        p={10}
        mt={15}
        borderWidth={1}
        borderRadius={10}
        bg={newDesignColors.white}
        borderColor={newDesignColors.borderColor}
        onPress={() => {
          dispatch(
            setSelectedSeries({
              id: schedule?.seriesId,
              seriesName: schedule?.seriesName,
            })
          );
          dispatch(setSelectedSeriesId(schedule?.seriesId));
          dispatch(
            setSelectedClubId(
              !!Number(leagueDetails?.clubId)
                ? Number(leagueDetails?.clubId)
                : schedule?.clubId
            )
          );
          dispatch(
            setSelectedLeague(
              selectedLeague?.role === "Playing"
                ? {
                    clubId: !!Number(leagueDetails?.clubId)
                      ? Number(leagueDetails?.clubId)
                      : schedule?.clubId,
                    role: "Playing",
                  }
                : ({
                    clubId: !!Number(leagueDetails?.clubId)
                      ? Number(leagueDetails?.clubId)
                      : schedule?.clubId,
                  } as any)
            )
          );
          dispatch(setSelectedTeam(schedule?.teamOne));
          navigation.navigate("LeagueTeamTabs", {
            seriesId: Number(schedule?.seriesId),
          });
        }}
      >
        <HStack alignItems="center" justifyContent="space-between">
          <HStack gap={10} alignItems="center">
            <Avatar
              size={35}
              fontSize={13}
              logoFilePath={schedule?.t1_logo_file_path}
              title={schedule?.teamOneName}
            />
            <Text variant="semiBoldText12Black">{schedule?.teamOneName}</Text>
          </HStack>
          <Image
            w={23}
            h={23}
            alt=""
            style={{ transform: [{ rotate: "270deg" }] }}
            source={require("../../../assets/icons/arrowDropdown.png")}
          />
        </HStack>
      </Pressable>

      <Pressable
        p={10}
        mt={15}
        borderWidth={1}
        borderRadius={10}
        bg={newDesignColors.white}
        borderColor={newDesignColors.borderColor}
        onPress={() => {
          dispatch(
            setSelectedSeries({
              id: schedule?.seriesId,
              seriesName: schedule?.seriesName,
            })
          );
          dispatch(setSelectedSeriesId(schedule?.seriesId));
          dispatch(
            setSelectedClubId(
              !!Number(leagueDetails?.clubId)
                ? Number(leagueDetails?.clubId)
                : schedule?.clubId
            )
          );
          dispatch(
            setSelectedLeague(
              selectedLeague?.role === "Playing"
                ? {
                    clubId: !!Number(leagueDetails?.clubId)
                      ? Number(leagueDetails?.clubId)
                      : schedule?.clubId,
                    role: "Playing",
                  }
                : ({
                    clubId: !!Number(leagueDetails?.clubId)
                      ? Number(leagueDetails?.clubId)
                      : schedule?.clubId,
                  } as any)
            )
          );
          dispatch(setSelectedTeam(schedule?.teamTwo));
          navigation.navigate("LeagueTeamTabs", {
            seriesId: Number(schedule?.seriesId),
          });
        }}
      >
        <HStack alignItems="center" justifyContent="space-between">
          <HStack gap={10} alignItems="center">
            <Avatar
              size={35}
              fontSize={13}
              logoFilePath={schedule?.t2_logo_file_path}
              title={schedule?.teamTwoName}
            />
            <Text variant="semiBoldText12Black">{schedule?.teamTwoName}</Text>
          </HStack>
          <Image
            w={23}
            h={23}
            alt=""
            style={{ transform: [{ rotate: "270deg" }] }}
            source={require("../../../assets/icons/arrowDropdown.png")}
          />
        </HStack>
      </Pressable>

      <Text variant="bold15Black" py={15}>
        {t("MATCH_DETAILS")}
      </Text>
      <DetailsStatsCard
        data={[
          [
            { label: t("MATCH_ID"), value: schedule?.matchId ?? "N/A" },
            {
              label: t("MATCH_TYPE"),
              value: getMatchType(schedule?.matchType) ?? "N/A",
            },
          ],
          { label: t("FIXTURE_ID"), value: schedule?.fixtureId ?? "N/A" },
          { label: t("SERIES"), value: schedule?.seriesName ?? "N/A" },
          ...(schedule?.ground
            ? [
                {
                  label: "Ground",
                  value: schedule?.ground,
                },
              ]
            : []),
          ...(schedule?.matchManager
            ? [
                {
                  label: "Match Manager",
                  value: schedule?.matchManager,
                },
              ]
            : []),
          [
            {
              label: t("TIMINGS"),
              value: !!schedule?.time
                ? moment(schedule?.time, "hh:mm:ss A").format("h:mm A")
                : "N/A",
            },
            {
              label: t("MATCH_DATE"),
              value: formatDateMonth(schedule?.date) || "N/A",
            },
          ],
          {
            label: t("UMPIRES"),
            value: [
              schedule?.umpire1Name,
              schedule?.umpire2Name,
              schedule?.umpire3Name,
              schedule?.umpire4Name,
              schedule?.umpire1TPName && schedule?.umpire1
                ? `${schedule?.umpire1TPName} (${schedule?.umpire1})`
                : schedule?.umpire1 && !schedule?.umpire1TPName
                ? schedule?.umpire1
                : null,
              schedule?.umpire2TPName && schedule?.umpire2
                ? `${schedule?.umpire2TPName} (${schedule?.umpire2})`
                : schedule?.umpire2 && !schedule?.umpire2TPName
                ? schedule?.umpire2
                : null,
            ]
              .filter((name) => name)
              .join(", "),
          },
        ]}
      />
    </ScrollView>
  );
};
