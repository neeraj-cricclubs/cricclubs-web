import { Text, View } from "@gluestack-ui/themed";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useWindowDimensions } from "react-native";
import { IdValue } from "../interfaces/ScoringInterface";
import { ConditionalRender } from "./ConditionalRender";
import ModalComponent, { ModalComponentProps } from "./ModalComponent";
import { RadioButtonGroupComponent } from "./RadioButtonGroupComponent";

interface ModalWithRadioButtonProps
  extends Omit<ModalComponentProps, "onClickOk" | "children"> {
  value?: IdValue;
  data: IdValue[];
  onClickOk?: (data: IdValue) => void;
  estimatedItemHeight?: number; // Add this prop
  customListComponent?: React.ReactNode;
}

export const SelectModalComponent = (props: ModalWithRadioButtonProps) => {
  const {
    value,
    data,
    onClickOk,
    estimatedItemHeight = 38,
    disableFooter = true,
    customListComponent,
    ...modalProps
  } = props;
  const [selectedValue, setSelectedValue] = useState<IdValue | undefined>(
    value
  );
  const { height: windowHeight } = useWindowDimensions();
  const { t } = useTranslation();

  // Calculate modal height based on content
  const modalHeight = useMemo(() => {
    if (data.length === 0) return 110; // Height for empty state

    // Calculate based on number of items (with max 70% of screen height)
    const contentHeight = !disableFooter ? data.length * estimatedItemHeight + 140 : data.length * estimatedItemHeight + 70;

    return contentHeight;
  }, [data.length, estimatedItemHeight, windowHeight]);

  return (
    <ModalComponent
      {...modalProps}
      contentStyle={{
        ...(modalProps?.contentStyle ?? {}),
        height: modalHeight,
        maxHeight: windowHeight * 0.8,
      }}
      onClickOk={() => {
        disableFooter && modalProps?.onClose?.(); // Close FIRST
        // requestAnimationFrame(() => {

        if (selectedValue) {
          onClickOk?.(selectedValue);
        }
        // });
      }}
      disableFooter={disableFooter}
      hideCloseIcon
    >
      <ConditionalRender
        condition={data?.length > 0}
        ifTrue={
          customListComponent || (
            <RadioButtonGroupComponent
              {...{
                data,
                onSelect: (IdValue) => {
                 disableFooter && modalProps?.onClose?.(); // Close FIRST
                  // requestAnimationFrame(() => {
                  if (IdValue) {
                   disableFooter && onClickOk?.(IdValue);
                  }
                  !disableFooter && setSelectedValue(IdValue);
                },
                value,
              }}
            />
          )
        }
        ifFalse={
          <View justifyContent="center" alignItems="center">
            <Text variant="semiBoldText12Black">{t("NO_DATA_FOUND")}</Text>
          </View>
        }
      />
    </ModalComponent>
  );
};
