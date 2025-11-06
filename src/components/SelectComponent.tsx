import React from "react";
import { useTranslation } from "react-i18next";
import { ViewStyle } from "react-native";
import { IdValue } from "../interfaces/ScoringInterface";
import { FloatingDropdownModalComponent } from "./DropdownModalComponent";
import { SelectModalComponent } from "./SelectModalComponent";

interface SelectComponentProps {
  open: boolean;
  title: string;
  value?: IdValue;
  data: IdValue[];
  onClose: (value: boolean) => void;
  onClickSelectedValue: (value: IdValue) => void;
  pressableStyle?: ViewStyle;
  showValue?: boolean;
}

export const SelectComponent = ({
  open,
  data,
  title,
  value,
  onClose,
  onClickSelectedValue,
}: SelectComponentProps) => {
  const { t } = useTranslation();

  return (
    <>
      <FloatingDropdownModalComponent
        title={title}
        value={String(value?.value)}
        onPress={() => {
          onClose(true);
        }}
        containerStyle={{ marginBottom: 15 }}
      />
      {open && (
        <SelectModalComponent
          showModal={open}
          onClose={() => onClose(false)}
          onClickCancel={() => {
            onClose(false);
          }}
          onClickOk={(data) => {
            onClickSelectedValue(data);
            onClose(false);
          }}
          headerTitle={title}
          value={value}
          data={data}
          contentStyle={{ width: "70%" }}
          rightButtonTitle={t("CONTINUE")}
        />
      )}
    </>
  );
};
