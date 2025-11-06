import { Text } from "@gluestack-ui/themed";
import React from "react";
import { newDesignColors } from "../../styles/colors";
import ModalComponent from "../ModalComponent";
import { DeleteModalProps } from "./DeleteModal.interface";

export const DeleteModal = (props: DeleteModalProps) => {
  return (
    <ModalComponent
      headerTitle="Warning"
      submitButtonProps={{
        pressableStyle: {
          flex: 1,
          backgroundColor: newDesignColors.red,
          borderColor: newDesignColors.red,
        },
      }}
      rightButtonVariant="mediumText12Red"
      rightButtonTitle="Delete"
      {...props}
    >
      <Text variant="textSmallGray">{props?.description}</Text>
    </ModalComponent>
  );
};
