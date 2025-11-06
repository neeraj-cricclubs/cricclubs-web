import { Pressable, Text, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getLiveMatchInfoThunk } from "../api/thunks/continueScoringThunk";
import { saveLiveMatchInfoThunk } from "../api/thunks/TossThunk";
import { CricketController } from "../controllers/CricketController";
import { IdValue } from "../interfaces/ScoringInterface";
import { AppStackParamList } from "../routes/AppStack";
import {
  getBattingTeamName,
  getBattingTeamPlayers,
  getCurrentMatchBalls,
  getIsConnected,
  getIsSuperOverClicked,
  getIsUndoClicked,
  getLiveMatchDetails,
  getSelectedFixtureDetails,
} from "../store/selector";
import {
  setAllInningsData,
  setBattingTeamName,
  setBattingTeamPlayers,
  setBowler,
  setBowlingTeamName,
  setBowlingTeamPlayers,
  setCurrentInningsNumber,
  setCurrentInningsScore,
  setCurrentRunningOver,
  setCurrentRunningOverNumber,
  setFirstInningsSuperOverBallsCount,
  setIsSuperOverClicked,
  setIsSuperOverClickedAgain,
  setNonStriker,
  setOutPlayersList,
  setPlayersBattingOrder,
  setPrevBowler,
  setStriker,
} from "../store/slices/continueScoringSlice";
import { AppDispatch, ReducerState } from "../store/store";
import { colors } from "../styles/colors";
import { customEvent } from "../utils/analytics/analytics";
import { liveScoringComplete } from "../utils/analytics/analyticsEvents";
import {
  checkIsSuperOverBallsPresent,
  excuteFunction,
} from "../utils/cricketUtils";
import { PLAYER_OF_THE_MATCH_V1, SPLIT_POINTS } from "../utils/strings";
import { SelectModalComponent } from "./SelectModalComponent";
import { glDispatch, useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";
import { triggerForceUpdateForCreateBall } from "../utils/perf-improvement/forceUpdate/triggerForceUpdate";

interface SuperOverProps {
  setIsLoading: (data: boolean) => void;
}

export const SuperOver = ({ setIsLoading }: SuperOverProps) => {
  const cricketController = new CricketController();

  const dispatch = useDispatch<AppDispatch>();

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const isUndoClicked = useGlSelector(getIsUndoClicked);
  const isLoading = useGlSelector(
    (state: ReducerState) => state.continueScoring.meta.isLoading
  );

  const matchData = useGlSelector(getLiveMatchDetails);
  const ballsData = useGlSelector(getCurrentMatchBalls);
  const isSuperOverClicked = useGlSelector(getIsSuperOverClicked);
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
  const battingTeamName = useGlSelector(getBattingTeamName);

  const [showBattingTeamModal, setShowBattingTeamModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<IdValue | undefined>(
    undefined
  );
  const isConnected = useSelector(getIsConnected);
  const [isEndMatchClicked, setIsEndMatchClicked] = useState(false);

  const onClickSuperOver = (data: IdValue) => {
    if (isSuperOverClicked) glDispatch(setIsSuperOverClickedAgain(true));

    const firstInningSuperOverBalls = checkIsSuperOverBallsPresent({
      data: ballsData?.inning1Balls ?? [],
    });

    const lastBallObject =
      firstInningSuperOverBalls?.[firstInningSuperOverBalls?.length - 1];

    const superOverGoodBalls = firstInningSuperOverBalls?.filter((item) =>
      cricketController.goodBallsArr.includes(item?.ballType)
    );

    glDispatch(setFirstInningsSuperOverBallsCount(superOverGoodBalls?.length));

    glDispatch(setIsSuperOverClicked(true));
    setShowBattingTeamModal(false);
    setSelectedTeam(data);

    if (matchData?.teamOne == data?.id) {
      glDispatch(setBattingTeamPlayers(matchData?.players1));
      glDispatch(setBowlingTeamPlayers(matchData?.players2));
      glDispatch(setPlayersBattingOrder(matchData?.players1BattingOrder));
      glDispatch(setBattingTeamName(matchData?.teamOneName));
      glDispatch(setBowlingTeamName(matchData?.teamTwoName));
    } else {
      glDispatch(setBattingTeamPlayers(matchData?.players2));
      glDispatch(setBowlingTeamPlayers(matchData?.players1));
      glDispatch(setPlayersBattingOrder(matchData?.players2BattingOrder));
      glDispatch(setBattingTeamName(matchData?.teamTwoName));
      glDispatch(setBowlingTeamName(matchData?.teamOneName));
    }
    glDispatch(setCurrentInningsNumber(1));
    glDispatch(setCurrentInningsScore(0));
    glDispatch(
      setStriker({
        id: null,
        name: "",
        balls: 0,
        runs: 0,
        "4s": 0,
        "6s": 0,
        sr: 0.0,
      })
    );
    glDispatch(
      setNonStriker({
        id: null,
        name: "",
        balls: 0,
        runs: 0,
        "4s": 0,
        "6s": 0,
        sr: 0.0,
      })
    );
    glDispatch(
      setBowler({
        id: null,
        name: "",
        balls: 0,
        maiden: 0,
        runs: 0,
        wickets: 0,
        economy: "0.00",
      })
    );
    glDispatch(
      setPrevBowler({
        id: null,
        name: "",
        balls: 0,
        maiden: 0,
        runs: 0,
        wickets: 0,
        economy: "0.00",
      })
    );
    glDispatch(setOutPlayersList([]));
    glDispatch(setCurrentRunningOver([]));
    glDispatch(
      setCurrentRunningOverNumber({
        completeOvers:
          firstInningSuperOverBalls?.length === 0
            ? 0
            : lastBallObject?.over + 1,
        completedBallsInCurrentOver: 0,
      })
    );
    glDispatch(setAllInningsData({}));

    triggerForceUpdateForCreateBall()
  };

  const onClickOk = async (data: IdValue) => {
    excuteFunction({
      callback: async () => {
        setIsEndMatchClicked(false);

        setIsLoading(true);

        glDispatch(setIsSuperOverClicked(false));
        glDispatch(setIsSuperOverClickedAgain(false));

        await Promise.all([
          await glDispatch(
            saveLiveMatchInfoThunk({
              clubId: selectedFixtureDetails?.clubId ?? 0,
              matchId: selectedFixtureDetails?.matchId ?? 0,
              data: {
                abandoneType: isSuperOverClicked ? "superover" : "",
                isComplete: 1,
                matchID: selectedFixtureDetails?.matchId,
                winner: Number(data?.id),
              },
            })
          ),
          await glDispatch(
            getLiveMatchInfoThunk({
              clubId: selectedFixtureDetails?.clubId ?? 0,
              matchId: selectedFixtureDetails?.matchId ?? 0,
            })
          ),
        ]);

        setIsLoading(false);

        navigation.navigate(PLAYER_OF_THE_MATCH_V1);
      },
    });
  };

  useEffect(()=>{
    if(matchData?.teamOneName === battingTeamName){
      setSelectedTeam({"id": matchData?.teamOne, "value": battingTeamName})
    }else{
      setSelectedTeam({"id": matchData?.teamTwo, "value": battingTeamName})
    }
  },[])

  return (
    <>
      <VStack borderRightWidth={1} flex={1} borderColor={colors.borderColor1}>
        <Pressable
          flex={1}
          alignItems="center"
          justifyContent="center"
          onPress={() => {
            setShowBattingTeamModal(true);
          }}
          disabled={isUndoClicked || isLoading}
          opacity={isUndoClicked || isLoading ? 0.5 : 1}
        >
          <Text variant="cardText">{t("SUPER_OVER")}</Text>
        </Pressable>
        <Pressable
          flex={1}
          borderTopWidth={1}
          borderColor={colors.borderColor1}
          alignItems="center"
          justifyContent="center"
          onPress={() => {
            customEvent({
              event: "live_scoring_complete",
              payload: {
                ...liveScoringComplete,
              },
            });

            setIsEndMatchClicked(true);
          }}
        >
          <Text variant="cardText">{t("END_MATCH")}</Text>
        </Pressable>
      </VStack>

      {showBattingTeamModal && (
        <SelectModalComponent
          onClose={() => {
            setShowBattingTeamModal(false);
          }}
          value={selectedTeam}
          contentStyle={{ width: "70%" }}
          showModal={showBattingTeamModal}
          headerTitle={t("SELECT_BATTING_TEAM")}
          onClickCancel={() => {
            setShowBattingTeamModal(false);
          }}
          disableFooter={false}
          onClickOk={onClickSuperOver}
          data={[
            { id: matchData?.teamOne, value: matchData?.teamOneName },
            { id: matchData?.teamTwo, value: matchData?.teamTwoName },
          ]}
        />
      )}

      {isEndMatchClicked && (
        <SelectModalComponent
          onClose={() => {}}
          value={selectedTeam}
          onClickOk={onClickOk}
          headerTitle={t("SELECT_WINNER")}
          showModal={isEndMatchClicked}
          contentStyle={{ width: "70%" }}
          onClickCancel={() => {
            setIsEndMatchClicked(false);
          }}
          data={[
            { id: matchData?.teamOne, value: matchData?.teamOneName },
            { id: matchData?.teamTwo, value: matchData?.teamTwoName },
            { id: 0, value: SPLIT_POINTS },
          ]}
        />
      )}
    </>
  );
};
