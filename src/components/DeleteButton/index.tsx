import { t } from "i18next";
import React from "react";
import { ButtonProps } from "../../interfaces/commonInterfaces";
import { newDesignColors } from "../../styles/colors";
import CustomButton from "../CustomButton";

export const DeleteButton = ({ title, onPress }: ButtonProps) => {
  return (
    <CustomButton
      title={title ?? t("DELETE")}
      onPress={onPress}
      textVariant="mediumText12Black"
      textStyle={{ color: newDesignColors.deleteButtonColor }}
      pressableStyle={{
        flex: 1,
        backgroundColor: newDesignColors.white,
        borderColor: newDesignColors.deleteButtonColor,
      }}
    />
  );
};
