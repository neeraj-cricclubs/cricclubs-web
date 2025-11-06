import {
  Modal,
  ModalBackdrop,
  ModalBody,
  ModalContent,
  ModalFooter,
  Pressable,
  Text,
  View,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { ReactNode } from "react";
import {
  Platform,
  Modal as RNModal,
  ScrollView,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from "react-native";
import CloseIcon from "../../assets/svgs/closeIcon.svg";
import { TextVariants } from "../../config/variants";
import { newDesignColors } from "../styles/colors";
import { CancelButton } from "./CancelButton";
import { CustomButtonProps } from "./CustomButton";
import { VoidFunction } from "./ModalWithRadioButton";
import { SubmitButton } from "./SubmitButton";

export interface ModalComponentProps {
  showModal: boolean;
  children: ReactNode;
  bodyStyle?: ViewStyle;
  headerTitle?: string;
  onClose?: VoidFunction;
  footerStyle?: ViewStyle;
  disableFooter?: boolean;
  onClickOk?: VoidFunction;
  contentStyle?: ViewStyle;
  leftButtonTitle?: string;
  rightButtonTitle?: string;
  cancelButtonProps?: Omit<CustomButtonProps, "title" | "onPress">;
  submitButtonProps?: Omit<CustomButtonProps, "title" | "onPress">;
  hideCloseIcon?: boolean;
  headerTitleStyle?: ViewStyle;
  onClickCancel?: VoidFunction;
  disableCancelButton?: boolean;
  rightButtonVariant?: TextVariants;
  leftButtonVariant?: TextVariants;
  headerTitleTextVariant?: TextVariants;
  headerTitleTextStyle?: TextStyle;
  renderBelowModalFooter?: ReactNode;
}

const NativeModalComponent = ({
  children,
  bodyStyle,
  showModal,
  headerTitle,
  footerStyle,
  contentStyle,
  headerTitleStyle,
  onClose = () => {},
  onClickOk = () => {},
  disableFooter = false,
  disableCancelButton = false,
  leftButtonTitle = t("CANCEL"),
  rightButtonTitle = t("SAVE_CAMEL_CASE"),
  cancelButtonProps = {},
  submitButtonProps = {},
  hideCloseIcon = false,
  onClickCancel = () => {},
  rightButtonVariant = "semiBoldText11White",
  leftButtonVariant = "semiBoldText11Grey1",
  headerTitleTextStyle,
  headerTitleTextVariant = "boldTextBlack",
  renderBelowModalFooter,
}: ModalComponentProps) => (
  <RNModal
    visible={showModal}
    transparent
    animationType="fade"
    onRequestClose={onClose}
  >
    <Pressable style={styles.backdropWrapper} onPress={onClose}>
      <View style={styles.backdrop} />
    </Pressable>
    <View style={styles.centeredView}>
      <View style={[styles.modalContainer, contentStyle]}>
        {!hideCloseIcon && (
          <Pressable
            position="absolute"
            top={10}
            right={10}
            zIndex={999}
            onPress={onClose}
          >
            <CloseIcon />
          </Pressable>
        )}

        {headerTitle && (
          <View
            h={60}
            w={"100%"}
            bg={newDesignColors.white}
            justifyContent="center"
            alignItems="center"
            style={headerTitleStyle}
          >
            <Text
              variant={headerTitleTextVariant}
              style={headerTitleTextStyle}
              numberOfLines={2}
              textAlign="center"
            >
              {headerTitle}
            </Text>
          </View>
        )}

        <ScrollView
          contentContainerStyle={[
            styles.body,
            bodyStyle,
            // headerTitle && { marginTop: 10 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>

        {!disableFooter && (
          <View style={[styles.footer, footerStyle]}>
            {!disableCancelButton && (
              <CancelButton
                title={leftButtonTitle}
                textVariant={leftButtonVariant}
                onPress={onClickCancel}
                {...cancelButtonProps}
              />
            )}
            <SubmitButton
              title={rightButtonTitle}
              onPress={onClickOk}
              textStyle={{ color: newDesignColors.white }}
              textVariant={rightButtonVariant}
              {...submitButtonProps}
            />
          </View>
        )}

        {renderBelowModalFooter}
      </View>
    </View>
  </RNModal>
);

const GluestackModalComponent = ({
  children,
  bodyStyle,
  showModal,
  headerTitle,
  footerStyle,
  contentStyle,
  headerTitleStyle,
  onClose = () => {},
  onClickOk = () => {},
  disableFooter = false,
  disableCancelButton = false,
  leftButtonTitle = t("CANCEL"),
  rightButtonTitle = t("SAVE_CAMEL_CASE"),
  cancelButtonProps = {},
  submitButtonProps = {},
  hideCloseIcon = false,
  onClickCancel = () => {},
  rightButtonVariant = "semiBoldText11White",
  leftButtonVariant = "semiBoldText11Grey1",
  headerTitleTextStyle,
  headerTitleTextVariant = "boldTextBlack",
  renderBelowModalFooter,
}: ModalComponentProps) => (
  <Modal isOpen={showModal} onClose={onClose} p={0} m={0}>
    <ModalBackdrop />
    <ModalContent
      w={"90%"}
      maxHeight={"80%"}
      m={0}
      px={0}
      pt={7}
      borderRadius={15}
      bg={newDesignColors.white}
      style={{ ...contentStyle }}
    >
      {!hideCloseIcon && (
        <Pressable
          top={10}
          right={10}
          zIndex={9999}
          position="absolute"
          alignSelf="flex-end"
          onPress={onClose}
        >
          <CloseIcon />
        </Pressable>
      )}
      {headerTitle && (
        <View
          h={60}
          w={"100%"}
          zIndex={9998}
          bg={newDesignColors.white}
          alignItems="center"
          position="absolute"
          justifyContent="center"
          style={{
            ...headerTitleStyle,
          }}
        >
          <Text
            mt={16}
            w={"88%"}
            variant={headerTitleTextVariant}
            textAlign="center"
            style={headerTitleTextStyle}
            numberOfLines={2}
          >
            {headerTitle}
          </Text>
        </View>
      )}
      <ModalBody
        p={0}
        m={0}
        bg={newDesignColors.white}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps={"handled"}
      >
        <View flex={1} mt={headerTitle ? 60 : 0} style={bodyStyle} px={13}>
          {children}
        </View>
      </ModalBody>
      {!disableFooter && (
        <ModalFooter
          alignItems="center"
          gap={10}
          style={{
            ...footerStyle,
          }}
          p={15}
          bg={newDesignColors.white}
        >
          {!disableCancelButton && (
            <CancelButton
              title={leftButtonTitle}
              textVariant={leftButtonVariant}
              onPress={onClickCancel}
              {...cancelButtonProps}
            />
          )}
          <SubmitButton
            title={rightButtonTitle}
            onPress={onClickOk}
            textStyle={{ color: newDesignColors.white }}
            textVariant={rightButtonVariant}
            {...submitButtonProps}
          />
        </ModalFooter>
      )}
      {renderBelowModalFooter}
    </ModalContent>
  </Modal>
);

const ModalComponent = (props: ModalComponentProps) => {
  return Platform.OS === "android" ? (
    <NativeModalComponent {...props} />
  ) : (
    <GluestackModalComponent {...props} />
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  backdropWrapper: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "90%",
    borderRadius: 15,
    backgroundColor: newDesignColors.white,
    maxHeight: "80%",
    overflow: "hidden",
    paddingTop: 10,
    paddingBottom: 10,
  },
  body: {
    flexGrow: 1,
    paddingHorizontal: 15,
    // paddingVertical: 10,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    padding: 15,
    gap: 10,
    backgroundColor: newDesignColors.white,
  },
});

export default ModalComponent;
