import { Text, View } from "@gluestack-ui/themed";
import React, { useEffect, useRef, useState } from "react";
import { getBallsThunk } from "../api/thunks/continueScoringThunk";
import { CricketController } from "../controllers/CricketController";
import { OfflineController } from "../controllers/OfflineController";
import { BallObject } from "../interfaces/ScoringInterface";
import {
  getActionsBeforeBall,
  getSelectedFixtureDetails,
} from "../store/selector";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { triggerForceUpdateForCreateBall } from "../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import {
  glDispatch,
  useGlSelector,
} from "../utils/perf-improvement/gl-redux/gl-redux";
import { rcc } from "../utils/perf-improvement/useRenderCounter";
import { useSelectiveForceUpdate } from "../utils/perf-improvement/useSelectiveForceUpdate";
import LoaderComponent from "./LoaderComponent";
import ModalComponent from "./ModalComponent";

export const UnSavedBallsModalComponent = () => {
  useSelectiveForceUpdate(rcc.scoring.unsavedBallsModal);
  const offlineController = new OfflineController();
  const cricketController = new CricketController();

  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
  const actionsBeforeBall = useGlSelector(getActionsBeforeBall);

  // const netInfo = useSelector(getNetInfoSlice);

  const [openUnSavedBallsModal, setOpenUnSavedBallsModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const unSavedBallsFromLocalStorage = useRef<BallObject[]>();

  const unSavedBallsModalCloseHandler = async () => {
    addActionsBeforeBallSave(ACTION_LOGS.CANCEL_OFFLINE_BALLS);
    setOpenUnSavedBallsModal(false);
    setLoading(true);
    const clientIds = unSavedBallsFromLocalStorage.current?.map(
      (item) => item?.clientId
    );
    await offlineController.deleteUnSavedBalls(clientIds);
    cricketController.calculateCurrentInningsData();
    cricketController.getClientIdFromBallsData();
    setTimeout(() => setLoading(false), 500);
  };

  const onClickunSavedBallsConfirmHandler = async () => {
    setOpenUnSavedBallsModal(false);
    setLoading(true);

    unSavedBallsFromLocalStorage.current?.[
      unSavedBallsFromLocalStorage.current?.length - 1
    ]?.actionsBeforeBall?.push(
      ...(actionsBeforeBall ?? []),
      ACTION_LOGS.SAVE_OFFLINE_BALLS
    );

    await cricketController.saveBallsInSever(
      unSavedBallsFromLocalStorage.current ?? []
    );

    await glDispatch(
      getBallsThunk({
        clubId: selectedFixtureDetails?.clubId ?? 0,
        matchId: selectedFixtureDetails?.matchId ?? 0,
      })
    );

    cricketController.calculateCurrentInningsData();
    cricketController.getClientIdFromBallsData();
    setLoading(false);
    triggerForceUpdateForCreateBall();
  };

  const getUnSavedBallsFromLocalStorage = async () => {
    // if (netInfo) {

    setLoading(true);

    const deletedBalls = offlineController.getDeletedBalls();

    if (deletedBalls?.length) {
      cricketController.deleteBall(undefined, undefined, deletedBalls);
    }

    const [savedBalls, unSavedBalls, isServerAhead] = await Promise.all([
      offlineController.getSavedBalls(),
      offlineController.getUnSavedBalls(),
      offlineController.checkIsServerAhead(),
    ]);

    if (unSavedBalls?.length > 0) {
      addActionsBeforeBallSave(ACTION_LOGS.MODAL_OPENED_UNSAVED_BALLS_MODAL);
      // dispatch(setBallsData(savedBalls));
      unSavedBallsFromLocalStorage.current = unSavedBalls;
      setOpenUnSavedBallsModal(true);
    }

    setLoading(false);

    // }
  };

  useEffect(() => {
    getUnSavedBallsFromLocalStorage();
  }, []);

  return (
    <>
      {loading && (
        <View
          position="absolute"
          zIndex={100}
          flex={1}
          bg={"$white"}
          w={"100%"}
          h={"100%"}
        >
          <LoaderComponent />
        </View>
      )}
      <ModalComponent
        showModal={openUnSavedBallsModal}
        onClickCancel={unSavedBallsModalCloseHandler}
        onClose={() => {}}
        contentStyle={{ width: "70%" }}
        leftButtonTitle="No"
        rightButtonTitle="Yes"
        onClickOk={onClickunSavedBallsConfirmHandler}
        headerTitle="Save Local Balls"
        hideCloseIcon={true}
      >
        <Text>{`There are some unsaved balls in your local, Do you want to save to server?`}</Text>
      </ModalComponent>
    </>
  );
};
