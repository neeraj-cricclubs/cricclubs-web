import { HStack, Pressable, Text, View } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { useSelector } from "react-redux";
import { CricketController } from "../../controllers/CricketController";
import { AppStackParamList } from "../../routes/AppStack";
import {
  getActionsData,
  getAllInningsData,
  getCurrentInningBalls,
  getCurrentInningNumber,
  getCurrentMatchBalls,
  getIsSuperOverClicked,
  getLiveMatchDetails,
  getSelectedFixtureDetails,
} from "../../store/selector";
import { newDesignColors } from "../../styles/colors";
import { customRound } from "../../utils/common";
import {
  calculateRemainingOvers,
  constructScoreString,
  getOverNumber,
} from "../../utils/cricketUtils";
import { scale } from "../../utils/scale";
import { PARSCORE_CHART } from "../../utils/strings";
import { ConditionalRender } from "../ConditionalRender";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { getLastBallDescription } from "./LastBallDescription.helpers";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { rcc, useRenderCounter } from "../../utils/perf-improvement/useRenderCounter";
import { useSelectiveForceUpdate } from "../../utils/perf-improvement/useSelectiveForceUpdate";

export const LastBallDescription = () => {
  useSelectiveForceUpdate(rcc.scoring.lastBallDescription);
  const cricketController = new CricketController();
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const matchData = useGlSelector(getLiveMatchDetails);
  const allInningsData = useGlSelector(getAllInningsData);
  const currentInningsNumber = useGlSelector(getCurrentInningNumber);
  const ballsData = useGlSelector(getCurrentMatchBalls);
  const actionsData = useGlSelector(getActionsData);
  const isSuperOverClicked = useGlSelector(getIsSuperOverClicked);
  const currentInningBalls = useGlSelector(getCurrentInningBalls);
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);

  const { title, subTitle } = getLastBallDescription(currentInningBalls);

  const getTargetScoreText = () => {
    let str: string;
    const seriesType = matchData?.seriesType;
    const firstInningsScore = allInningsData?.firstInningsData?.score ?? 0;
    const secondInningsScore = allInningsData?.secondInningsData?.score ?? 0;
    const inningsKey: string =
      currentInningsNumber == 1 ? "firstInningsData" : "secondInningsData";

    if (isSuperOverClicked) {
      const res = calculateRemainingOvers({
        totalOvers: 1,
        totalBallsBowled:
          ballsData?.inning2Balls?.filter(
            (item) =>
              cricketController.goodBallsArr.includes(item?.ballType) &&
              item?.isSuperOver === 1
          )?.length ?? 0,
        seriesType: matchData?.seriesType ?? "",
      });

      const target = firstInningsScore + 1 - secondInningsScore;

      str = constructScoreString({ target, seriesType, res });
    } else {
      if (!!matchData?.t2RevisedOvers && !!matchData?.t2Target) {
        let res;

        if (seriesType !== "100b") {
          res = calculateRemainingOvers({
            totalOvers: matchData?.t2RevisedOvers,
            totalBallsBowled:
              ballsData?.inning2Balls?.filter((item) =>
                cricketController.goodBallsArr.includes(item?.ballType)
              )?.length ?? 0,
            seriesType: matchData?.seriesType,
          });
        } else {
          res = {
            remainingBalls:
              customRound(matchData?.t2RevisedOvers) * 5 -
              Number(
                getOverNumber({
                  inningsKey,
                  actionsData,
                  ballsData,
                  goodBallsArr: cricketController.goodBallsArr,
                  isSuperOver: isSuperOverClicked,
                  seriesType: matchData?.seriesType,
                  noOfOvers: matchData?.overs,
                })
              ),
            remainingOvers: `0.0`,
          };
        }

        const target = matchData.t2Target - secondInningsScore;

        str = constructScoreString({ target, seriesType, res });
      } else {
        let res;
        if (seriesType !== "100b") {
          res = calculateRemainingOvers({
            totalOvers: matchData?.overs ?? 0,
            totalBallsBowled:
              ballsData?.inning2Balls?.filter((item) =>
                cricketController.goodBallsArr.includes(item?.ballType)
              )?.length ?? 0,
            seriesType: matchData?.seriesType ?? "",
          });
        } else {
          res = {
            remainingBalls:
              (matchData?.overs ?? 0) * 5 -
              Number(
                getOverNumber({
                  inningsKey,
                  actionsData,
                  ballsData,
                  goodBallsArr: cricketController.goodBallsArr,
                  isSuperOver: isSuperOverClicked,
                  seriesType: matchData?.seriesType,
                  noOfOvers: matchData?.overs,
                })
              ),
            remainingOvers: `0.0`,
          };
        }

        const target = firstInningsScore + 1 - secondInningsScore;

        str = constructScoreString({ target, seriesType, res });
      }
    }

    return str;
  };

  const showParScoreChart = () => {
    if (matchData?.seriesType === "Test") return false;
    const inningsKey: string =
      currentInningsNumber == 1 ? "firstInningsData" : "secondInningsData";

    const overNumber = Number(
      getOverNumber({
        inningsKey,
        actionsData,
        ballsData,
        goodBallsArr: cricketController.goodBallsArr,
        isSuperOver: isSuperOverClicked,
      })
    );

    if (currentInningsNumber === 2) {
      if (isSuperOverClicked) {
        if (overNumber !== 1) {
          return true;
        } else return false;
      } else if (matchData?.seriesType === "2X") {
        const inning1Wickets = cricketController.calculateOutPlayers({
          data: ballsData?.inning1Balls,
        });

        const inning1LastBallObject =
          ballsData?.inning1Balls?.[ballsData?.inning1Balls?.length - 1];

        const ballsPerOver = actionsData.ballsPerOver;

        if (
          inning1Wickets?.length ===
            Object.keys(matchData?.players1)?.length - 1 ||
          (Number(inning1LastBallObject?.over) + 1 === matchData?.overs &&
            inning1LastBallObject?.ball === ballsPerOver)
        ) {
          return true;
        }

        return false;
      } else {
        if (overNumber !== matchData?.overs) {
          return true;
        } else return false;
      }
    }
  };

  const convertToBalls = (overs: string) => {
    const ballsPerOver = actionsData?.ballsPerOver;
    const [fullOvers, balls] = overs?.toString()?.split(".")?.map(Number);
    return fullOvers * ballsPerOver + (balls || 0);
  };

  const showRequiredRuns = () => {
    if (currentInningsNumber === 2) {
      if (matchData?.seriesType === "2X") {
        const overNumber = getOverNumber({
          inningsKey: "firstInningsData",
          actionsData,
          ballsData,
          goodBallsArr: cricketController.goodBallsArr,
          isSuperOver: isSuperOverClicked,
          seriesType: matchData?.seriesType,
        });

        const completedBallsInFirstInnings = convertToBalls(
          overNumber as string
        );

        const ballsInActualOvers = convertToBalls(String(matchData?.overs));

        if (
          Object.keys(matchData?.players1)?.length - 1 ===
            allInningsData?.firstInningsData?.wickets &&
          completedBallsInFirstInnings > ballsInActualOvers / 2
        ) {
          return true;
        } else {
          return false;
        }
      } else {
        if (matchData?.t2RevisedOvers && matchData?.t2Target) {
          if (
            Number(allInningsData?.secondInningsData?.score) <
            matchData?.t2Target
          ) {
            return true;
          }
        } else if (
          (allInningsData?.secondInningsData?.score ?? 0) <
          (allInningsData?.firstInningsData?.score ?? 0) + 1
        ) {
          return true;
        }
      }
    }
    return false;
  };

  return (
    <ConditionalRender
      condition={
        title !== "" ||
        subTitle !== "" ||
        (getTargetScoreText() !== "" &&
          currentInningsNumber === 2 &&
          ballsData?.inning2Balls?.length > 0)
      }
      ifTrue={
        <HStack
          py={scale(5)}
          px={6}
          gap={10}
          borderRadius={6}
          alignItems="center"
          justifyContent="space-between"
          bg={newDesignColors.paleGreen}
        >
          <View flex={1}>
            {(title !== "" || subTitle !== "") && (
              <HStack maxWidth={showParScoreChart() ? "80%" : "100%"}>
                <HtmlEntitiesText
                  text={title}
                  variant="mediumText10Black"
                  numberOfLines={1}
                  style={{ maxWidth: subTitle ? "80%" : "100%" }}
                />
                {subTitle && (
                  <Text
                    variant="mediumText10Orange"
                    flexWrap="wrap"
                    numberOfLines={1}
                    style={{ maxWidth: "20%" }}
                  >
                    {subTitle}
                  </Text>
                )}
              </HStack>
            )}
            {matchData?.seriesType !== "Test" && showRequiredRuns() && (
              <Text variant="mediumText10Black" px={3} numberOfLines={1}>
                {getTargetScoreText()}
              </Text>
            )}
          </View>
          {showParScoreChart() && !isSuperOverClicked && (
            <Pressable
              py={5}
              px={10}
              bg={newDesignColors.primaryColor}
              borderRadius={13}
              onPress={() => {
                navigation.navigate(PARSCORE_CHART, {
                  clubId: Number(selectedFixtureDetails?.clubId),
                  matchId: Number(selectedFixtureDetails?.matchId),
                });
              }}
              justifyContent="center"
              alignItems="center"
            >
              <Text
                variant="mediumText10Black"
                color={newDesignColors.white}
                fontSize={8}
              >
                {t("PARSCORE_CHART")}
              </Text>
            </Pressable>
          )}
        </HStack>
      }
      ifFalse={<></>}
    />
  );
};
