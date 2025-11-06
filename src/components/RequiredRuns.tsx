import { HStack, Text, View } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { useSelector } from "react-redux";
import { CricketController } from "../controllers/CricketController";
import {
  getActionsData,
  getAllInningsData,
  getCurrentInningNumber,
  getCurrentMatchBalls,
  getIsSuperOverClicked,
  getLiveMatchDetails,
} from "../store/selector";
import { colors } from "../styles/colors";
import {
  calculateRemainingOvers,
  constructScoreString,
  getOverNumber,
} from "../utils/cricketUtils";
import { PARSCORE_CHART } from "../utils/strings";
import CustomButton from "./CustomButton";
import { useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

const RequiredRuns = () => {
  const cricketController = new CricketController();
  const navigation = useNavigation();
  const ballsPerOver = useGlSelector(getActionsData).ballsPerOver;

  const matchData = useGlSelector(getLiveMatchDetails);
  const allInningsData = useGlSelector(getAllInningsData);
  const currentInningsNumber = useGlSelector(getCurrentInningNumber);
  const ballsData = useGlSelector(getCurrentMatchBalls);
  const actionsData = useGlSelector(getActionsData);
  const isSuperOverClicked = useGlSelector(getIsSuperOverClicked);

  const getTargetScoreText = () => {
    let str: string;
    const firstInningsScore = allInningsData?.firstInningsData?.score ?? 0;
    const secondInningsScore = allInningsData?.secondInningsData?.score ?? 0;
    const seriesType = matchData?.seriesType;
    const inningsKey: string =
      currentInningsNumber == 1 ? "firstInningsData" : "secondInningsData";

    if (isSuperOverClicked) {
      const res = calculateRemainingOvers({
        totalOvers: 1,
        totalBallsBowled: ballsData?.inning2Balls?.filter((item) =>
          cricketController.goodBallsArr.includes(item?.ballType)
        )?.length,
        seriesType: matchData?.seriesType,
      });

      const target = firstInningsScore + 1 - secondInningsScore;

      str = constructScoreString({ target, seriesType, res });
    } else {
      if (!!matchData?.t2RevisedOvers && !!matchData?.t2Target) {
        let res;

        if (seriesType !== "100b") {
          res = calculateRemainingOvers({
            totalOvers: matchData?.t2RevisedOvers,
            totalBallsBowled: ballsData?.inning2Balls?.filter((item) =>
              cricketController.goodBallsArr.includes(item?.ballType)
            )?.length,
            seriesType: matchData?.seriesType,
          });
        } else {
          res = {
            remainingBalls:
              matchData?.overs * (ballsPerOver ?? 5) -
              matchData?.t2RevisedOvers * (ballsPerOver ?? 5) -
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
            totalOvers: matchData?.overs,
            totalBallsBowled: ballsData?.inning2Balls?.filter((item) =>
              cricketController.goodBallsArr.includes(item?.ballType)
            )?.length,
            seriesType: matchData?.seriesType,
          });
        } else {
          res = {
            remainingBalls:
              matchData?.overs * 5 -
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
      } else {
        if (overNumber !== matchData?.overs) {
          return true;
        } else return false;
      }
    }
  };

  return showParScoreChart() ? (
    <HStack
      p={4}
      flex={1}
      alignItems="center"
      bg={colors.borderColor1}
      justifyContent="space-between"
    >
      {/* <Text flex={0.55}>{getTargetScoreText()}</Text> */}
      <View flex={0.4}>
        <CustomButton
          title={t("PARSCORE_CHART")}
          onPress={() => {
            navigation.navigate(PARSCORE_CHART);
          }}
          textStyle={{ fontSize: 13, fontWeight: "500" }}
          pressableStyle={{
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}
        />
      </View>
    </HStack>
  ) : (
    <></>
  );
};

export default RequiredRuns;
