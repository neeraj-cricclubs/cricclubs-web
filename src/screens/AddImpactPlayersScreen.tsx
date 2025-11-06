import { HStack, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { saveLiveMatchInfoThunk } from "../api/thunks/TossThunk";
import { getLiveMatchInfoThunk } from "../api/thunks/continueScoringThunk";
import { CancelButton } from "../components/CancelButton";
import { ConditionalRender } from "../components/ConditionalRender";
import { InfoCardDropdown } from "../components/InfoCardDropdown";
import LoaderComponent from "../components/LoaderComponent";
import ModalComponent from "../components/ModalComponent";
import { SelectModalComponent } from "../components/SelectModalComponent";
import { SubmitButton } from "../components/SubmitButton";
import { CricketController } from "../controllers/CricketController";
import { StackParamsList } from "../interfaces/NavigationInterface";
import { IdValue } from "../interfaces/ScoringInterface";
import {
  getBowlerData,
  getLiveMatchDetails,
  getNonStrikerData,
  getSelectedFixtureDetails,
  getStrikerData,
} from "../store/selector";
import { AppDispatch } from "../store/store";
import { colors } from "../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { convertObjectToArray } from "../utils/common";
import { glDispatch, useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";
import { appendJerseyNumbersToPlayers } from "../utils/cricketUtils";

export const AddImpactPlayersScreen = ({
  navigation,
}: StackParamsList<"Add Impact Player">) => {
  const cricketController = new CricketController();
  const matchData = useGlSelector(getLiveMatchDetails);
  const selectedClubDetails = useGlSelector(getSelectedFixtureDetails);
  const strikerDetails = useGlSelector(getStrikerData);
  const nonStrikerDetails = useGlSelector(getNonStrikerData);
  const bowlerDetails = useGlSelector(getBowlerData);

  const dispatch = useDispatch<AppDispatch>();

  const [isLoading, setIsLoading] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isImpactPlayerModalOpen, setIsImpactPlayerModalOpen] = useState(false);
  const [isSubstituteOutPlayerModalOpen, setIsSubstituteOutPlayerModalOpen] =
    useState(false);
  const [selectedTeam, setSelectedTeam] = useState<IdValue>({
    id: `${matchData?.teamOne}`,
    value: matchData?.teamOneName,
  });

  const [selectedImpactPlayer, setSelectedImpactPlayer] = useState<IdValue>(
    selectedTeam?.id === `${matchData?.teamOne}`
      ? convertObjectToArray(matchData?.nonPlayingPlayers1)?.[0]
      : convertObjectToArray(matchData?.nonPlayingPlayers2)?.[0]
  );
  const [selectedSubstituteOutPlayer, setSelectedSubstituteOutPlayer] =
    useState<IdValue>(
      selectedTeam?.id === `${matchData?.teamOne}`
        ? convertObjectToArray(matchData?.players1)?.[0]
        : convertObjectToArray(matchData?.players2)?.[0]
    );
  const [showWarning, setShowWarning] = useState(false);

  const onClickSubmit = async () => {
    setIsLoading(true);

    addActionsBeforeBallSave(
      ACTION_LOGS.SAVE_IMPACT_PLAYERS(
        String(selectedImpactPlayer?.id),
        String(selectedSubstituteOutPlayer?.id)
      )
    );

    await Promise.all([
      await glDispatch(
        saveLiveMatchInfoThunk({
          clubId: selectedClubDetails?.clubId,
          matchId: selectedClubDetails?.matchId,
          data: {
            impactPlayerIn: String(selectedImpactPlayer?.id),
            impactPlayerOut: String(selectedSubstituteOutPlayer?.id),
            matchID: selectedClubDetails?.matchId,
            teamId: Number(selectedTeam?.id),
          },
        })
      ),

      await glDispatch(
        getLiveMatchInfoThunk({
          clubId: selectedClubDetails?.clubId,
          matchId: selectedClubDetails?.matchId,
        })
      ),
    ]);

    await cricketController.createBall({
      ballType: "No Count Ball",
      ballRequestFrom: "impactPlayerComment",
      comment: `${selectedImpactPlayer?.value}, comes in as impact player replacing ${selectedSubstituteOutPlayer?.value}`,
    });

    // await glDispatch(
    //   getBallsThunk({
    //     clubId: selectedClubDetails?.clubId,
    //     matchId: selectedClubDetails?.matchId,
    //   }),
    // );

    // cricketController.calculateCurrentInningsData();

    navigation.goBack();

    setIsLoading(false);
  };

  const validate = () => {
    if (
      Number(selectedSubstituteOutPlayer?.id) === Number(strikerDetails?.id) ||
      Number(selectedSubstituteOutPlayer?.id) ===
      Number(nonStrikerDetails?.id) ||
      Number(selectedSubstituteOutPlayer?.id) === Number(bowlerDetails?.id)
    ) {
      setShowWarning(true);
    } else onClickSubmit();
  };

  useEffect(() => {
    setSelectedImpactPlayer(
      selectedTeam?.id === `${matchData?.teamOne}`
        ? convertObjectToArray(matchData?.nonPlayingPlayers1)?.[0]
        : convertObjectToArray(matchData?.nonPlayingPlayers2)?.[0]
    );

    setSelectedSubstituteOutPlayer(
      selectedTeam?.id === `${matchData?.teamOne}`
        ? convertObjectToArray(matchData?.players1)?.[0]
        : convertObjectToArray(matchData?.players2)?.[0]
    );
  }, [selectedTeam]);

  return (
    <ConditionalRender
      condition={isLoading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack flex={1} bg={colors.white} px={13} py={15}>
          <VStack gap={15} flex={0.8}>
            <InfoCardDropdown
              title={t("TEAM")}
              value={selectedTeam?.value as string}
              onPress={() => setIsTeamModalOpen(true)}
            />
            <InfoCardDropdown
              title={t("IMPACT_PLAYER_IN")}
              value={selectedImpactPlayer ? `${selectedImpactPlayer?.value} (${matchData?.playersLatestJerseyNumbers?.[selectedImpactPlayer?.id]})` : '' as string}
              onPress={() => setIsImpactPlayerModalOpen(true)}
            />
            <InfoCardDropdown
              title={t("SUBSTITUTE_OUT_PLAYER")}
              value={`${selectedSubstituteOutPlayer?.value} (${matchData?.playersLatestJerseyNumbers?.[selectedSubstituteOutPlayer?.id]})` as string}
              onPress={() => setIsSubstituteOutPlayerModalOpen(true)}
            />

            {((!!matchData?.impactPlayerTeam1Out &&
              Number(selectedTeam?.id) === Number(matchData?.teamOne)) ||
              (!!matchData?.impactPlayerTeam2Out &&
                Number(selectedTeam?.id) === Number(matchData?.teamTwo))) && (
                <Text m={20} mt={10}>
                  * {t("IMPACT_PLAYER_PER_TEAM")}
                </Text>
              )}
          </VStack>

          <HStack
            alignItems="center"
            justifyContent="flex-end"
            gap={12}
            flex={0.2}
          >
            <CancelButton
              onPress={() => {
                addActionsBeforeBallSave(ACTION_LOGS.CANCEL_IMPACT_PLAYERS);
                navigation.goBack();
              }}
            />
            <SubmitButton
              onPress={validate}
              disabled={
                (!!matchData?.impactPlayerTeam1Out &&
                  Number(selectedTeam?.id) === Number(matchData?.teamOne)) ||
                (!!matchData?.impactPlayerTeam2Out &&
                  Number(selectedTeam?.id) === Number(matchData?.teamTwo)) ||
                !selectedImpactPlayer?.value
              }
            />
          </HStack>

          {isTeamModalOpen && (
            <SelectModalComponent
              data={[
                { id: `${matchData?.teamOne}`, value: matchData?.teamOneName },
                { id: `${matchData?.teamTwo}`, value: matchData?.teamTwoName },
              ]}
              showModal={isTeamModalOpen}
              onClose={() => setIsTeamModalOpen(false)}
              onClickCancel={() => { }}
              onClickOk={setSelectedTeam}
              headerTitle={t("TEAM")}
              value={selectedTeam}
              modalStyle={{ width: "66%" }}
            />
          )}

          {isImpactPlayerModalOpen && (
            <SelectModalComponent
              data={
                selectedTeam?.id === `${matchData?.teamOne}`
                  ? convertObjectToArray(appendJerseyNumbersToPlayers(matchData?.nonPlayingPlayers1, matchData?.playersLatestJerseyNumbers))
                  : convertObjectToArray(appendJerseyNumbersToPlayers(matchData?.nonPlayingPlayers2, matchData?.playersLatestJerseyNumbers))
              }
              showModal={isImpactPlayerModalOpen}
              onClose={() => setIsImpactPlayerModalOpen(false)}
              onClickCancel={() => { }}
              onClickOk={setSelectedImpactPlayer}
              headerTitle={t("IMPACT_PLAYER_IN")}
              value={selectedImpactPlayer}
              modalStyle={{ width: "66%" }}
            />
          )}

          {isSubstituteOutPlayerModalOpen && (
            <SelectModalComponent
              data={
                selectedTeam?.id === `${matchData?.teamOne}`
                  ? convertObjectToArray(appendJerseyNumbersToPlayers(matchData?.players1, matchData?.playersLatestJerseyNumbers))
                  : convertObjectToArray(appendJerseyNumbersToPlayers(matchData?.players2, matchData?.playersLatestJerseyNumbers))
              }
              showModal={isSubstituteOutPlayerModalOpen}
              onClose={() => setIsSubstituteOutPlayerModalOpen(false)}
              onClickCancel={() => { }}
              onClickOk={setSelectedSubstituteOutPlayer}
              headerTitle={t("SUBSTITUTE_OUT_PLAYER")}
              value={selectedSubstituteOutPlayer}
              modalStyle={{ width: "66%" }}
            />
          )}

          {showWarning && (
            <ModalComponent
              showModal={showWarning}
              onClose={() => { }}
              onClickCancel={() => { }}
              onClickOk={() => {
                setShowWarning(false);
              }}
              rightButtonTitle={t("OK")}
              disableCancelButton={true}
              contentStyle={{ width: "70%" }}
              headerTitle={t("ALERT")}
            >
              <Text mt={10} fontSize={"$sm"}>
                {t("CURRENT_BATSMAN_RUNNER_BOWLER_CANNOT_BE_SUBSTITUTED")}
              </Text>
            </ModalComponent>
          )}
        </VStack>
      }
    />
  );
};
