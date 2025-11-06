import { Text } from "@gluestack-ui/themed";
import React from "react";
import ModalComponent from "../ModalComponent";
import { InfoModalProps } from "./InfoModal.interfaces";

export const InfoModal = (props: InfoModalProps) => {
  return (
    <ModalComponent
      contentStyle={{ width: "76%" }}
      disableCancelButton={true}
      {...props}
    >
      <Text variant="textSmallGray">{props.description}</Text>
    </ModalComponent>
  );
};
