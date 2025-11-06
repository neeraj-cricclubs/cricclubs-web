import { HStack, Spinner, VStack } from "@gluestack-ui/themed";
import React from "react";
import { Platform } from "react-native";
import Loader from "react-native-three-dots-loader";
import { getIsUndoClicked } from "../../../store/selector";
import { ReducerState } from "../../../store/store";
import { colors, newDesignColors } from "../../../styles/colors";
import { useGlSelector } from "../../../utils/perf-improvement/gl-redux/gl-redux";
import { ConditionalRender } from "../../ConditionalRender";
import { UndoButton } from "../../UndoButton";

export const ScoringPanelSideBar = () => {
  const isUndoClicked = useGlSelector(getIsUndoClicked);

  const isLoading = useGlSelector(
    (state: ReducerState) => state.continueScoring.meta.isLoading
  );

  return (
    <VStack w={60} justifyContent="space-between" alignItems="center">
      <HStack
        gap={10}
        alignItems="center"
        flex={1}
        justifyContent="center"
        w={"100%"}
      >
        <ConditionalRender
          condition={isLoading && isUndoClicked}
          ifTrue={
            Platform.OS === "web" ? (
              <Spinner />
            ) : (
              <Loader
                dotMargin={2}
                activeBackground={colors.primaryColor1}
                background={newDesignColors.primaryColor}
              />
            )
          }
          ifFalse={<UndoButton />}
        />
      </HStack>
    </VStack>
  );
};
