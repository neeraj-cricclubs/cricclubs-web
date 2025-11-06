import {
  Modal,
  ModalBackdrop,
  ModalContent,
  ModalFooter,
  Pressable,
} from "@gluestack-ui/themed";
import React, { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ViewStyle } from "react-native";
import CloseIcon from "../../../assets/svgs/closeIcon.svg";
import { newDesignColors } from "../../styles/colors";
import CustomButton from "../CustomButton";
import { VoidFunction } from "../ModalWithRadioButton";

interface CustomModalComponentProps {
  children: ReactNode;
  showModal: boolean;
  onClose?: VoidFunction;
  disableFooter?: boolean;
  onClickOk?: VoidFunction;
  contentStyle?: ViewStyle;
  leftButtonTitle?: string;
  rightButtonTitle?: string;
  onClickCancel?: VoidFunction;
  saveButtonDisabled?: boolean;
  disableCancelButton?: boolean;
}

export const CustomModalComponent = ({
  children,
  showModal,
  contentStyle,
  saveButtonDisabled,
  onClose = () => {},
  disableFooter = true,
  onClickOk = () => {},
  leftButtonTitle,
  onClickCancel = () => {},
  disableCancelButton = false,
  rightButtonTitle,
}: CustomModalComponentProps) => {
  const { t } = useTranslation();

  const cancelText = leftButtonTitle || t("CANCEL");
  const rightButtonText = rightButtonTitle || t("SAVE_CAMEL_CASE");

  return (
    <Modal isOpen={showModal} onClose={() => onClose()}>
      <ModalBackdrop />
      <ModalContent
        position="relative"
        w={"92%"}
        p={20}
        m={0}
        bg={newDesignColors.white}
        borderRadius={15}
        style={{ ...contentStyle }}
      >
        <Pressable
          top={12}
          right={12}
          position="absolute"
          alignSelf="flex-end"
          onPress={onClose}
        >
          <CloseIcon />
        </Pressable>
        {children}
        {disableFooter && (
          <ModalFooter p={0} zIndex={-1}>
            {!disableCancelButton && (
              <CustomButton
                title={cancelText}
                pressableStyle={{
                  backgroundColor: newDesignColors.white,
                  borderColor: newDesignColors.grey1,
                  marginRight: 10,
                  flex: 1,
                }}
                textVariant="semiBoldText11Grey1"
                onPress={() => {
                  onClickCancel();
                }}
              />
            )}

            <CustomButton
              title={rightButtonText}
              disabled={saveButtonDisabled}
              textVariant="semiBoldText11White"
              pressableStyle={{ flex: 1 }}
              onPress={() => {
                onClickOk();
              }}
            />
          </ModalFooter>
        )}
      </ModalContent>
    </Modal>
  );
};
