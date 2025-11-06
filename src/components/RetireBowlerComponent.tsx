import { useNavigation } from "@react-navigation/native";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { CricketController } from "../controllers/CricketController";
import {
  getActionsData,
  getBowlerData,
  getShowBowlerRunup,
} from "../store/selector";
import {
  setBowler,
  setIsBowlerRetired,
} from "../store/slices/continueScoringSlice";
import { dispatch } from "../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { ConditionalRender } from "./ConditionalRender";
import { HtmlEntitiesText } from "./HtmlEntitiesText";
import ModalComponent from "./ModalComponent";
import { glDispatch, useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

export const RetireBowlerComponent = forwardRef(({}, ref) => {
  const navigation = useNavigation();
  const [openRetireBowlerModal, setOpenRetireBowlerModal] = useState(false);
  const bowlerDetails = useGlSelector(getBowlerData);
  const actionsData = useGlSelector(getActionsData);
  const showBowlerRunup = useGlSelector(getShowBowlerRunup);
  const cricketController = new CricketController();

  const retireBowlerModalCloseHandler = useCallback(() => {
    setOpenRetireBowlerModal(false);
    navigation.goBack();
  }, []);

  const onClickSaveHandler = useCallback(async () => {
    if (actionsData?.enableCaptureBallRunup && !showBowlerRunup) {
      await cricketController.createBall({
        ballType: "Bowler Run-up Stop",
        runs: 0,
        isFour: false,
        isSix: false,
      });
    }

    addActionsBeforeBallSave(ACTION_LOGS.SAVE_RETIRE_BOWLER);
    retireBowlerModalCloseHandler();
    glDispatch(setIsBowlerRetired(true));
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
  }, []);

  useImperativeHandle(
    ref,
    () => {
      return {
        openModal: () => {
          setOpenRetireBowlerModal(true);
        },
      };
    },
    []
  );

  return (
    <ConditionalRender
      condition={openRetireBowlerModal}
      ifTrue={
        <ModalComponent
          showModal={openRetireBowlerModal}
          onClickCancel={() => {
            addActionsBeforeBallSave(ACTION_LOGS.CANCEL_RETIRE_BOWLER);

            retireBowlerModalCloseHandler();
          }}
          onClickOk={onClickSaveHandler}
          onClose={() => setOpenRetireBowlerModal(false)}
          headerTitle="Retire Bowler"
        >
          <HtmlEntitiesText
            text={`Do you want to retire '${bowlerDetails?.name}'`}
            variant="textSmallGray"
          />
        </ModalComponent>
      }
      ifFalse={<></>}
    />
  );
});
