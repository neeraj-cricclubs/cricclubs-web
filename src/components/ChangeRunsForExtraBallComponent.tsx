import { useNavigation } from "@react-navigation/native";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { ModalRefProps } from "../interfaces/commonInterfaces";
import { IdValue } from "../interfaces/ScoringInterface";
import { getSelectedFixtureDetails } from "../store/selector";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { getNumbersData } from "../utils/commentUtils";
import { rememberActionsHandler } from "../utils/common";
import { ConditionalRender } from "./ConditionalRender";
import { SelectModalComponent } from "./SelectModalComponent";
import { useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

// Define the prop types for the component
interface ChangeRunsForExtraBallComponentProps {
  ballType?: "wide" | "noball"; // You can replace 'string' with a more specific type if applicable
}

// Define the types for the ref object

export const ChangeRunsForExtraBallComponent = forwardRef<
  ModalRefProps,
  ChangeRunsForExtraBallComponentProps
>(({ ballType = "wide" }, ref) => {
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
  const navigation = useNavigation();

  const [openChangeRunsForExtraBallModal, setOpenChangeRunsForExtraBallModal] =
    useState(false);

  const changeRunsForExtraBallModalCloseHandler = useCallback(() => {
    setOpenChangeRunsForExtraBallModal(false);
  }, []);

  const onChangeRunsForExtraBallConfirmHandler = useCallback(
    async (value: IdValue) => {
      ballType === "wide"
        ? addActionsBeforeBallSave(
            ACTION_LOGS.SAVE_CHANGE_RUNS_FOR_WIDE(Number(value?.value))
          )
        : addActionsBeforeBallSave(
            ACTION_LOGS.SAVE_CHANGE_RUNS_FOR_NOBALL(Number(value?.value))
          );
      rememberActionsHandler({
        key: ballType === "wide" ? "wideBallRuns" : "noballRuns",
        value,
        matchId: selectedFixtureDetails?.matchId,
      });
      navigation.goBack();
    },
    []
  );

  useImperativeHandle(
    ref,
    () => {
      return {
        openModal: () => {
          setOpenChangeRunsForExtraBallModal(true);
        },
      };
    },
    []
  );

  return (
    <ConditionalRender
      condition={openChangeRunsForExtraBallModal}
      ifTrue={
        <SelectModalComponent
          data={getNumbersData(10)}
          showModal={openChangeRunsForExtraBallModal}
          onClickCancel={() => {
            ballType === "wide"
              ? addActionsBeforeBallSave(
                  ACTION_LOGS.CANCEL_CHANGE_RUNS_FOR_WIDE
                )
              : addActionsBeforeBallSave(
                  ACTION_LOGS.CANCEL_CHANGE_RUNS_FOR_NOBALL
                );

            changeRunsForExtraBallModalCloseHandler();
          }}
          headerTitle={`Change Runs for ${
            ballType === "noball" ? "No Ball" : "Wide"
          }`}
          onClickOk={async (data) =>
            await onChangeRunsForExtraBallConfirmHandler(data?.id)
          }
          value={undefined}
          onClose={changeRunsForExtraBallModalCloseHandler}
          showFooterDivider={true}
        />
      }
      ifFalse={<></>}
    />
  );
});
