import { HStack, Pressable, Text, View, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DimensionValue } from "react-native";
import { useSelector } from "react-redux";
import { CricketController } from "../../../controllers/CricketController";
import { CountExtraBallsType } from "../../../interfaces/commonInterfaces";
import { BallDetails } from "../../../interfaces/ScoringInterface";
import { AppStackParamList } from "../../../routes/AppStack";
import {
  getActionsData,
  getAllInningsData,
  getCurrentInningNumber,
  getIsConnected,
  getIsUndoClicked,
  getLiveMatchDetails,
  getSelectedFixtureDetails,
  getShowBowlerRunup,
} from "../../../store/selector";
import {
  setActionsData,
  setShowBowlerRunup,
} from "../../../store/slices/actionsSlice";
import { ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../../utils/actionsBeforeBallUtils";
import {
  getInningsData,
  getSelectedMatchActions,
  rememberActionsHandler,
} from "../../../utils/common";
import { eliminateCountBalls } from "../../../utils/cricketUtils";
import {
  glDispatch,
  useGlSelector,
} from "../../../utils/perf-improvement/gl-redux/gl-redux";
import {
  BOWLER_RUNUP_STARTED,
  PITCH_MAP_DIRECTIONS,
  WAGON_WHEEL_DIRECTIONS,
} from "../../../utils/strings";
import { ConditionalRender } from "../../ConditionalRender";
import { InfoModal } from "../../InfoModal";
import ModalComponent from "../../ModalComponent";
import { UndoButton } from "../../UndoButton";
import { ballTypes } from "../ScoringPanel.helpers";
import { checkIgnoreExtrasFlag } from "./BallTypesPanel.helpers";
import {
  OpenBoundaryPopupProps,
  RenderItemProps,
} from "./BallTypesPanel.interfaces";
import { ByesBottomSheet } from "./ByesBottomSheet";
import { LegByesBottomSheet } from "./LegByesBottomSheet";
import { NoBallsBottomSheet } from "./NoBallsBottomSheet";
import { PenaltiesBottomSheet } from "./PenaltiesBottomSheet";
import { WidesBottomSheet } from "./WidesBottomSheet";

export const BallTypesPanel = () => {
  const { t } = useTranslation();

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const actionsData = useGlSelector(getActionsData);
  const isUndoClicked = useGlSelector(getIsUndoClicked);
  const isLoading = useGlSelector(
    (state: ReducerState) => state.continueScoring.meta.isLoading
  );
  const cricketController = new CricketController();
  const currentRunningOver = useGlSelector(
    (state: ReducerState) => state.continueScoring.currentRunningOver
  );
  const noballRuns = Number(actionsData?.noballRuns ?? 1);

  const isConnected = useSelector(getIsConnected);
  const inningsNumber = useGlSelector(getCurrentInningNumber);
  const allInningsData = useGlSelector(getAllInningsData);
  const matchData = useGlSelector(getLiveMatchDetails);
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
  const showBowlerRunup = useGlSelector(getShowBowlerRunup);
  const [showNointernetModal, setShowNoInternetModal] = useState(false);

  const currentOver = getInningsData({
    currentInningNumber: inningsNumber,
    allInningsData,
  });

  const [openWidesBottomSheet, setOpenWidesBottomSheet] = useState(false);
  const [openNoBallsBottomSheet, setOpenNoBallsBottomSheet] = useState(false);
  const [openByesBottomSheet, setOpenByesBottomSheet] = useState(false);
  const [openLegByesBottomSheet, setOpenLegByesBottomSheet] = useState(false);
  const [openPenaltiesBottomSheet, setOpenPenaltiesBottomSheet] =
    useState(false);
  const [openBoundaryPopup, setOpenBoundaryPopup] =
    useState<OpenBoundaryPopupProps>({
      show: false,
      data: undefined,
    });

  /**
   * The dependencies `isUndoClicked`& `isLoading` are mandatory
   * for the correct refresh of `UndoButton` & `WicketButton` components' disabled/enabled state
   * since they are served as component under `render`, not as standalone texts
   */
  const ballTypesData = useMemo(() => ballTypes(), [isUndoClicked, isLoading]);

  const noBallExtrasFlag =
    (actionsData?.ignoreExtrasGoodBallType === CountExtraBallsType.NoBall ||
      actionsData?.ignoreExtrasGoodBallType === CountExtraBallsType.Both) &&
    checkIgnoreExtrasFlag({
      currentOver: Math.floor(Number(currentOver?.overs)) + 1,
      ignoreExtrasLastOvers: actionsData?.ignoreNoBallsLastOvers ?? 0,
      totalOvers: matchData?.overs ?? 0,
    });

  const wideExtrasFlag =
    (actionsData?.ignoreExtrasGoodBallType === CountExtraBallsType.Wide ||
      actionsData?.ignoreExtrasGoodBallType === CountExtraBallsType.Both) &&
    checkIgnoreExtrasFlag({
      currentOver: Math.floor(Number(currentOver?.overs)) + 1,
      ignoreExtrasLastOvers: actionsData?.ignoreWidesLastOvers ?? 0,
      totalOvers: matchData?.overs ?? 0,
    });

  const changeWideAndNoBallAsGoodBallStateHandler = async () => {
    // const [res1, res2, localStorageActionsData] = await Promise.all([
    //   rememberActionsHandler({
    //     key: "wideAsGoodBall",
    //     value: wideExtrasFlag,
    //     matchId: selectedFixtureDetails?.matchId,
    //   }),
    //   rememberActionsHandler({
    //     key: "noBallAsGoodBall",
    //     value: noBallExtrasFlag,
    //     matchId: selectedFixtureDetails?.matchId,
    //   }),
    //   getSelectedMatchActions(selectedFixtureDetails?.matchId),
    // ]);

    rememberActionsHandler({
      key: "wideAsGoodBall",
      value: wideExtrasFlag,
      matchId: selectedFixtureDetails?.matchId,
    });

    rememberActionsHandler({
      key: "noBallAsGoodBall",
      value: noBallExtrasFlag,
      matchId: selectedFixtureDetails?.matchId,
    });

    const localStorageActionsData = getSelectedMatchActions(
      selectedFixtureDetails?.matchId
    );

    glDispatch(setActionsData(localStorageActionsData));
  };

  const onClickSaveBall = async ({ ballType, runs, isFour, isSix }: BallDetails) => {
   
    
    // isConnected && dispatch(setSaveBallInServerLoading(true));
    glDispatch(setShowBowlerRunup(true));
    if (!isConnected && eliminateCountBalls(currentRunningOver)?.length === 0) {
      setShowNoInternetModal(true);
    }
    const data = {
      ballType,
      runs,
      isFour,
      isSix,
    };

    if (ballType === "Wide" || ballType === "Good Wide" || ballType === "Bye") {
      await cricketController.createBall({
        ballType,
        runs,
        isFour,
        isSix,
      });
    } else {
      if (actionsData?.enablePitchMap) {
        addActionsBeforeBallSave(ACTION_LOGS.PITCHMAP_OPENED);
        navigation.navigate(PITCH_MAP_DIRECTIONS, {
          data,
        });
      } else if (actionsData?.enableDirections) {
        addActionsBeforeBallSave(ACTION_LOGS.WAGON_WHEEL_OPENED);
        navigation.navigate(WAGON_WHEEL_DIRECTIONS, {
          data,
        });
      } else {
         console.log("ballType else",ballType);
        await cricketController.createBall({
          ballType,
          runs,
          isFour,
          isSix,
        });
      }
    }
  };

  const renderItem = useCallback(
    ({
      item,
      index,
      columns = 4,
      disableBorderBottom = false,
    }: RenderItemProps) => {
      const isLastInRow = (index + 1) % columns === 0;
      const width = `${100 / columns}%`;

      return (
        <Pressable
          key={index}
          alignItems="center"
          justifyContent="center"
          borderRightWidth={isLastInRow ? 0 : 1}
          borderBottomWidth={disableBorderBottom ? 0 : 1}
          borderColor={newDesignColors.borderColor}
          disabled={isUndoClicked || isLoading}
          opacity={isUndoClicked || isLoading ? 0.5 : 1}
          flexBasis={width as DimensionValue}
          h={"33%"}
          onPress={() => {
            if (columns === 4 && item?.label !== "") {
              addActionsBeforeBallSave(ACTION_LOGS.RUNS_CLICK(item?.label));
            }
            if (item?.onPress) item?.onPress();
            else item?.ballObject && onClickSaveBall(item?.ballObject);
          }}
        >
          {item?.label !== "" && <Text variant="cardText1">{item?.label}</Text>}
          {item?.subLabel && (
            <Text variant="cardText1Gray">{item?.subLabel}</Text>
          )}
          {item?.render}
        </Pressable>
      );
    },
    [isUndoClicked, isLoading, actionsData, currentRunningOver, isConnected]
  );

  const captureBallRunup = useMemo(
    () => actionsData?.enableCaptureBallRunup,
    [actionsData?.enableCaptureBallRunup]
  );

  const extraBallsTypesData = useMemo(
    () => [
      {
        label: "Wide",
        onPress: () => {
          addActionsBeforeBallSave(ACTION_LOGS.OPEN_WIDES_MODAL);
          setOpenWidesBottomSheet(true);
        },
      },
      {
        label: "NB",
        onPress: () => {
          addActionsBeforeBallSave(ACTION_LOGS.OPEN_NOBALL_MODAL);
          setOpenNoBallsBottomSheet(true);
        },
      },
      {
        label: "Byes",
        onPress: () => {
          addActionsBeforeBallSave(ACTION_LOGS.OPEN_BYES_MODAL);
          setOpenByesBottomSheet(true);
        },
      },
      {
        label: "LB",
        onPress: () => {
          addActionsBeforeBallSave(ACTION_LOGS.OPEN_LEG_BYES_MODAL);
          setOpenLegByesBottomSheet(true);
        },
      },
      {
        label: "Penalties",
        onPress: () => {
          addActionsBeforeBallSave(ACTION_LOGS.OPEN_PENALTY_MODAL);
          setOpenPenaltiesBottomSheet(true);
        },
      },
    ],
    []
  );

  const closeBoundaryPopupHandler = useCallback(() => {
    setOpenBoundaryPopup((prev) => ({ ...prev, show: false, data: undefined }));
  }, []);

  const isNotABoundaryHandler = useCallback(async () => {
    if (openBoundaryPopup?.data) {
      onClickSaveBall({
        ...openBoundaryPopup?.data,
        runs: Number(openBoundaryPopup?.data?.runs),
        isFour: false,
        isSix: false,
      });
      closeBoundaryPopupHandler();
    }
  }, [openBoundaryPopup]);

  const isBoundaryHandler = useCallback(async () => {
    if (openBoundaryPopup?.data) {
      onClickSaveBall({
        ...openBoundaryPopup?.data,
        runs: Number(openBoundaryPopup?.data?.runs),
        isFour:
          Number(openBoundaryPopup?.data?.runs ?? 0) - noballRuns >= 4 &&
          Number(openBoundaryPopup?.data?.runs ?? 0) - noballRuns < 6,
        isSix: Number(openBoundaryPopup?.data?.runs) - noballRuns >= 6,
      });
      closeBoundaryPopupHandler();
    }
  }, [openBoundaryPopup]);

  const closeNoInternetModalHandler = useCallback(() => {
    setShowNoInternetModal(false);
  }, []);

  const onPressBowlerRunupStartedHandler = async () => {
    if (!isConnected && eliminateCountBalls(currentRunningOver)?.length === 0) {
      setShowNoInternetModal(true);
    }
    await cricketController.createBall({
      ballType: "Bowler Run-up Start",
      runs: 0,
      isFour: false,
      isSix: false,
    });
    glDispatch(setShowBowlerRunup(false));
  };

  useEffect(() => {
    changeWideAndNoBallAsGoodBallStateHandler();
  }, [wideExtrasFlag, noBallExtrasFlag]);

  // useEffect(() => {
  //   return () => {
  //     dispatch(setShowBowlerRunup(true)); // Commented because unable to continue first innings in 2X Series format
  //   };
  // }, []);

  return (
    <VStack flex={1}>
      <ConditionalRender
        condition={!!showBowlerRunup && !!captureBallRunup}
        ifTrue={
          <HStack flex={1}>
            <Pressable
              flex={1}
              alignItems="center"
              justifyContent="center"
              onPress={onPressBowlerRunupStartedHandler}
              borderRightWidth={1}
              borderColor={newDesignColors.borderColor}
              disabled={isUndoClicked || isLoading}
              opacity={isUndoClicked || isLoading ? 0.5 : 1}
            >
              <Text variant="cardText">{BOWLER_RUNUP_STARTED}</Text>
            </Pressable>
            <View flex={0.25}>
              <UndoButton />
            </View>
          </HStack>
        }
        ifFalse={
          <View flex={1} flexDirection="row" flexWrap="wrap">
            {ballTypesData?.map((item, index) =>
              renderItem({ item, index, columns: 4 })
            )}
            {extraBallsTypesData?.map((item, index) =>
              renderItem({ item, index, columns: 5, disableBorderBottom: true })
            )}
          </View>
        }
      />

      <WidesBottomSheet
        isOpen={openWidesBottomSheet}
        onClose={() => setOpenWidesBottomSheet(false)}
        callback={(data) => {
          addActionsBeforeBallSave(
            ACTION_LOGS.SAVE_WIDES(
              `Wides Save ${data?.ballType} ${data?.runs} runs`
            )
          );
          onClickSaveBall(data);
        }}
      />
      <NoBallsBottomSheet
        isOpen={openNoBallsBottomSheet}
        onClose={() => setOpenNoBallsBottomSheet(false)}
        callback={(data) => {
          console.log("NoBallsBottomSheet data",data);
          
          addActionsBeforeBallSave(
            ACTION_LOGS.SAVE_NOBALL(
              `NoBall Save ${data?.ballType} ${data?.runs} runs`
            )
          );
          if (
            data?.runs - (actionsData?.noballRuns ?? 0) >= 4 &&
            [
              "No Ball",
              "Good No Ball",
              "No Ball of Bat",
              "Good No Ball of Bat",
            ]?.includes(data?.ballType)
          )
            setOpenBoundaryPopup({ show: true, data });
          else onClickSaveBall(data);
        }}
      />
      <ByesBottomSheet
        isOpen={openByesBottomSheet}
        onClose={() => setOpenByesBottomSheet(false)}
        callback={(data) => {
          addActionsBeforeBallSave(ACTION_LOGS.SAVE_BYES(data?.runs));
          onClickSaveBall(data);
        }}
      />
      <LegByesBottomSheet
        isOpen={openLegByesBottomSheet}
        onClose={() => setOpenLegByesBottomSheet(false)}
        callback={(data) => {
          addActionsBeforeBallSave(ACTION_LOGS.SAVE_LEG_BYES(data?.runs));
          onClickSaveBall(data);
        }}
      />
      <PenaltiesBottomSheet
        isOpen={openPenaltiesBottomSheet}
        onClose={() => setOpenPenaltiesBottomSheet(false)}
        callback={(data) => {
          addActionsBeforeBallSave(
            ACTION_LOGS.SAVE_PENALTY(`${data?.ballType} ${data?.runs} runs`)
          );
          if (
            (data?.runs == 4 || data?.runs == 6) &&
            data?.ballType == "Good Ball"
          )
            setOpenBoundaryPopup({ show: true, data });
          else onClickSaveBall(data);
        }}
      />
      {openBoundaryPopup?.show && (
        <ModalComponent
          showModal={openBoundaryPopup?.show}
          onClose={() => {}}
          rightButtonTitle="Yes"
          leftButtonTitle="No"
          headerTitle="Boundary"
          hideCloseIcon={true}
          onClickCancel={isNotABoundaryHandler}
          onClickOk={isBoundaryHandler}
          contentStyle={{ width: "60%" }}
        >
          <Text>Is this Boundary?</Text>
        </ModalComponent>
      )}
      {showNointernetModal && (
        <InfoModal
          showModal={showNointernetModal}
          description={
            "There seems to be an issue with your internet Connection. \n\nDon't worry, You can continue scoring. Your scores will be updated once connectivity is restored"
          }
          headerTitle={t("NO_INTERNET_CONNECTION")}
          onClickCancel={closeNoInternetModalHandler}
          onClickOk={closeNoInternetModalHandler}
          onClose={closeNoInternetModalHandler}
          rightButtonTitle="OK"
        />
      )}
    </VStack>
  );
};
