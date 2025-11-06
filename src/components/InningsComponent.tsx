import { Pressable, Text, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useRef, useState } from "react";
import {
  endScoringThunk,
  getLiveMatchInfoThunk,
} from "../api/thunks/continueScoringThunk";
import { saveLiveMatchInfoThunk } from "../api/thunks/TossThunk";
import { CricketController } from "../controllers/CricketController";
import {
  getAllInningsData,
  getCurrentInningNumber,
  getLiveMatchDetails,
  getSelectedFixtureDetails,
} from "../store/selector";
import {
  setBattingTeamName,
  setBattingTeamPlayers,
  setBowlingTeamName,
  setBowlingTeamPlayers,
  setPlayersBattingOrder,
  setShowInnings3Under,
  setShowInnings4Under,
} from "../store/slices/continueScoringSlice";
import { setError, setIsErrorModalOpen } from "../store/slices/errorSlice";
import { ReducerState } from "../store/store";
import { colors } from "../styles/colors";
import { getClientId } from "../utils/common";
import { excuteFunction, showInningsToStart } from "../utils/cricketUtils";
import { triggerForceUpdateForCreateBall } from "../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import {
  glDispatch,
  glUnwrapResult,
  useGlSelector,
} from "../utils/perf-improvement/gl-redux/gl-redux";
import ModalComponent from "./ModalComponent";

interface InningsComponentProps {
  setEndScoringData: (data) => void;
  setIsLoading: (data: boolean) => void;
  setEndScoringModal: (data: boolean) => void;
}

const InningsComponent = ({
  setIsLoading,
  setEndScoringData,
  setEndScoringModal,
}: InningsComponentProps) => {
  const cricketController = new CricketController();
  const navigation = useNavigation();

  const matchData = useGlSelector(getLiveMatchDetails);
  const selectedClubData = useGlSelector(getSelectedFixtureDetails);
  const allInningsData = useGlSelector(getAllInningsData);
  const currentInningNumber = useGlSelector(getCurrentInningNumber);
  const actionsBeforeBall = useGlSelector(
    (state: ReducerState) => state.continueScoring.actionsBeforeBall
  );

  const [isFollowOnModal, setIsFollowOnModal] = useState(false);

  const inningToStart = useRef<number>(null);

  const onClickEndScoring = async () => {
    excuteFunction({
      callback: async () => {
        setIsLoading(true);

        const res = glUnwrapResult(
          await glDispatch(
            endScoringThunk({
              clubId: selectedClubData?.clubId,
              matchId: selectedClubData?.matchId,
            })
          )
        );

        setEndScoringData(res?.errorMessage);

        if (res?.responseState) navigation.goBack();
        else {
          glDispatch(setError(res?.errorMessage));
          glDispatch(setIsErrorModalOpen(true));
          setEndScoringModal(true);
        }

        setIsLoading(false);
      },
      noInternetInfo: {
        title: t("END_SCORING_SESSION"),
        message: t("CANNOT_END_SCORING_SESSION_DUE_TO_NO_NETWORK"),
      },
    });
  };

  const threadSleep = (delay: number) => {
    const start = new Date().getTime();
    while (new Date().getTime() < start + delay);
  };

  const onClickStartInnings = async () => {
    if (currentInningNumber == 1) {
      cricketController.onClickStartNextInnings({
        inningsNumber: 2,
      });
      inningToStart.current = 2;

      if (matchData?.seriesType === "PairCricket") {
        const penalityRuns = cricketController.calculatePenalityyRuns({
          data: cricketController.getReduxData().ballsData.inning1Balls,
        });

        if (penalityRuns > 0) {
          const obj = {
            ball: 0,
            ballId: 0,
            ballRequestFrom: "ScoringApp",
            ballType: "Add Penalties",
            batsman: 0,
            bowler: 0,
            clientId: getClientId({ matchId: selectedClubData?.matchId }),
            comment: "",
            direction: "undefined;undefined;undefined",
            inningsNumber: 2,
            isFour: false,
            isSaved: false,
            isSix: false,
            outMethod: "",
            outPerson: 0,
            over: 0,
            runner: 0,
            runs: penalityRuns,
            seriesType: matchData?.seriesType,
            wicketTaker1: 0,
            wicketTaker2: 0,
            actionsBeforeBall,
          };

          await cricketController.createBall(obj);

          await threadSleep(2000);
        }

        await cricketController.createBall({
          ball: 0,
          over: 0,
          ballType: "Add Penalties",
          ballRequestFrom: "ScoringApp",
          inningsNumber: 2,
          runs: matchData?.startingScore,
          isSaved: false,
        });
      }
    } else if (currentInningNumber == 2) {
      if (
        (allInningsData?.firstInningsData?.score ?? 0) >
        (allInningsData?.secondInningsData?.score ?? 0)
      ) {
        setIsFollowOnModal(true);
        return;
      } else if (matchData?.isFollowon == 1) {
        cricketController.onClickStartNextInnings({
          inningsNumber: 3,
        });
        glDispatch(setShowInnings3Under(matchData?.teamTwoName));
        glDispatch(setShowInnings4Under(matchData?.teamOneName));
      } else {
        cricketController.onClickStartNextInnings({
          inningsNumber: 3,
        });
        glDispatch(setBattingTeamName(matchData?.teamOneName));
        glDispatch(setBowlingTeamName(matchData?.teamTwoName));
        glDispatch(setBattingTeamPlayers(matchData?.players1));
        glDispatch(setBowlingTeamPlayers(matchData?.players2));
        glDispatch(setPlayersBattingOrder(matchData?.players1BattingOrder));
        glDispatch(setShowInnings3Under(matchData?.teamOneName));
        glDispatch(setShowInnings4Under(matchData?.teamTwoName));
      }
    } else if (currentInningNumber == 3) {
      cricketController.onClickStartNextInnings({
        inningsNumber: 4,
      });
      inningToStart.current = 4;
      if (matchData?.isFollowon == 1) {
        glDispatch(setBattingTeamName(matchData?.teamOneName));
        glDispatch(setBowlingTeamName(matchData?.teamTwoName));
        glDispatch(setBattingTeamPlayers(matchData?.players1));
        glDispatch(setBowlingTeamPlayers(matchData?.players2));
        glDispatch(setPlayersBattingOrder(matchData?.players1BattingOrder));
        glDispatch(setShowInnings3Under(matchData?.teamTwoName));
        glDispatch(setShowInnings4Under(matchData?.teamOneName));
      } else {
        glDispatch(setBattingTeamName(matchData?.teamTwoName));
        glDispatch(setBowlingTeamName(matchData?.teamOneName));
        glDispatch(setBattingTeamPlayers(matchData?.players2));
        glDispatch(setBowlingTeamPlayers(matchData?.players1));
        glDispatch(setPlayersBattingOrder(matchData?.players2BattingOrder));
        glDispatch(setShowInnings3Under(matchData?.teamOneName));
        glDispatch(setShowInnings4Under(matchData?.teamTwoName));
      }
    }
    triggerForceUpdateForCreateBall();
  };

  const onClickFollowOnOk = async () => {
    cricketController.onClickStartNextInnings({
      inningsNumber: 3,
    });
    glDispatch(setShowInnings3Under(matchData?.teamTwoName));
    glDispatch(setShowInnings4Under(matchData?.teamOneName));

    await Promise.all([
      await glDispatch(
        await saveLiveMatchInfoThunk({
          matchId: selectedClubData?.matchId,
          clubId: selectedClubData?.clubId,
          data: {
            isFollowon: 1,
            isFollowonStr: "followon",
            matchId: selectedClubData?.matchId,
          },
        })
      ),
      await glDispatch(
        getLiveMatchInfoThunk({
          clubId: selectedClubData?.clubId,
          matchId: selectedClubData?.matchId,
        })
      ),
    ]);

    triggerForceUpdateForCreateBall();
  };

  const onClickFollowOnCancel = async () => {
    cricketController.onClickStartNextInnings({
      inningsNumber: 3,
    });

    glDispatch(setShowInnings3Under(matchData?.teamOneName));
    glDispatch(setShowInnings4Under(matchData?.teamTwoName));
    glDispatch(setBattingTeamName(matchData?.teamOneName));
    glDispatch(setBowlingTeamName(matchData?.teamTwoName));
    glDispatch(setBattingTeamPlayers(matchData?.players1));
    glDispatch(setBowlingTeamPlayers(matchData?.players2));
    glDispatch(setPlayersBattingOrder(matchData?.players1BattingOrder));
    await Promise.all([
      await glDispatch(
        await saveLiveMatchInfoThunk({
          matchId: selectedClubData?.matchId,
          clubId: selectedClubData?.clubId,
          data: {
            isFollowon: 0,
            isFollowonStr: "nofollowon",
            matchId: selectedClubData?.matchId,
          },
        })
      ),
      await glDispatch(
        getLiveMatchInfoThunk({
          clubId: selectedClubData?.clubId,
          matchId: selectedClubData?.matchId,
        })
      ),
    ]);

    triggerForceUpdateForCreateBall();
  };

  return (
    <>
      <VStack flex={1} borderRightWidth={1} borderColor={colors.borderColor1}>
        <Pressable
          flex={1}
          alignItems="center"
          justifyContent="center"
          onPress={onClickStartInnings}
        >
          <Text variant="cardText">
            {showInningsToStart({ currentInningNumber: currentInningNumber })}
          </Text>
        </Pressable>
        <Pressable
          flex={1}
          alignItems="center"
          justifyContent="center"
          borderTopWidth={1}
          borderColor={colors.borderColor1}
          onPress={onClickEndScoring}
        >
          <Text variant="cardText">{t("END_SCORING_SESSION")}</Text>
        </Pressable>
      </VStack>
      {isFollowOnModal && (
        <ModalComponent
          onClose={() => {
            setIsFollowOnModal(false);
          }}
          onClickOk={onClickFollowOnOk}
          onClickCancel={onClickFollowOnCancel}
          showModal={isFollowOnModal}
          contentStyle={{ width: "70%" }}
          leftButtonTitle={t("NO")}
          rightButtonTitle={t("YES")}
        >
          <Text variant="textLargeSemiBold">{t("FOLLOW_ON")}</Text>
          <Text mt={10}>{t("IS_THIS_FOLLOW_ON_MATCH")}</Text>
        </ModalComponent>
      )}
    </>
  );
};

export default InningsComponent;
