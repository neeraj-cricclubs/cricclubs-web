import { HStack, Text } from "@gluestack-ui/themed";
import React from "react";
import { useSelector } from "react-redux";
import {
  getBattingTeamPlayers,
  getCurrentInningNumber,
  getIsSuperOverClicked,
  getLiveMatchDetails,
} from "../../store/selector";
import { newDesignColors } from "../../styles/colors";
import { getMatchDataOvers } from "../../utils/cricketUtils";
import { rcc } from "../../utils/perf-improvement/useRenderCounter";
import { useSelectiveForceUpdate } from "../../utils/perf-improvement/useSelectiveForceUpdate";
import { Avatar } from "../Avatar";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import {
  InningsDataType,
  TeamComponentProps,
} from "./TeamComponent.interfaces";

export const TeamComponent = ({
  logo,
  overs,
  score,
  wickets,
  teamName,
  inningsNumber,
  inningsKey = "",
  nextInningsData,
  matchType = "ov",
  showScores = false,
  showNextInningsData,
  meta,
}: TeamComponentProps) => {
  useSelectiveForceUpdate(rcc.scoring.scoringCardTeamComponent)
  // Since this is used for Redux and glRedux cases, deciding on what to use based on meta
  const useSelectorHook = meta?.selector() || useSelector;
  const matchData = useSelectorHook(getLiveMatchDetails);
  const isSuperOverClicked = useSelectorHook(getIsSuperOverClicked);
  const currentInningsNumber = useSelectorHook(getCurrentInningNumber);
  const battingTeamPlayers = useSelectorHook(getBattingTeamPlayers);

  const isMatchCompleted = () => {
    if (
      matchData?.seriesType !== "Test" &&
      `${matchData?.overs}.0` == overs &&
      inningsNumber == 2
    ) {
      return true;
    } else if (
      matchData?.seriesType == "Test" &&
      inningsNumber == 4 &&
      Object.keys(battingTeamPlayers)?.length - 1 == wickets
    ) {
      return true;
    }
    return false;
  };

  const ScoresView = ({
    score,
    overs,
    wickets,
    inningsKey,
    onGoingInningNumber,
  }: InningsDataType) => (
    <HStack alignItems="center">
      <Text variant="cardText" mr={6}>{`${score}/${wickets}`}</Text>
      <Text
        variant="mediumText10Grey"
        color={
          isMatchCompleted()
            ? newDesignColors.grey
            : onGoingInningNumber === currentInningsNumber
              ? newDesignColors.orange
              : newDesignColors.grey
        }
      >{`(${overs} ${getMatchDataOvers({
        inningsKey,
        isSuperOverClicked: isSuperOverClicked ?? false,
        seriesType: matchData?.seriesType ?? "",
        overs: matchData?.overs,
        revisedOvers: matchData?.t2RevisedOvers,
        isDls: matchData?.isDls,
      })} ${matchType})`}</Text>
    </HStack>
  );

  return (
    <HStack
      mt={10}
      gap={10}
      w={"100%"}
      alignItems="center"
      justifyContent="space-between"
    >
      <HStack alignItems="center" flex={1}>
        <Avatar fontSize={13} logoFilePath={logo} size={30} title={teamName} />

        <HtmlEntitiesText
          text={teamName}
          numberOfLines={1}
          variant="mediumText12Black"
          style={{ flex: 1, marginLeft: 10 }}
        />
      </HStack>
      {showScores && (
        <HStack gap={10} justifyContent="flex-end">
          {showScores &&
            score !== undefined &&
            wickets !== undefined &&
            ScoresView({
              score,
              wickets,
              overs,
              inningsKey,
              onGoingInningNumber: inningsNumber,
            })}
          {showNextInningsData && <Text>&</Text>}
          {showNextInningsData &&
            ScoresView({
              score: nextInningsData?.score,
              overs: nextInningsData?.overs,
              wickets: nextInningsData?.wickets,
              onGoingInningNumber: nextInningsData?.onGoingInningNumber,
            })}
        </HStack>
      )}
    </HStack>
  );
};
