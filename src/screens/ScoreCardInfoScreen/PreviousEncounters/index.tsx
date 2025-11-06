import { HStack, Text, View, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getPreviousEncountersThunk } from "../../../api/thunks/scoreCardsThunk";
import { ConditionalRender } from "../../../components/ConditionalRender";
import LoaderComponent from "../../../components/LoaderComponent";
import {
  getMatchInfo,
  getPreviousEncounters,
  getRecentForms,
  getSelectedMatch,
} from "../../../store/selector";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import {
  MatchesDataProps,
  ProgressBarProps,
  TeamHeaderProps,
} from "./PreviousEncounters.interfaces";

const TeamHeader = ({ label, value, align }: TeamHeaderProps) => {
  return (
    <VStack flex={1}>
      <Text variant="cardText1" textAlign={align} flex={1}>
        {label}
      </Text>
      <Text variant="mediumText11DotColor" textAlign={align} pt={3}>
        {value}
      </Text>
    </VStack>
  );
};

export const PreviousEncounters = () => {
  const selectedMatch = useSelector(getSelectedMatch);
  const matchInfo = useSelector(getMatchInfo);
  const previousEncounters = useSelector(getPreviousEncounters);
  const [matchesData, setMatchesData] = useState<MatchesDataProps>();
  const recentForms = useSelector(getRecentForms);
  const [loading, setLoading] = useState(true);

  const getDataHandler = async () => {
    if (matchInfo) {
      setLoading(true);
      await dispatch(
        getPreviousEncountersThunk({
          clubId: Number(selectedMatch?.clubId),
          fixtureId: Number(matchInfo?.fixtureId),
        })
      );
      setLoading(false);
    }
  };

  const ProgressBar = ({ flex, color }: ProgressBarProps) => {
    return <View h={6} flex={flex} bg={color} borderRadius={40} />;
  };

  const getProgressBarValue = (value: number) => {
    if (value === 0) return 1;
    return value * 1;
  };

  useEffect(() => {
    if (previousEncounters && recentForms) {
      let draws = 0;
      let teamsResult = {
        [matchInfo?.teamOne as number]: {
          teamName: matchInfo?.teamOneName ?? "",
          wins: 0,
        },
        [matchInfo?.teamTwo as number]: {
          teamName: matchInfo?.teamTwoName ?? "",
          wins: 0,
        },
      };

      // Process previous encounters
      // previousEncounters?.map((encounters: any) => {
      //   if (encounters?.isComplete === 1) {
      //     if (encounters.winner === 0) draws = draws + 1; // Draw match
      //     else {
      //       // if (teamsResult?.[encounters.winner]?.wins)
      //       teamsResult[encounters.winner].wins++; // Increment wins for the winner
      //     }
      //   }
      // });

      // Process recent form (wins/losses)
      Object.keys(recentForms).forEach((team) => {
        const teamRecentForm = recentForms[team];

        let teamId = 0;

        if (team === matchInfo?.teamOneName) teamId = matchInfo?.teamOne;
        if (team === matchInfo?.teamTwoName) teamId = matchInfo?.teamTwo;

        // Count wins for the respective team based on recent form
        teamRecentForm.forEach((result: string) => {
          if (result === "W" && teamsResult?.[teamId]?.wins !== undefined) {
            teamsResult[teamId].wins++;
          }
          if (result === "O" && team === matchInfo?.teamOneName) {
            draws += 1;
          }
        });
      });

      setMatchesData({
        drawMatches: draws ?? 0,
        teamsData: Object?.values(teamsResult),
      });
    }
  }, [previousEncounters, recentForms, matchInfo]);

  useEffect(() => {
    getDataHandler();
  }, [matchInfo]);

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={
        <View h={100}>
          <LoaderComponent />
        </View>
      }
      ifFalse={
        <ConditionalRender
          condition={!!matchesData}
          ifTrue={
            <VStack
              p={10}
              borderWidth={1}
              borderRadius={15}
              borderColor={newDesignColors.borderColor}
              bg={newDesignColors.white}
              mt={10}
            >
              <Text variant="bold15Black">{t("HEAD_TO_HEAD")}</Text>
              <Text variant="mediumText11DotColor" pt={3}>
                {t("IN_THIS_SERIES")}
              </Text>
              <HStack justifyContent="space-between" alignItems="center">
                <TeamHeader
                  {...{
                    label: matchesData?.teamsData?.[0]?.teamName ?? "",
                    value: `${matchesData?.teamsData?.[0]?.wins ?? 0} Wins`,
                  }}
                />
                <TeamHeader
                  {...{
                    label: "Draws",
                    value: `${matchesData?.drawMatches ?? ""}`,
                    align: "center",
                  }}
                />
                <TeamHeader
                  {...{
                    label: matchesData?.teamsData?.[1]?.teamName ?? "",
                    value: `${matchesData?.teamsData?.[1]?.wins ?? 0} Wins`,
                    align: "right",
                  }}
                />
              </HStack>
              <HStack gap={4} pt={14}>
                <ProgressBar
                  flex={getProgressBarValue(
                    matchesData?.teamsData?.[0]?.wins ?? 0
                  )}
                  color={newDesignColors.primaryColor}
                />
                <ProgressBar
                  flex={getProgressBarValue(
                    Number(matchesData?.drawMatches ?? 0)
                  )}
                  color={newDesignColors.borderColor}
                />
                <ProgressBar
                  flex={getProgressBarValue(
                    Number(matchesData?.teamsData?.[1]?.wins ?? 0)
                  )}
                  color={newDesignColors.orange}
                />
              </HStack>
            </VStack>
          }
          ifFalse={<></>}
        />
      }
    />
  );
};
