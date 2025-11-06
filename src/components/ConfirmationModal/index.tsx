import { Text } from "@gluestack-ui/themed";
import React from "react";
import { newDesignColors } from "../../styles/colors";
import ModalComponent from "../ModalComponent";
import { ConfirmationModalProps } from "./ConfirmationModal.interface";

export const ConfirmationModal = (props: ConfirmationModalProps) => {
  return (
    <ModalComponent
      headerTitle="Warning"
      submitButtonProps={{
        pressableStyle: {
          backgroundColor: newDesignColors.red,
          borderColor: newDesignColors.red,
          flex: 1,
        },
      }}
      rightButtonVariant="mediumText12Red"
      {...props}
    >
      <Text variant="textSmallGray">{props?.description}</Text>
    </ModalComponent>
  );
};
