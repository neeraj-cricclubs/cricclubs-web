import { View } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { SecondaryHeaderComponent } from "../../components/HeaderComponentV1/SecondaryHeaderComponent";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { PlayerSelectionTopTabs } from "../../routes/PlayerSelectionTopTabs";
import {
  getAddRemovePlayersType,
  getLiveMatchDetails,
} from "../../store/selector";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { rcc } from "../../utils/perf-improvement/useRenderCounter";
import { useSelectiveForceUpdate } from "../../utils/perf-improvement/useSelectiveForceUpdate";

export const AddRemovePlayersScreen = ({
  navigation,
}: StackParamsList<"add/remove players">) => {
  // To force update the header title since it's now served by glRedux
  useSelectiveForceUpdate(rcc.scoring.addRemovePlayersScreen);
  const addRemovePlayersType = useGlSelector(getAddRemovePlayersType);
  const matchData = useGlSelector(getLiveMatchDetails);

  const [isLoading, setIsLoading] = useState(false);
  const [teamOneName, setTeamOneName] = useState("");
  const [teamTwoName, setTeamTwoName] = useState("");

  useEffect(() => {
    if (!teamOneName && !teamTwoName && matchData) {
      setTeamOneName(matchData.teamOneName || "Team One");
      setTeamTwoName(matchData.teamTwoName || "Team Two");
    }
  }, [matchData]);

  return (
    <View flex={1}>
      <SecondaryHeaderComponent
        title={
          addRemovePlayersType === "Add"
            ? t("ADD_PLAYERS")
            : t("REMOVE_PLAYERS")
        }
        disabled={isLoading}
      />
      <PlayerSelectionTopTabs
        type="add/RemovePlayers"
        teamOneName={teamOneName}
        teamTwoName={teamTwoName}
        isLoading={isLoading}
        setIsLoading={setIsLoading}
      />
    </View>
  );
};
