import { FlatList, View } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import { debounce } from "lodash";
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { PlayersContext } from "..";
import { getClubPlayersThunk } from "../../../api/thunks/leagueTeamsThunk";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { FloatingInput } from "../../../components/FloatingInput";
import LoaderComponent from "../../../components/LoaderComponent";
import { SelectPlayerCardComponent } from "../../../components/SelectPlayerCardComponent";
import { getLiveMatchDetails } from "../../../store/selector";
import { dispatch, ReducerState } from "../../../store/store";
import { PlayerDetails } from "../../MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/CreateTeamPlayers/CreateTeamPlayers.interfaces";
import { ClubPlayerListProps } from "./ClubPlayerList.interface";
import { useGlSelector } from "../../../utils/perf-improvement/gl-redux/gl-redux";

export const ClubPlayerList = ({
  getSelectedPlayers,
  team,
}: ClubPlayerListProps) => {
  const { setTeam1Players, setTeam2Players, team1Players, team2Players } =
    useContext(PlayersContext);

  const matchCreationDetails = useSelector(
    (state: ReducerState) => state.createMatch.matchDetails
  );

  const matchData = useGlSelector(getLiveMatchDetails);

  const maximumPlayers = useMemo(
    () => matchCreationDetails?.maximumPlayers ?? matchData?.maximumPlayers,
    [matchCreationDetails, matchData]
  );

  const disablePlayerSelection = useMemo(() => {
    if (team === "1")
      return Object?.keys(team1Players)?.length >= (maximumPlayers ?? 0);
    else return Object?.keys(team2Players)?.length >= (maximumPlayers ?? 0);
  }, [maximumPlayers, team1Players, team2Players]);

  const selectedLeagueDetails = useGlSelector(
    (state: ReducerState) => state.liveScoring.selectedClub
  );

  const [playerName, setPlayerName] = useState("");
  const [playersList, setPlayersList] = useState<PlayerDetails[]>([]);

  const [isLoading, setIsLoading] = useState(false);

  const [selectedPlayers, setSelectedPlayers] = useState<{
    [key: number]: boolean;
  }>(team === "1" ? team1Players : team2Players);

  const searchPlayers = async (name: string) => {
    setIsLoading(true);

    const team1Id = matchCreationDetails?.teamOne ?? matchData?.teamOne;
    const team2Id = matchCreationDetails?.teamTwo ?? matchData?.teamTwo;

    const res = unwrapResult(
      await dispatch(
        getClubPlayersThunk({
          clubId: Number(selectedLeagueDetails?.clubId),
          teamId: team === "1" ? team1Id : team2Id,
          searchStr: name,
        })
      )
    );

    if (res?.responseState) {
      const players = team === "1" ? { ...team1Players } : { ...team2Players };

      const data = res?.data?.filter(
        (item: any) => !Object?.keys(players)?.includes(String(item?.playerID))
      );
      setPlayersList(data);
    }

    setIsLoading(false);
  };

  const debouncedSearchPlayers = useCallback(debounce(searchPlayers, 100), []);

  const handlePlayerSearch = (text: string) => {
    setPlayerName(text);
    // if (text?.length > 0) {
    debouncedSearchPlayers(text);
    // }
  };

  const togglePlayerSelection = useCallback((playerDetails: PlayerDetails) => {
    setSelectedPlayers((prev) => {
      let previous = { ...prev };
      if (Object.keys(previous)?.includes(String(playerDetails?.playerID))) {
        delete previous?.[String(playerDetails?.playerID)];
      } else {
        previous = {
          ...previous,
          [String(
            playerDetails?.playerID
          )]: `${playerDetails.firstName.trim()} ${playerDetails.lastName.trim()}`,
        };
      }
      return previous;
    });
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: PlayerDetails }) => {
      const isPlayerAlreadySelected =
        team === "1"
          ? Object.keys(team1Players).includes(item?.playerID?.toString())
          : Object.keys(team2Players).includes(item?.playerID?.toString());

      const disable = disablePlayerSelection && !isPlayerAlreadySelected;
      return (
        <SelectPlayerCardComponent
          key={item.playerID}
          playerId={item.playerID}
          type={"Add/RemovePlayers"}
          isPlayerSelected={!!selectedPlayers[item.playerID]}
          onSelect={() => togglePlayerSelection(item)}
          name={`${item.firstName.trim()} ${item.lastName.trim()}`}
          disable={disable}
        />
      );
    },
    [selectedPlayers, disablePlayerSelection, team1Players, team2Players]
  );

  useEffect(() => {
    // getSelectedPlayers?.(selectedPlayers);
    const players =
      Object.fromEntries(
        Object.entries(selectedPlayers ?? {}).filter(([key, value]) => value)
      ) ?? {};

    if (team === "1") {
      setTeam1Players((prevPlayers: any) => ({
        ...players, // Add the new players where value === true
      }));
    } else {
      setTeam2Players((prevPlayers: any) => ({
        ...players, // Add the new players where value === true
      }));
    }
  }, [selectedPlayers]);

  //   useEffect(() => {
  //     team === "1" && setSelectedPlayers(team1Players);
  //     team === "2" && setSelectedPlayers(team2Players);
  //   }, []);

  return (
    <View px={13} py={10} flex={1}>
      <FloatingInput
        value={playerName}
        label={t("PLAYER_NAME")}
        onChange={handlePlayerSearch}
      />

      <ConditionalRender
        condition={isLoading}
        ifTrue={<LoaderComponent />}
        ifFalse={
          <ConditionalRender
            condition={playersList?.length > 0}
            ifTrue={
              <FlatList
                mt={10}
                data={playersList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyExtractor={(item) => item?.playerID?.toString()}
                renderItem={renderItem}
              />
            }
            ifFalse={<></>}
          />
        }
      />
    </View>
  );
};
