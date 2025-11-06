import { Text } from "@gluestack-ui/themed";
import React from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { getSkipLogin } from "../store/selector";
import { setSessionExpired } from "../store/slices/LoginSlice";
import { ReducerState } from "../store/store";
import { handleSignOut } from "../utils/common";
import ModalComponent from "./ModalComponent";

export const SessionExpirationComponent = () => {
  const { t } = useTranslation();

  const dispatch = useDispatch();

  const skipLogin = useSelector(getSkipLogin);
  const isSessionExpired = useSelector(
    (state: ReducerState) => state.login.isSessionExpired
  );

  return (
    isSessionExpired && (
      <ModalComponent
        hideCloseIcon={true}
        showModal={isSessionExpired}
        onClose={() => {
          if (skipLogin) {
            dispatch(setSessionExpired(false));
          }
        }}
        onClickCancel={() => {
          if (skipLogin) {
            dispatch(setSessionExpired(false));
          }
        }}
        onClickOk={() => {
          handleSignOut();
          dispatch(setSessionExpired(false));
        }}
        disableCancelButton={!skipLogin && true}
        rightButtonTitle={t("LOGIN")}
        contentStyle={{ width: "70%" }}
        headerTitle={skipLogin ? t("LOGIN_REQUIRED") : t("SESSION_EXPIRED")}
      >
        <Text>{t("PLEASE_LOGIN_TO_CONTINUE")}</Text>
      </ModalComponent>
    )
  );
};
