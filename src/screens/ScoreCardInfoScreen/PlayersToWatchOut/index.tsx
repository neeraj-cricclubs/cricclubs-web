import { FlatList, Text, View, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getPlayersToWatchOutThunk } from "../../../api/thunks/scoreCardsThunk";
import { ConditionalRender } from "../../../components/ConditionalRender";
import LoaderComponent from "../../../components/LoaderComponent";
import { PlayerStats } from "../../../components/PlayerStats";
import { StatsProps } from "../../../components/PlayerStats/PlayerStats.interfaces";
import {
  PlayerBattingStats,
  PlayerBowlingStats,
  PlayersToWatchOutProps,
} from "../../../interfaces/ScoreCardInterface";
import {
  getMatchInfo,
  getPlayersToWatchOut,
  getPlayersToWatchOutLoading,
  getSelectedMatch,
} from "../../../store/selector";
import { setSelectedPlayerId } from "../../../store/slices/userProfileSlice";
import { dispatch } from "../../../store/store";
import {
  calculateBallsInOver,
  calculateEconomy,
  calculateStrikeRate,
} from "../../../utils/cricketUtils";

export const PlayersToWatchOut = () => {
  const selectedMatch = useSelector(getSelectedMatch);
  const matchInfo = useSelector(getMatchInfo);
  const playersToWatchOutData = useSelector(getPlayersToWatchOut);
  const playersToWatchOutLoading = useSelector(getPlayersToWatchOutLoading);

  const navigation = useNavigation();

  const [playersData, setPlayersData] = useState<
    PlayerBattingStats[] & PlayerBowlingStats[]
  >([]);
  const [loading, setLoading] = useState(true);

  const getDataHandler = async () => {
    if (matchInfo) {
      setLoading(true);
      await dispatch(
        getPlayersToWatchOutThunk({
          clubId: Number(selectedMatch?.clubId),
          fixtureId: Number(matchInfo?.fixtureId),
        })
      );
      setLoading(false);
    }
  };

  const getStatsData = useCallback(
    (
      item: PlayerBattingStats & PlayerBowlingStats,
      isBatter: boolean
    ): StatsProps[] => [
      {
        title: "Matches:",
        value: String(item?.matches),
      },
      {
        title: isBatter ? "Runs:" : "Wickets:",
        value: isBatter
          ? `${item?.runsScored}`
          : `${item?.runs}/${item?.wickets}`,
        inBracketValue: isBatter
          ? item?.ballsFaced
          : `${calculateBallsInOver(item?.balls)}`,
      },
      {
        title: isBatter ? "SR:" : "Econ:",
        value: isBatter
          ? calculateStrikeRate({
              runsScored: item?.runsScored ?? 0,
              ballsFaced: item?.ballsFaced ?? 0,
            })
          : calculateEconomy({
              runsConceded: item?.runs,
              oversBowled: calculateBallsInOver(item?.balls),
            }),
      },
    ],
    []
  );

  const renderItem = useCallback(
    ({ item }: { item: PlayerBattingStats & PlayerBowlingStats }) => (
      <PlayerStats
        name={`${item?.firstName} ${item?.lastName}`}
        profileUrl={item?.profilepic_file_path}
        teamName={item?.teamName}
        stats={getStatsData(item, !!item?.isBatter)}
        isBatter={item?.isBatter}
        isBowler={item?.isBowler}
        onPress={() => {
          dispatch(setSelectedPlayerId(item?.playerID));
          navigation.navigate("UserProfileTabs");
        }}
      />
    ),
    []
  );

  useEffect(() => {
    if (playersToWatchOutData) {
      const resultantArray: PlayerBattingStats[] & PlayerBowlingStats[] = [];
      Object.keys(playersToWatchOutData).map((key) => {
        let obj = {};
        if (key === "teamOneBattingStats")
          obj = { ...obj, teamName: matchInfo?.teamOneName, isBatter: true };
        if (key === "teamTwoBattingStats")
          obj = { ...obj, teamName: matchInfo?.teamTwoName, isBatter: true };
        if (key === "teamOneBowlingStats")
          obj = { ...obj, teamName: matchInfo?.teamOneName, isBowler: true };
        if (key === "teamTwoBowlingStats")
          obj = { ...obj, teamName: matchInfo?.teamTwoName, isBowler: true };

        playersToWatchOutData?.[key as keyof PlayersToWatchOutProps]?.map(
          (item) =>
            resultantArray.push({ ...item, ...obj } as PlayerBattingStats)
        );
      });

      setPlayersData(resultantArray);
    }
  }, [playersToWatchOutData]);

  useEffect(() => {
    getDataHandler();
  }, [matchInfo]);

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={
        <View h={100}>
          <LoaderComponent />
        </View>
      }
      ifFalse={
        <ConditionalRender
          condition={playersData?.length > 0}
          ifTrue={
            <VStack pt={15}>
              <Text variant="bold15Black" pb={10}>
                Players to Watch Out
              </Text>
              <FlatList data={playersData ?? []} renderItem={renderItem} />
            </VStack>
          }
          ifFalse={<View py={5} />}
        />
      }
    />
  );
};
