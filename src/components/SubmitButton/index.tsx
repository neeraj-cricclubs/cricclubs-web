import React from "react";
import { newDesignColors } from "../../styles/colors";
import CustomButton from "../CustomButton";
import { SubmitButtonProps } from "./SubmitButton.interfaces";

export const SubmitButton = ({
  title = "Save",
  onPress,
  ...props
}: SubmitButtonProps) => {
  return (
    <CustomButton
      title={title}
      onPress={onPress}
      textVariant="mediumText12Black"
      textStyle={{ color: newDesignColors.white }}
      pressableStyle={{ flex: 1 }}
      {...props}
    />
  );
};
