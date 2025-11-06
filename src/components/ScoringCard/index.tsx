import { HStack, Pressable, Text, View } from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { CricketController } from "../../controllers/CricketController";
import {
  getActionsData,
  getAllInningsData,
  getBattingTeamName,
  getBowlingTeamName,
  getCurrentInningNumber,
  getCurrentMatchBalls,
  getIsSuperOverClicked,
  getLiveMatchDetails,
  getSelectedFixtureDetails,
} from "../../store/selector";
import { newDesignColors } from "../../styles/colors";
import {
  formatDate,
  formatTimeTo12Hour,
  safeToNumber,
} from "../../utils/common";
import { getOverNumber } from "../../utils/cricketUtils";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { TeamComponent } from "../TeamComponent";

type InningsKey = "firstInningsData" | "secondInningsData";

interface ScoreCardProps {
  onClickScorecard?: () => void;
}

export const ScoringCard = ({ onClickScorecard }: ScoreCardProps) => {
  const cricketController = new CricketController();

  const selectedFixture = useGlSelector(getSelectedFixtureDetails);
  const matchData = useGlSelector(getLiveMatchDetails);
  const allInningsData = useGlSelector(getAllInningsData);
  const ballsData = useGlSelector(getCurrentMatchBalls);
  const actionsData = useGlSelector(getActionsData);
  const isSuperOverClicked = useGlSelector(getIsSuperOverClicked);
  const currentInningsNumber = useGlSelector(getCurrentInningNumber);
  const battingTeamName = useGlSelector(getBattingTeamName);
  const bowlingTeamName = useGlSelector(getBowlingTeamName);

  const getNextInningsData = ({ inningsKey }: { inningsKey: string }) => {
    if (inningsKey === "firstInningsData") {
      if (
        matchData?.isFollowon === 0 &&
        (currentInningsNumber == 3 || currentInningsNumber == 4)
      ) {
        return {
          score: allInningsData?.thirdInningsData?.score ?? 0,
          overs: getOverNumber({
            inningsKey: "thirdInningsData",
            actionsData,
            ballsData,
            goodBallsArr: cricketController.goodBallsArr,
            isSuperOver: isSuperOverClicked,
            seriesType: matchData?.seriesType,
          }),
          wickets: allInningsData?.thirdInningsData?.wickets ?? 0,
          // onGoingInningNumber: 3,
          onGoingInningNumber: currentInningsNumber,
        };
      } else if (matchData?.isFollowon === 1 && currentInningsNumber == 4) {
        return {
          score: allInningsData?.fourthInningsData?.score ?? 0,
          overs: getOverNumber({
            inningsKey: "fourthInningsData",
            actionsData,
            ballsData,
            goodBallsArr: cricketController.goodBallsArr,
            isSuperOver: isSuperOverClicked,
            seriesType: matchData?.seriesType,
          }),
          wickets: allInningsData?.fourthInningsData?.wickets ?? 0,
          onGoingInningNumber: 4,
        };
      }

      return null;
    } else if (inningsKey === "secondInningsData") {
      if (
        matchData?.isFollowon === 1 &&
        (currentInningsNumber == 3 || currentInningsNumber == 4)
      ) {
        return {
          score: allInningsData?.thirdInningsData?.score ?? 0,
          overs: getOverNumber({
            inningsKey: "thirdInningsData",
            actionsData,
            ballsData,
            goodBallsArr: cricketController.goodBallsArr,
            isSuperOver: isSuperOverClicked,
            seriesType: matchData?.seriesType,
          }),
          wickets: allInningsData?.thirdInningsData?.wickets ?? 0,
          // onGoingInningNumber: 3,
          onGoingInningNumber: currentInningsNumber,
        };
      } else if (matchData?.isFollowon === 0 && currentInningsNumber == 4) {
        return {
          score: allInningsData?.fourthInningsData?.score ?? 0,
          overs: getOverNumber({
            inningsKey: "fourthInningsData",
            actionsData,
            ballsData,
            goodBallsArr: cricketController.goodBallsArr,
            isSuperOver: isSuperOverClicked,
            seriesType: matchData?.seriesType,
          }),
          wickets: allInningsData?.fourthInningsData?.wickets ?? 0,
          onGoingInningNumber: 4,
        };
      }

      return null;
    }
  };

  return (
    <Pressable onPress={onClickScorecard}>
      <View
        px={13}
        py={10}
        borderWidth={1}
        borderRadius={15}
        position={"relative"}
        bg={newDesignColors.white}
        borderColor={newDesignColors.borderColor}
        flex={1}
      >
        <HStack alignItems="center" justifyContent="space-between" gap={10}>
          {/* <Text variant="mediumText11Orange">{selectedFixture?.seriesName}</Text> */}
          <HtmlEntitiesText
            text={selectedFixture?.seriesName as string}
            variant="mediumText11Orange"
            style={{ flex: 1 }}
            numberOfLines={1}
          />
          <View flexDirection="row" alignItems="center" gap={5}>
            <View
              height={3}
              w={3}
              borderRadius={3}
              bg={newDesignColors.red}
            ></View>
            <Text variant="semiBoldText11Red">{t("LIVE")}</Text>
          </View>
        </HStack>
        <HStack mt={8}>
          {selectedFixture?.date && (
            <HStack alignItems="center">
              <Text variant="mediumText11DotColor">
                {formatDate({
                  dateString: selectedFixture?.date,
                  format: "MMM DD, YYYY",
                })}
              </Text>
            </HStack>
          )}
          {selectedFixture?.time && (
            <HStack alignItems="center" mx={6}>
              <View
                w={3}
                h={3}
                mr={6}
                borderRadius={"$full"}
                bg={newDesignColors.dotColor}
              />
              <Text variant="mediumText11DotColor">
                {formatTimeTo12Hour(selectedFixture?.time)}
              </Text>
            </HStack>
          )}
          {/* TODO Add Gorund Name */}
        </HStack>
        <HStack alignItems="center" justifyContent="space-between">
          <View flex={1}>
            <TeamComponent
              inningsKey={"firstInningsData"}
              score={
                getTeamScores({
                  inningsKey: "firstInningsData",
                  actionsData,
                  allInningsData,
                  ballsData,
                  battingTeamName,
                  bowlingTeamName,
                  cricketController,
                  currentInningsNumber,
                  isSuperOverClicked,
                  matchData,
                })?.score
              }
              wickets={
                getTeamScores({
                  inningsKey: "firstInningsData",
                  actionsData,
                  allInningsData,
                  ballsData,
                  battingTeamName,
                  bowlingTeamName,
                  cricketController,
                  currentInningsNumber,
                  isSuperOverClicked,
                  matchData,
                })?.wickets
              }
              overs={
                getTeamScores({
                  inningsKey: "firstInningsData",
                  actionsData,
                  allInningsData,
                  ballsData,
                  battingTeamName,
                  bowlingTeamName,
                  cricketController,
                  currentInningsNumber,
                  isSuperOverClicked,
                  matchData,
                })?.overs
              }
              teamName={
                matchData?.teamOne === matchData?.battingFirst
                  ? matchData?.teamOneName ?? ""
                  : matchData?.teamTwoName ?? ""
              }
              logo={
                selectedFixture?.teamOne === matchData?.battingFirst
                  ? selectedFixture?.t1_logo_file_path ?? ""
                  : selectedFixture?.t2_logo_file_path ?? ""
              }
              showScores={true}
              matchType={matchData?.seriesType === "100b" ? "" : "ov"}
              inningsNumber={1}
              showNextInningsData={
                (matchData?.isFollowon === 0 &&
                  (currentInningsNumber == 3 || currentInningsNumber == 4)) ||
                (matchData?.isFollowon === 1 && currentInningsNumber == 4)
              }
              nextInningsData={getNextInningsData({
                inningsKey: "firstInningsData",
              })}
            />
            <TeamComponent
              inningsKey="secondInningsData"
              score={
                getTeamScores({
                  inningsKey: "secondInningsData",
                  actionsData,
                  allInningsData,
                  ballsData,
                  battingTeamName,
                  bowlingTeamName,
                  cricketController,
                  currentInningsNumber,
                  isSuperOverClicked,
                  matchData,
                })?.score
              }
              wickets={
                getTeamScores({
                  inningsKey: "secondInningsData",
                  actionsData,
                  allInningsData,
                  ballsData,
                  battingTeamName,
                  bowlingTeamName,
                  cricketController,
                  currentInningsNumber,
                  isSuperOverClicked,
                  matchData,
                })?.wickets
              }
              overs={
                getTeamScores({
                  inningsKey: "secondInningsData",
                  actionsData,
                  allInningsData,
                  ballsData,
                  battingTeamName,
                  bowlingTeamName,
                  cricketController,
                  currentInningsNumber,
                  isSuperOverClicked,
                  matchData,
                })?.overs
              }
              teamName={
                matchData?.teamOne !== matchData?.battingFirst
                  ? matchData?.teamOneName ?? ""
                  : matchData?.teamTwoName ?? ""
              }
              logo={
                selectedFixture?.teamOne !== matchData?.battingFirst
                  ? selectedFixture?.t1_logo_file_path ?? ""
                  : selectedFixture?.t2_logo_file_path ?? ""
              }
              showScores={true}
              matchType={matchData?.seriesType === "100b" ? "" : "ov"}
              inningsNumber={2}
              showNextInningsData={
                (matchData?.isFollowon === 1 &&
                  (currentInningsNumber == 3 || currentInningsNumber == 4)) ||
                (matchData?.isFollowon === 0 && currentInningsNumber == 4)
              }
              nextInningsData={getNextInningsData({
                inningsKey: "secondInningsData",
              })}
            />
          </View>
        </HStack>
      </View>
    </Pressable>
  );
};

export const getTeamScores = ({
  ballsData,
  matchData,
  inningsKey,
  actionsData,
  allInningsData,
  battingTeamName,
  bowlingTeamName,
  cricketController,
  isSuperOverClicked,
  currentInningsNumber,
}: {
  ballsData: any;
  matchData: any;
  actionsData: any;
  allInningsData: any;
  battingTeamName: any;
  bowlingTeamName: any;
  cricketController: any;
  inningsKey: InningsKey;
  isSuperOverClicked: any;
  currentInningsNumber: any;
}) => {
  const overs = getOverNumber({
    inningsKey,
    actionsData,
    ballsData,
    goodBallsArr: cricketController.goodBallsArr,
    isSuperOver: isSuperOverClicked,
    seriesType: matchData?.seriesType,
  });

  const x: {
    overs: string | number | undefined;
    score?: number;
    wickets?: number;
  } = {
    overs,
  };

  const firstInnigScore = safeToNumber(allInningsData?.firstInningsData?.score);
  const firstInnigWickets = safeToNumber(
    allInningsData?.firstInningsData?.wickets
  );
  const secondInnigScore = safeToNumber(
    allInningsData?.secondInningsData?.score
  );
  const secondInnigWickets = safeToNumber(
    allInningsData?.secondInningsData?.wickets
  );
  if (isSuperOverClicked) {
    let superOverFirstInningOvers = getOverNumber({
      inningsKey: "firstInningsData",
      actionsData,
      ballsData,
      goodBallsArr: cricketController.goodBallsArr,
      isSuperOver: isSuperOverClicked,
      seriesType: matchData?.seriesType,
    });

    let superOverSecondInningOvers = getOverNumber({
      inningsKey: "secondInningsData",
      actionsData,
      ballsData,
      goodBallsArr: cricketController.goodBallsArr,
      isSuperOver: isSuperOverClicked,
      seriesType: matchData?.seriesType,
    });

    if (inningsKey === "firstInningsData") {
      if (
        (matchData?.teamOneName === battingTeamName &&
          currentInningsNumber === 1) ||
        (matchData?.teamOneName === bowlingTeamName &&
          currentInningsNumber === 2)
      ) {
        x.score = firstInnigScore;
        x.wickets = firstInnigWickets;
        x.overs = superOverFirstInningOvers;
      }

      if (
        matchData?.teamOneName === battingTeamName &&
        currentInningsNumber === 2
      ) {
        x.score = secondInnigScore;
        x.wickets = secondInnigWickets;
        x.overs = superOverSecondInningOvers;
      }
    } else if (inningsKey === "secondInningsData") {
      if (
        (matchData?.teamTwoName === battingTeamName &&
          currentInningsNumber === 1) ||
        (matchData?.teamTwoName === bowlingTeamName &&
          currentInningsNumber === 2)
      ) {
        x.score = firstInnigScore;
        x.wickets = firstInnigWickets;
        x.overs = superOverFirstInningOvers;
      }

      if (
        matchData?.teamTwoName === battingTeamName &&
        currentInningsNumber === 2
      ) {
        x.score = secondInnigScore;
        x.wickets = secondInnigWickets;
        x.overs = superOverSecondInningOvers;
      }
    }
  } else {
    if (inningsKey === "firstInningsData") {
      x.score = firstInnigScore;
      x.wickets = firstInnigWickets;
    } else {
      x.score = secondInnigScore;
      x.wickets = secondInnigWickets;
    }
  }
  return x;
};
