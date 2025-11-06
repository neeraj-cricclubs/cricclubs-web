import { useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useState,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { getLiveMatchInfoThunk } from "../api/thunks/continueScoringThunk";
import { saveLiveMatchInfoThunk } from "../api/thunks/TossThunk";
import {
  getAllInningsData,
  getCurrentInningNumber,
  getLiveMatchDetails,
  getSelectedFixtureDetails,
} from "../store/selector";
import { AppDispatch } from "../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { getNumbersStartWith } from "../utils/commentUtils";
import { getInningsData } from "../utils/common";
import { ConditionalRender } from "./ConditionalRender";
import { SelectModalComponent } from "./SelectModalComponent";
import { glDispatch, glUnwrapResult, useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

interface ChangeMaxOversComponentProps {
  setIsLoaded: (data: boolean) => void;
}

export const ChangeMaxOversComponent = forwardRef(
  ({ setIsLoaded }: ChangeMaxOversComponentProps, ref) => {
    const dispatch = useDispatch<AppDispatch>();
    const navigation = useNavigation();
    const [openChangeMaxOversModal, setOpenChangeMaxOversModal] =
      useState(false);
    const selectedClubData = useGlSelector(getSelectedFixtureDetails);
    const matchData = useGlSelector(getLiveMatchDetails);
    const inningsNumber = useGlSelector(getCurrentInningNumber);
    const allInningsData = useGlSelector(getAllInningsData);

    const currentOver = getInningsData({
      currentInningNumber: inningsNumber,
      allInningsData,
    });

    const onChangeMaxOversConfirmHandler = useCallback(
      async (value) => {
        setIsLoaded(true);
        addActionsBeforeBallSave(
          ACTION_LOGS.SAVE_MAX_OVERS(value?.value?.toString())
        );
        const matchId = selectedClubData?.matchId ?? 0;
        const response = glUnwrapResult(
          await glDispatch(
            saveLiveMatchInfoThunk({
              clubId: selectedClubData?.clubId ?? 0,
              matchId,
              data: {
                matchID: matchId,
                overs: value?.value?.toString(),
              },
            })
          )
        );
        if (response?.responseState) {
          setOpenChangeMaxOversModal(false);
          await glDispatch(
            getLiveMatchInfoThunk({
              clubId: selectedClubData?.clubId ?? 0,
              matchId: selectedClubData?.matchId ?? 0,
            })
          );
          navigation.goBack();
        }
        setIsLoaded(false);
      },
      [matchData, selectedClubData]
    );

    const changeMaxOversModalCloseHandler = useCallback(() => {
      setOpenChangeMaxOversModal(false);
    }, []);

    useImperativeHandle(
      ref,
      () => {
        return {
          openModal: () => {
            setOpenChangeMaxOversModal(true);
          },
        };
      },
      []
    );

    return (
      <ConditionalRender
        condition={openChangeMaxOversModal}
        ifTrue={
          <SelectModalComponent
            data={getNumbersStartWith({
              startWith: Math.floor(Number(currentOver?.overs)),
              length: 100,
            })}
            showModal={openChangeMaxOversModal}
            onClickCancel={() => {
              addActionsBeforeBallSave(ACTION_LOGS.CANCEL_MAX_OVERS);
              changeMaxOversModalCloseHandler();
            }}
            headerTitle={t("CHANGE_MAX_OVERS")}
            onClickOk={onChangeMaxOversConfirmHandler}
            value={undefined}
            onClose={changeMaxOversModalCloseHandler}
            contentStyle={{ maxHeight: "45%", width: "70%" }}
          />
        }
        ifFalse={<></>}
      />
    );
  }
);
