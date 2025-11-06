import { ScrollView, VStack } from "@gluestack-ui/themed";
import React, { useEffect, useMemo, useState } from "react";
import LoaderComponent from "../../components/LoaderComponent";
import { PlayerStats } from "../../components/PlayerStats";
import { clearPlayerStats } from "../../store/slices/scoreCardSlice";
import { dispatch } from "../../store/store";
import { BallByBallProgression } from "./BallByBallProgression";
import { BoundaryBallPercentage } from "./BoundaryBallPercentage";
import { DotBallPercentage } from "./DotBallPercentage";
import { PlayerPerformanceProps } from "./PlayerPerformanceScreen.interfaces";
import { RunsBreakdown } from "./RunsBreakdown";

export const PlayerPerformanceScreen = ({
  navigation,
  route,
}: PlayerPerformanceProps<"Player Performance Screen">) => {
  const { selectedPlayerData, playerType } = route?.params ?? {};

  const [loadingStates, setLoadingStates] = useState([
    true,
    playerType === "batter",
    true,
    true,
  ]);

  const setComponentLoading = (index: number, isLoading: boolean) => {
    setLoadingStates((prev) => {
      const newStates = [...prev];
      newStates[index] = isLoading;
      return newStates;
    });
  };

  const allComponentsLoaded = useMemo(
    () => loadingStates.every((state) => state === false),
    [loadingStates]
  );

  const stats = useMemo(
    () => [
      {
        title: playerType === "batter" ? "Runs:" : "Overs:",
        value: String(selectedPlayerData?.details?.[0]),
      },
      {
        title: playerType === "batter" ? "Balls:" : "Maiden:",
        value: String(selectedPlayerData?.details?.[1]),
      },
      {
        title: playerType === "batter" ? "4s:" : "Runs:",
        value: String(selectedPlayerData?.details?.[2]),
      },
      {
        title: playerType === "batter" ? "6s:" : "Wickets:",
        value: String(selectedPlayerData?.details?.[3]),
      },
      {
        title: playerType === "batter" ? "SR:" : "ER:",
        value: String(selectedPlayerData?.details?.[4]),
      },
    ],
    [selectedPlayerData]
  );

  useEffect(() => {
    return () => {
      dispatch(clearPlayerStats({}));
    };
  }, []);

  return (
    <VStack py={10} px={13} flex={1} position="relative">
      <PlayerStats
        name={selectedPlayerData?.name}
        profileUrl={selectedPlayerData?.logo}
        stats={stats}
        teamName={selectedPlayerData?.teamName}
      />

      {/* Loader Overlay */}
      {!allComponentsLoaded && <LoaderComponent />}

      {/* Keep components mounted but hidden behind loader */}
      <ScrollView
        contentContainerStyle={{
          gap: 10,
        }}
        opacity={allComponentsLoaded ? 1 : 0} // Hide content until loaded
        height={allComponentsLoaded ? undefined : 0}
        w={allComponentsLoaded ? undefined : 0}
      >
        <BallByBallProgression
          playerId={selectedPlayerData?.playerId ?? 0}
          playerType={playerType}
          getLoading={(loading) => setComponentLoading(0, loading)}
        />
        {playerType === "batter" && (
          <RunsBreakdown
            playerId={selectedPlayerData?.playerId ?? 0}
            getLoading={(loading) => setComponentLoading(1, loading)}
          />
        )}
        <DotBallPercentage
          playerId={selectedPlayerData?.playerId ?? 0}
          playerType={playerType}
          getLoading={(loading) => setComponentLoading(2, loading)}
        />
        <BoundaryBallPercentage
          playerId={selectedPlayerData?.playerId ?? 0}
          playerType={playerType}
          getLoading={(loading) => setComponentLoading(3, loading)}
        />
      </ScrollView>
    </VStack>
  );
};
