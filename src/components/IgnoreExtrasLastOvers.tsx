import { useNavigation } from "@react-navigation/native";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useState,
} from "react";
import { ExtraBallsTypes } from "../interfaces/commonInterfaces";
import { IdValue } from "../interfaces/ScoringInterface";
import {
  getActionsData,
  getLiveMatchDetails,
  getSelectedFixtureDetails,
} from "../store/selector";
import { setActionsData } from "../store/slices/actionsSlice";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { getNumbersData } from "../utils/commentUtils";
import {
  getSelectedMatchActions,
  rememberActionsHandler,
} from "../utils/common";
import {
  glDispatch,
  useGlSelector,
} from "../utils/perf-improvement/gl-redux/gl-redux";
import { ConditionalRender } from "./ConditionalRender";
import { SelectModalComponent } from "./SelectModalComponent";

export const IgnoreExtrasLastOvers = forwardRef(
  ({ type = "Wide" }: { type: ExtraBallsTypes }, ref) => {
    const ballType = type === "Wide" ? "Wides" : "NoBalls";
    const navigation = useNavigation();
    const matchData = useGlSelector(getLiveMatchDetails);
    const actionsData = useGlSelector(getActionsData);
    const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
    const [openIgnoreExtrasLastOversModal, setIgnoreExtrasLastOversModal] =
      useState(false);

    const IgnoreExtrasLastOversModalCloseHandler = useCallback(() => {
      setIgnoreExtrasLastOversModal(false);
    }, []);

    const onChangeIgnoreExtrasLastOversConfirmHandler = useCallback(
      async (value: IdValue) => {
        addActionsBeforeBallSave(
          ACTION_LOGS.SAVE_IGNORE_LAST_OVERS(String(value?.value), ballType)
        );
        rememberActionsHandler({
          key: `ignore${ballType}LastOvers`,
          value: value?.value,
          matchId: selectedFixtureDetails?.matchId,
        });

        const localStorageActionsData = getSelectedMatchActions(
          selectedFixtureDetails?.matchId
        );

        glDispatch(setActionsData(localStorageActionsData));
        navigation.goBack();
      },
      [ballType, selectedFixtureDetails]
    );

    useImperativeHandle(
      ref,
      () => {
        return {
          openModal: () => {
            setIgnoreExtrasLastOversModal(true);
          },
        };
      },
      []
    );

    return (
      <ConditionalRender
        condition={openIgnoreExtrasLastOversModal}
        ifTrue={
          <SelectModalComponent
            data={getNumbersData(matchData?.overs ?? 1)}
            showModal={openIgnoreExtrasLastOversModal}
            onClickCancel={IgnoreExtrasLastOversModalCloseHandler}
            headerTitle={`Ignore ${ballType} as good ball for last Overs`}
            onClickOk={onChangeIgnoreExtrasLastOversConfirmHandler}
            value={{
              value: actionsData?.[`ignore${ballType}LastOvers`],
              id: String(actionsData?.[`ignore${ballType}LastOvers`]),
            }}
            onClose={IgnoreExtrasLastOversModalCloseHandler}
          />
        }
        ifFalse={<></>}
      />
    );
  }
);
