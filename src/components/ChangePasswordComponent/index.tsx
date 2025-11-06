import { Text, useToast, VStack } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useCallback, useState } from "react";
import { resetPasswordThunk } from "../../api/thunks/loginThunk";
import { dispatch } from "../../store/store";
import { FloatingInputWithOutEditIcon } from "../FloatingInputWithOutEditIcon";
import ModalComponent from "../ModalComponent";
import { ShowToast } from "../ShowToast";

const passwordInitialValues = {
  oldPassword: "",
  newPassword: "",
  confirmNewPassword: "",
};

export const ChangePasswordComponent = ({
  openModal,
  setOpenModal,
}: {
  openModal: boolean;
  setOpenModal: (value: boolean) => void;
}) => {
  const toast = useToast();

  const [error, setError] = useState(false);
  const [password, setPassword] = useState(passwordInitialValues);

  const onClose = useCallback(() => {
    setPassword(passwordInitialValues);
    setOpenModal(false);
  }, []);

  const onClickOk = useCallback(async () => {
    if (password.newPassword !== password.confirmNewPassword) {
      setError(true);
      return;
    }

    setError(false);

    setOpenModal(false);

    const res = await unwrapResult(
      await dispatch(
        resetPasswordThunk({
          newPassword: password.newPassword,
          oldPassword: password.oldPassword,
        })
      )
    );

    setPassword(passwordInitialValues);

    if (res?.responseState) {
      ShowToast({ title: res?.data, variant: "Success", toast });
    } else {
      ShowToast({ title: res?.errorMessage, variant: "Error", toast });
    }
  }, [password]);

  return (
    openModal && (
      <ModalComponent
        onClose={onClose}
        onClickOk={onClickOk}
        onClickCancel={onClose}
        headerTitle={t("CHANGE_PASSWORD")}
        showModal={openModal}
      >
        <VStack gap={15}>
          <FloatingInputWithOutEditIcon
            label={t("OLD_PASSWORD")}
            keyboardType="visible-password"
            value={password.oldPassword}
            onChange={(value) => {
              setPassword((prev) => ({ ...prev, oldPassword: value }));
            }}
          />
          <FloatingInputWithOutEditIcon
            label={t("NEW_PASSWORD")}
            value={password.newPassword}
            type={"password"}
            onChange={(value) => {
              setPassword((prev) => ({ ...prev, newPassword: value }));
            }}
          />
          <FloatingInputWithOutEditIcon
            label={t("CONFIRM_NEW_PASSWORD")}
            value={password.confirmNewPassword}
            type={"password"}
            onChange={(value) => {
              setPassword((prev) => ({
                ...prev,
                confirmNewPassword: value,
              }));
            }}
          />
        </VStack>

        {error && <Text color="red">{t("PLEASE_CHECK_CONFIRM_PASSWORD")}</Text>}
      </ModalComponent>
    )
  );
};
