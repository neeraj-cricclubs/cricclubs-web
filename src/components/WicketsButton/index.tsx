import { Pressable, Text } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React from "react";
import { useSelector } from "react-redux";
import { AppStackParamList } from "../../routes/AppStack";
import { getIsUndoClicked } from "../../store/selector";
import { ReducerState } from "../../store/store";

import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { useSelectiveForceUpdate } from "../../utils/perf-improvement/useSelectiveForceUpdate";
import { rcc } from "../../utils/perf-improvement/useRenderCounter";

export const WicketsButton = () => {
  useSelectiveForceUpdate(rcc.scoring.wicketButton);
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const isUndoClicked = useGlSelector(getIsUndoClicked);

  const isLoading = useGlSelector(
    (state: ReducerState) => state.continueScoring.meta.isLoading
  );

  return (
    <Pressable
      onPress={() => {
        addActionsBeforeBallSave(ACTION_LOGS.OPEN_WICKET_SCREEN);
        navigation.navigate("WicketsScreenV1");
      }}
      opacity={isUndoClicked || isLoading ? 0.5 : 1}
      disabled={isUndoClicked || isLoading}
      w={'100%'}
      h={'100%'}
      justifyContent="center"
      alignItems="center"
    >
      <Text variant="mediumText12Orange">Wicket</Text>
    </Pressable>
  );
};
