import { HStack, ScrollView, Text, View, VStack } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useEffect, useRef, useState } from "react";
import { ViewStyle } from "react-native";
import { useSelector } from "react-redux";
import {
  getBallsThunk,
  getDLInterruptionsThunk,
  getLiveMatchInfoThunk,
  saveDLInterruptionsThunk,
} from "../api/thunks/continueScoringThunk";
import { ConditionalRender } from "../components/ConditionalRender";
import { DeleteButton } from "../components/DeleteButton";
import { Dropdown } from "../components/Dropdown";
import { EmptyDataComponent } from "../components/EmptyDataComponent";
import LoaderComponent from "../components/LoaderComponent";
import LostOversModal from "../components/LostOversModal";
import ModalComponent from "../components/ModalComponent";
import { PrimaryButton } from "../components/PrimaryButton";
import { getTeamScores } from "../components/ScoringCard";
import { SubmitButton } from "../components/SubmitButton";
import { CricketController } from "../controllers/CricketController";
import { StackParamsList } from "../interfaces/NavigationInterface";
import { IdValue, InningsDetails } from "../interfaces/ScoringInterface";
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
} from "../store/selector";
import { DLInterruptions } from "../store/slices/continueScoringSlice";
import { setError, setIsErrorModalOpen } from "../store/slices/errorSlice";
import { dispatch } from "../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { getClientId } from "../utils/common";
import { shouldUseReduxForScoring } from "../utils/constants";
import { triggerForceUpdateForCreateBall } from "../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import { glDispatch, glUnwrapResult, useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

const customButtonStyle: ViewStyle = {
  flex: 1,
  borderRadius: 8,
  alignItems: "center",
};

const DLInterruptionsScreen = ({
  navigation,
}: StackParamsList<"DL_INTERRUPTIONS">) => {
  const cricketController = new CricketController();
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
  const battingTeamName = useGlSelector(getBattingTeamName);
  const inningsNumber = useGlSelector(getCurrentInningNumber);
  const allInningsData = useGlSelector(getAllInningsData);
  const actionsData = useGlSelector(getActionsData);
  const matchData = useGlSelector(getLiveMatchDetails);
  const ballsData = useGlSelector(getCurrentMatchBalls);
  const bowlingTeamName = useGlSelector(getBowlingTeamName);
  const isSuperOverClicked = useGlSelector(getIsSuperOverClicked);
  const currentInningsNumber = useGlSelector(getCurrentInningNumber);

  const [isLoaded, setIsLoaded] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDl, setSelectedDl] = useState<DLInterruptions>();
  const [dlInterruptionsData, setDlInterruptionsData] = useState<
    DLInterruptions[]
  >([]);
  const [showLostOversModal, setShowLostOversModal] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const editRef = useRef<DLInterruptions | undefined>();
  const addDLInterruptionRef = useRef(false);
  const buttonTypeRef = useRef<"Edit" | "Add" | null>(null);

  const getInningsData = (): InningsDetails => {
    if (inningsNumber === 1) return allInningsData?.firstInningsData;
    else if (inningsNumber === 2) return allInningsData?.secondInningsData;
    else if (inningsNumber === 3) return allInningsData?.thirdInningsData;
    else if (inningsNumber === 4) return allInningsData?.fourthInningsData;
    return {
      overs: "0.0",
      score: 0,
      wickets: 0,
    };
  };

  const getDLInterruptionsData = async () => {
    setIsLoaded(true);
    const response = glUnwrapResult(
      await glDispatch(
        getDLInterruptionsThunk({
          clubId: selectedFixtureDetails?.clubId ?? 0,
          matchId: selectedFixtureDetails?.matchId ?? 0,
        })
      )
    );
    setDlInterruptionsData(response?.data);
    setIsLoaded(false);
    triggerForceUpdateForCreateBall()
  };

  useEffect(() => {
    getDLInterruptionsData();
  }, []);

  const onClickDelete = async () => {
    setIsLoaded(true);
    setShowDeleteModal(false);
    addActionsBeforeBallSave(
      ACTION_LOGS.DELETE_DELAYED_MATCH(Number(selectedDl?.ballClientId ?? 0))
    );
    const data = {
      action: "delete",
      ballClientId: selectedDl?.ballClientId,
      id: selectedDl?.dlId,
      inningNum: inningsNumber,
      interruptionAt: selectedDl?.interruptionAt,
      matchID: selectedFixtureDetails?.matchId,
    };

    const response = await glDispatch(
      saveDLInterruptionsThunk({
        clubId: selectedFixtureDetails?.clubId ?? 0,
        data,
      })
    );

    // NOTE since we're using glDispatch also conditionally, use the responseState from the glRedux
    const responseState = shouldUseReduxForScoring() ? response?.payload.responseState: response?.responseState;
    if (responseState) {
      await Promise.all([
        glDispatch(
          getLiveMatchInfoThunk({
            matchId: selectedFixtureDetails?.matchId ?? 0,
            clubId: selectedFixtureDetails?.clubId ?? 0,
          })
        ),

        glDispatch(
          getBallsThunk({
            clubId: selectedFixtureDetails?.clubId ?? 0,
            matchId: selectedFixtureDetails?.matchId ?? 0,
          })
        ),
      ]);

      navigation.goBack();
    }

    if (response?.payload?.errorCode === "RPE400") {
      glDispatch(setError(response?.payload?.errorMessage));
      glDispatch(setIsErrorModalOpen(true));
    }
    setIsLoaded(false);
    triggerForceUpdateForCreateBall();
  };

  const onClickSaveDlInterruptions = async ({
    selectedOver,
    selectedBalls,
  }: {
    selectedOver: IdValue;
    selectedBalls: IdValue;
  }) => {
    setIsLoaded(true);

    const clientId = getClientId({matchId: selectedFixtureDetails?.matchId});

    const overs = selectedOver?.value;
    const balls = selectedBalls?.value ?? 0;

    addActionsBeforeBallSave(ACTION_LOGS.SAVE_DELAYED_MATCH(overs, balls));

    const data: {
      matchID?: number;
      inningNum?: number;
      action?: string;
      id?: number;
      interruptionAt?: string;
      ballClientId?: number;
      oversLost?: string;
    } = {
      ballClientId: clientId,
      inningNum: inningsNumber,
      interruptionAt: `${getInningsData()?.score}/${
        getInningsData()?.wickets
      } (${
        selectedFixtureDetails?.seriesType === "100b"
          ? convertBallsToOvers({
              balls: getTeamScores({
                inningsKey:
                  currentInningsNumber === 1 ||
                  (matchData?.isFollowon === 0 && currentInningsNumber == 3) ||
                  (matchData?.isFollowon === 1 && currentInningsNumber == 4)
                    ? "firstInningsData"
                    : "secondInningsData",
                actionsData,
                allInningsData,
                ballsData,
                battingTeamName,
                bowlingTeamName,
                cricketController,
                currentInningsNumber,
                isSuperOverClicked,
                matchData,
              })?.overs,
              ballsPerOver: 5,
            })
          : getTeamScores({
              inningsKey:
                currentInningsNumber === 1 ||
                (matchData?.isFollowon === 0 && currentInningsNumber == 3) ||
                (matchData?.isFollowon === 1 && currentInningsNumber == 4)
                  ? "firstInningsData"
                  : "secondInningsData",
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
      })`,
      matchID: selectedFixtureDetails?.matchId,
      oversLost: `${overs}.${balls}`,
    };

    if (!addDLInterruptionRef.current) {
      data.id = editRef.current.dlId;
      data.action = "edit";
    }

    if (buttonTypeRef.current === "Add") {
      await cricketController.createBall({
        ballType: "No Count Ball",
        ballRequestFrom: "matchLevelComment",
        comment: `<b>Interruption occurred - ${selectedOver?.value}.0 overs reduced</b>`,
        clientId: clientId,
        isDelayedMatch: true,
        passPreviousBall: true
      });
    }

    await Promise.all([
      await glDispatch(
        saveDLInterruptionsThunk({
          clubId: selectedFixtureDetails?.clubId ?? 0,
          data,
        })
      ),

      await glDispatch(
        getLiveMatchInfoThunk({
          clubId: selectedFixtureDetails?.clubId ?? 0,
          matchId: selectedFixtureDetails?.matchId ?? 0,
        })
      ),
    ]);

    navigation.goBack();
    setIsLoaded(false);
    editRef.current = undefined;
    addDLInterruptionRef.current = false;

    triggerForceUpdateForCreateBall();
  };

  return isLoaded ? (
    <LoaderComponent />
  ) : (
    <View flex={1} px={13} py={10}>
      <ConditionalRender
        condition={dlInterruptionsData?.length > 0}
        ifTrue={
          <ScrollView flex={0.7} contentContainerStyle={{ gap: 10 }}>
            {dlInterruptionsData?.map((item, index) => (
              <Dropdown
                key={`DL-interruption-${index + 1}`}
                title={`Interruptions ${index + 1}`}
                render={
                  <VStack gap={18} mt={10} px={10}>
                    <Text variant="mediumText11">{`${t(
                      "INTERRUPTION_OCCURRED_AT"
                    )}:`}</Text>
                    <Text variant="mediumText11">{`${battingTeamName} - ${item?.interruptionAt}`}</Text>
                    <Text variant="mediumText11">{`${t("OVERS_REDUCED")} - ${
                      item?.reducedOvers
                    }`}</Text>
                    <HStack gap={12} justifyContent="flex-end" py={12}>
                      <DeleteButton
                        onPress={() => {
                          setSelectedDl(item);
                          setShowDeleteModal(true);
                        }}
                      />
                      <SubmitButton
                        title={t("EDIT")}
                        onPress={() => {
                          editRef.current = item;
                          setShowLostOversModal(true);
                          buttonTypeRef.current = "Edit";
                        }}
                      />
                    </HStack>
                  </VStack>
                }
              />
            ))}
          </ScrollView>
        }
        ifFalse={<EmptyDataComponent title={t("NO_INTERRUPTIONS")} />}
      />

      <View flex={0.2} pt={10}>
        <PrimaryButton
          title={t("ADD_INTERRUPTION")}
          onPress={() => {
            addDLInterruptionRef.current = true;
            buttonTypeRef.current = "Add";
            setShowConfirmation(true);
          }}
        />
        <SubmitButton
          title="Save"
          onPress={() => navigation.goBack()}
          pressableStyle={{ alignSelf: "stretch", marginTop: 30 }}
        />

        {showConfirmation && (
          <ModalComponent
            showModal={showConfirmation}
            onClose={() => {
              setShowConfirmation(false);
            }}
            onClickOk={() => {
              setShowConfirmation(false);
              setShowLostOversModal(true);
            }}
            onClickCancel={() => {
              setShowConfirmation(false);
            }}
            rightButtonTitle={"Yes"}
            contentStyle={{ width: "70%" }}
            headerTitle={t("DELAY_MATCH")}
          >
            <Text>{t("IS_THIS_A_DELAYED_MATCH")}</Text>
          </ModalComponent>
        )}

        {showDeleteModal && (
          <ModalComponent
            showModal={showDeleteModal}
            onClose={() => {
              setShowDeleteModal(false);
            }}
            onClickOk={() => {
              onClickDelete();
            }}
            onClickCancel={() => {
              setShowDeleteModal(false);
            }}
            rightButtonTitle={t("YES")}
            contentStyle={{ width: "70%" }}
            headerTitle={t("CONFIRM_DELETE")}
          >
            <Text>{t("ARE_YOU_SURE_TO_DELETE_THE_DL")}</Text>
          </ModalComponent>
        )}

        {showLostOversModal && (
          <LostOversModal
            onClose={() => {
              setShowLostOversModal(false);
            }}
            onClickOk={({ overs, balls }) =>
              onClickSaveDlInterruptions({
                selectedOver: overs,
                selectedBalls: balls,
              })
            }
            showModal={showLostOversModal}
            value={
              addDLInterruptionRef.current
                ? undefined
                : {
                    id: editRef.current?.reducedOvers,
                    value: editRef.current?.reducedOvers,
                  }
            }
            inningsNumber={inningsNumber}
          />
        )}
      </View>
    </View>
  );
};

export default DLInterruptionsScreen;

const convertBallsToOvers = ({
  balls,
  ballsPerOver = 6,
}: {
  balls: number;
  ballsPerOver?: number;
}): string => {
  const overs = Math.floor(balls / ballsPerOver);
  const remainingBalls = balls % ballsPerOver;
  return `${overs}.${remainingBalls}`;
};
