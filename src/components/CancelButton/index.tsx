import React from "react";
import { newDesignColors } from "../../styles/colors";
import CustomButton from "../CustomButton";
import { CancelButtonProps } from "./CancelButton.interfaces";

export const CancelButton = ({
  title = "Cancel",
  textVariant = "mediumText12Black",
  onPress,
  ...props
}: CancelButtonProps) => {
  return (
    <CustomButton
      {...props}
      title={title}
      textVariant={textVariant}
      onPress={onPress}
      pressableStyle={{
        flex: 1,
        backgroundColor: newDesignColors.white,
        borderColor: newDesignColors.dotColor,
        ...(props?.pressableStyle ?? {}),
      }}
      textStyle={{ color: newDesignColors.dotColor }}
    />
  );
};
