import { Text } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setError,
  setErrorTitle,
  setIsErrorModalOpen,
} from "../store/slices/errorSlice";
import { ReducerState } from "../store/store";
import { SCORER_CHANGED } from "../utils/strings";
import ModalComponent from "./ModalComponent";

export const ErrorComponent = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const error = useSelector((state: ReducerState) => state.error?.error);
  const errorTitle = useSelector(
    (state: ReducerState) => state.error?.errorTitle
  );
  const showErrorModal = useSelector(
    (state: ReducerState) => state.error?.isErrorModalOpen
  );

  console.log("ErrorComponent", error, errorTitle, showErrorModal);

  return (
    showErrorModal && (
      <ModalComponent
        showModal={showErrorModal}
        onClose={() => {}}
        onClickCancel={() => {}}
        onClickOk={() => {
          dispatch(setError(""));
          dispatch(setErrorTitle(t("ERROR")));
          dispatch(setIsErrorModalOpen(false));
          if (errorTitle === SCORER_CHANGED) {
            navigation.navigate("liveScoringScreen", {
              type: "scoring",
            });
          }
        }}
        hideCloseIcon={true}
        disableCancelButton={true}
        contentStyle={{ width: "70%" }}
        headerTitle={errorTitle}
        rightButtonTitle="Ok"
      >
        <Text textAlign="center">{error}</Text>
      </ModalComponent>
    )
  );
};
