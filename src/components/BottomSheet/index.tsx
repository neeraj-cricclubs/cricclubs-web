import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
} from "@gluestack-ui/themed";
import React from "react";
import { BottomSheetProps } from "./BottomSheet.interfaces";

export const BottomSheet = (props: BottomSheetProps) => {
  const { children, ...remainingProps } = props;
  return (
    <Actionsheet {...remainingProps} zIndex={999} w={"100%"}>
      <ActionsheetBackdrop />
      <ActionsheetContent h="$72" zIndex={999} w={"100%"}>
        <ActionsheetDragIndicatorWrapper>
          <ActionsheetDragIndicator />
        </ActionsheetDragIndicatorWrapper>
        {children}
      </ActionsheetContent>
    </Actionsheet>
  );
};
