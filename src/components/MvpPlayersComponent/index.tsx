import {
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  View,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { getManOfTheMatchThunk } from "../../api/thunks/continueScoringThunk";
import { CricketController } from "../../controllers/CricketController";
import { ScoreCardController } from "../../controllers/ScoreCardController";
import { ManOfTheMatch } from "../../screens/PlayerOfTheMatchScreen/PlayerOfTheMatchScreen.interfaces";
import { getMatchInfo } from "../../store/selector";
import { calculateBallsInOver } from "../../utils/cricketUtils";
import {
  glDispatch,
  glUnwrapResult,
} from "../../utils/perf-improvement/gl-redux/gl-redux";
import { ConditionalRender } from "../ConditionalRender";
import { EmptyDataComponent } from "../EmptyDataComponent";
import LoaderComponent from "../LoaderComponent";
import { PlayerStats } from "../PlayerStats";
import { StatsProps } from "../Stats/Stats.interfaces";
import { MvpPlayersComponentProps } from "./MvpPlayersComponent.interfaces";

export const MvpPlayersComponent = ({
  numberOfPlayersToShow = 4,
  hasViewMoreOption = true,
  getSelectedPlayer,
  clubId,
  matchId,
  maxmimumPlayersTobeRender,
  disablePlayerSelection = false,
  onPlayerPress,
  meta,
}: MvpPlayersComponentProps) => {
  const cricketController = new CricketController();
  const scoreCardController = new ScoreCardController();

  const matchInfo = useSelector(getMatchInfo);

  const [manOfTheMatchData, setManOfTheMatchData] = useState<ManOfTheMatch[]>(
    []
  );

  const [isLoaded, setIsLoaded] = useState(true);
  const initialRender = useRef(true);

  const [viewMoreData, setViewMoreData] = useState(!hasViewMoreOption);
  const [filteredArray, setFilteredArray] = useState<ManOfTheMatch[]>([]);

  const [selectedPlayerId, setSelectedPlayerId] = useState<number>(null);

  // const memorizedManOfTheMatchData = useMemo(
  //   () => filteredArray,
  //   [filteredArray]
  // );

  const getStatsData = useCallback(
    (item: ManOfTheMatch): StatsProps[] => [
      {
        title: "Runs:",
        value: String(item?.runsScored),
        inBracketValue: item?.ballsFaced,
      },
      {
        title: "Bowling:",
        value: `${item?.wickets}/${item?.runsGiven} (${calculateBallsInOver(
          item?.ballsBowled
        )})`,
      },
      {
        title: "Catches:",
        value: String(item?.catches),
      },
    ],
    []
  );

  const arrangePlayers = (players: ManOfTheMatch[]) => {
    // Step 1: Find the player with the most points
    let maxPointsPlayer = null;

    if (players && players?.length > 0) {
      maxPointsPlayer = players[0]; // Assume the first player has the maximum points initially
      for (let i = 1; i < players.length; i++) {
        if (players[i].totalPoints > maxPointsPlayer.totalPoints) {
          maxPointsPlayer = players[i]; // Update maxPointsPlayer if the current player has more points
        }
      }
    }

    // Step 2: Find the player with the most runs

    let maxRunsPlayer = players[0];
    if (players && players?.length > 0) {
      for (let i = 1; i < players.length; i++) {
        if (players[i].runsScored > maxRunsPlayer.runsScored) {
          maxRunsPlayer = players[i];
        }
      }
    }

    // Step 3: Find the player with the most wickets
    let maxWicketsPlayer = players[0];
    if (players && players?.length > 0) {
      for (let i = 1; i < players.length; i++) {
        if (players[i].wickets > maxWicketsPlayer.wickets) {
          maxWicketsPlayer = players[i];
        }
      }
    }

    // Step 5: Assign tags to players
    const taggedPlayers = players.map((player) => {
      const tags = [];
      if (player.playerId === maxPointsPlayer?.playerId)
        tags.push("Most Points");
      if (player.playerId === maxRunsPlayer.playerId) tags.push("Most Runs");
      if (player.playerId === maxWicketsPlayer.playerId)
        tags.push("Most Wickets");

      return {
        ...player,
        text: tags.join(", "),
      };
    });

    return taggedPlayers;
  };

  const renderItem = useCallback(
    ({ item, index }) => {
      return (
        <PlayerStats
          {...{
            name: `${item?.fName} ${item?.lName}`,
            profileUrl: item?.profilePicURL,
            onPress: () => {
              !disablePlayerSelection && setSelectedPlayerId(item.playerId);
              onPlayerPress?.(item.playerId);
            },
            gradientText: item?.text,
            isSelected: selectedPlayerId === item.playerId,
            stats: getStatsData(item) ?? [],
            teamName:
              cricketController.getTeamNameByPlayerId(item?.playerId) ??
              scoreCardController.getTeamNameByPlayerId(item?.playerId) ??
              "",
            totalPoints: item?.totalPoints,
          }}
          key={index}
        />
      );
    },
    [selectedPlayerId, disablePlayerSelection]
  );

  const getData = async () => {
    if (clubId && matchId) {
      initialRender.current && !matchInfo && setIsLoaded(true);

      const res = await glUnwrapResult(
        await glDispatch(
          getManOfTheMatchThunk({
            clubId,
            matchId,
          })
        )
      );

      if (res?.data?.length > 0) {
        const data = arrangePlayers(res?.data);

        setManOfTheMatchData(data);

        if (!disablePlayerSelection) {
          getSelectedPlayer?.(res?.data?.[0]?.playerId);
          setSelectedPlayerId(res?.data?.[0]?.playerId);
        }
      }

      initialRender.current = false;

      setIsLoaded(false);
    }
  };

  useEffect(() => {
    if (manOfTheMatchData) {
      if (!viewMoreData) {
        const data = [...manOfTheMatchData]?.slice(0, numberOfPlayersToShow);
        setFilteredArray(data);
      } else {
        if (maxmimumPlayersTobeRender) {
          const data = [...manOfTheMatchData]?.slice(
            0,
            maxmimumPlayersTobeRender
          );
          setFilteredArray(data);
        } else {
          setFilteredArray(manOfTheMatchData);
        }
      }
    }
  }, [manOfTheMatchData, viewMoreData]);

  useEffect(() => {
    if (selectedPlayerId) {
      getSelectedPlayer?.(selectedPlayerId);
    }
  }, [selectedPlayerId]);

  useEffect(() => {
    getData();
  }, []);

  return (
    <ConditionalRender
      condition={isLoaded}
      ifTrue={
        <View flex={1} h={300}>
          <LoaderComponent />
        </View>
      }
      ifFalse={
        <FlatList
          data={filteredArray ?? []}
          renderItem={renderItem}
          contentContainerStyle={{ flexGrow: 1 }}
          ListFooterComponent={
            <ConditionalRender
              condition={viewMoreData}
              ifTrue={<></>}
              ifFalse={
                <HStack justifyContent="center" mt={25}>
                  <Pressable
                    flexDirection="row"
                    alignItems="center"
                    gap={6}
                    onPress={() => setViewMoreData(true)}
                  >
                    <Text variant="mediumText10">View More</Text>
                    <Image
                      source={require("../../../assets/icons/arrow-circle-right.png")}
                      h={14}
                      w={14}
                      alt=""
                    />
                  </Pressable>
                </HStack>
              }
            />
          }
          ListEmptyComponent={
            <EmptyDataComponent title={t("MVP_PLAYERS_EMPTY")} hideImage />
          }
        />
      }
    />
  );
};
