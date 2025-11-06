import { Pressable, Text } from "@gluestack-ui/themed";
import React from "react";
import { getIsUndoClicked } from "../../../store/selector";
import { ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { useGlSelector } from "../../../utils/perf-improvement/gl-redux/gl-redux";
import { SelectPlayerPanelProps } from "./SelectPlayerPanel.interfaces";

export const SelectPlayerPanel = ({
  title,
  onPress,
  disabled = false,
}: SelectPlayerPanelProps) => {
  const isUndoClicked = useGlSelector(getIsUndoClicked);
  const isLoading = useGlSelector(
    (state: ReducerState) => state.continueScoring.meta.isLoading
  );

  return (
    <Pressable
      flex={1}
      alignItems="center"
      justifyContent="center"
      onPress={onPress}
      borderRightWidth={1}
      borderColor={newDesignColors.borderColor}
      disabled={disabled || isUndoClicked || isLoading}
      opacity={disabled || isUndoClicked || isLoading ? 0.5 : 1}
    >
      <Text variant="cardText">{title}</Text>
    </Pressable>
  );
};
