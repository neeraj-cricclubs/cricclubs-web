import { NavigationProp, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { createMatchThunk } from "../api/thunks/createMatchThunk";
import { fetchSchedulesThunk } from "../api/thunks/liveScoringThunk";
import { AddNewPlayers } from "../components/AddNewPlayersComponent";
import { StringOrNumber } from "../interfaces/ScoringInterface";
import { AppStackParamList } from "../routes/AppStack";
import { setSelectedFixtureInStore } from "../store/slices/continueScoringSlice";
import {
  clearNewPlayers,
  setIsLoaded,
  setOvers,
  setTeam1Captain,
  setTeam1NewPlayersList,
  setTeam1PlayingEleven,
  setTeam1WicketKeeper,
  setTeam2Captain,
  setTeam2NewPlayersList,
  setTeam2PlayingEleven,
  setTeam2WicketKeeper,
  setUmpire1,
  setUmpire1TeamId,
  setUmpire2,
  setUmpire2TeamId,
} from "../store/slices/createMatchSlice";
import {
  MyMatch,
  setSelectedFixtureDetails,
} from "../store/slices/liveScoringSlice";
import store, { dispatch } from "../store/store";
import { customEvent } from "../utils/analytics/analytics";
import { matchCreateSuccessful } from "../utils/analytics/analyticsEvents";
import { getStoredValueForKey } from "../utils/LocalStorage";
import { ERROR, SCORING_SCREEN_V1, TEAM } from "../utils/strings";
import {
  setError,
  setErrorTitle,
  setIsErrorModalOpen,
} from "../store/slices/errorSlice";
import { getGlReduxState, glDispatch, glUnwrapResult } from "../utils/perf-improvement/gl-redux/gl-redux";

export class CreateMatchController {
  constructor() {}

  navigation = useNavigation<NavigationProp<AppStackParamList>>();

  getReduxData() {
    const totalState = store.getState();
    const glReduxState = getGlReduxState();

    const overs = totalState.createMatch.noOfOvers;
    const umpire1Id = totalState.createMatch.umpire1;
    const umpire2Id = totalState.createMatch.umpire2;
    const searchBy = totalState.createMatch.searchBy;
    const team1Captain = totalState.createMatch.team1Captain;
    const team2Captain = totalState.createMatch.team2Captain;
    const umpire1TeamId = totalState.createMatch.umpire1TeamId;
    const umpire2TeamId = totalState.createMatch.umpire2TeamId;
    const matchCreationDetails = totalState?.createMatch.matchDetails;
    const selectedFixtureDetails = glReduxState.liveScoring.selectedFixtureDetails;
    const team1WicketKeeperDetails =
      totalState.createMatch.team1WicketKeeperDetails;
    const team2WicketKeeperDetails =
      totalState.createMatch.team2WicketKeeperDetails;
    const team1NewPlayersList = totalState.createMatch.team1NewPlayersList;
    const team2NewPlayersList = totalState.createMatch.team2NewPlayersList;
    const team1Playing11 = totalState.createMatch.team1PlayingEleven;
    const team2Playing11 = totalState.createMatch.team2PlayingEleven;
    const playersBattingPositions =
      totalState.createMatch.playersBattingPositions;
    const teamOneNewPlayersList = totalState.addRemovePlayers.teamOneNewPlayers;
    const teamTwoNewPlayersList = totalState.addRemovePlayers.teamTwoNewPlayers;

    return {
      overs,
      searchBy,
      umpire1Id,
      umpire2Id,
      team1Captain,
      team2Captain,
      umpire1TeamId,
      umpire2TeamId,
      team1Playing11,
      team2Playing11,
      team1NewPlayersList,
      team2NewPlayersList,
      matchCreationDetails,
      teamOneNewPlayersList,
      teamTwoNewPlayersList,
      selectedFixtureDetails,
      playersBattingPositions,
      team1WicketKeeperDetails,
      team2WicketKeeperDetails,
    };
  }

  async createMatch() {
    dispatch(setIsLoaded(true));

    const body = {
      team1Id: this.getReduxData().matchCreationDetails?.teamOne,
      team2Id: this.getReduxData().matchCreationDetails?.teamTwo,
      isTeam1CaptainNew: this.getReduxData().team1NewPlayersList?.some(
        (player) =>
          Number(player?.newPlayerId) ===
          Number(this.getReduxData().team1Captain?.id)
      ),
      isTeam2CaptainNew: this.getReduxData().team2NewPlayersList?.some(
        (player) =>
          Number(player?.newPlayerId) ===
          Number(this.getReduxData().team2Captain?.id)
      ),
      isTeam1WicketKeeperNew: this.getReduxData().team1NewPlayersList?.some(
        (player) =>
          Number(player?.newPlayerId) ===
          Number(this.getReduxData().team1WicketKeeperDetails?.id)
      ),
      isTeam2WicketKeeperNew: this.getReduxData().team2NewPlayersList?.some(
        (player) =>
          Number(player?.newPlayerId) ===
          Number(this.getReduxData().team2WicketKeeperDetails?.id)
      ),
      team1Captain: Number(this.getReduxData().team1Captain?.id) || 0,
      team2Captain: Number(this.getReduxData().team2Captain?.id) || 0,
      team1WicketKeeper:
        Number(this.getReduxData().team1WicketKeeperDetails?.id) || 0,
      team2WicketKeeper:
        Number(this.getReduxData().team2WicketKeeperDetails?.id) || 0,
      team1Players:
        removeNewPlayersFromPlaying11({
          playing11: this.getReduxData().team1Playing11,
          newPlayers: this.getReduxData().team1NewPlayersList ?? [],
        })?.length === 0
          ? this.getReduxData().matchCreationDetails?.teamOnePlayingXI
          : removeNewPlayersFromPlaying11({
              playing11: this.getReduxData().team1Playing11,
              newPlayers: this.getReduxData().team1NewPlayersList ?? [],
            }),
      team2Players:
        removeNewPlayersFromPlaying11({
          playing11: this.getReduxData().team2Playing11,
          newPlayers: this.getReduxData().team2NewPlayersList ?? [],
        })?.length === 0
          ? this.getReduxData().matchCreationDetails?.teamTwoPlayingXI
          : removeNewPlayersFromPlaying11({
              playing11: this.getReduxData().team2Playing11,
              newPlayers: this.getReduxData().team2NewPlayersList ?? [],
            }),
      overs: this.getReduxData().overs?.value,
      team1NewPlayers: this.getReduxData().team1NewPlayersList,
      team2NewPlayers: this.getReduxData().team2NewPlayersList,
      playersBattingPosition: getBattingPositions(
        this.getReduxData().team1Playing11,
        this.getReduxData().team2Playing11,
        this.getReduxData().playersBattingPositions
      ),
      playersLatestJerseyNumbers: getBattingPositions(
        this.getReduxData().team1Playing11,
        this.getReduxData().team2Playing11,
        this.getReduxData().matchCreationDetails?.playersLatestJerseyNumbers
      ),
      actionsBeforeSave: [],
    };

    if (
      this.getReduxData().umpire1TeamId?.id ||
      this.getReduxData().umpire1TeamId?.value
    ) {
      body.umpire1TeamId = this.getReduxData().umpire1TeamId?.id ?? null;
      body.umpireTP1Id = this.getReduxData().umpire1Id?.id ?? 0;
      body.umpire1Id = null;
    } else {
      body.umpire1Id = this.getReduxData().umpire1Id?.id ?? 0;
      body.umpire1TeamId = null;
      body.umpireTP1Id = 0;
    }

    if (
      this.getReduxData().umpire2TeamId?.id ||
      this.getReduxData().umpire2TeamId?.value
    ) {
      body.umpire2TeamId = this.getReduxData().umpire2TeamId?.id ?? null;
      body.umpireTP2Id = this.getReduxData().umpire2Id?.id ?? 0;
      body.umpire2Id = null;
    } else {
      body.umpire2Id = this.getReduxData().umpire2Id?.id ?? 0;
      body.umpire2TeamId = null;
      body.umpireTP2Id = 0;
    }

    // if (this.getReduxData().searchBy === TEAM) {
    //   body.umpire1TeamId = this.getReduxData().umpire1TeamId?.id ?? null;
    //   body.umpire2TeamId = this.getReduxData().umpire2TeamId?.id ?? null;
    //   body.umpireTP1Id = this.getReduxData().umpire1Id?.id ?? 0;
    //   body.umpireTP2Id = this.getReduxData().umpire2Id?.id ?? 0;
    // } else {
    //   body.umpire1Id = this.getReduxData().umpire1Id?.id ?? 0;
    //   body.umpire2Id = this.getReduxData().umpire2Id?.id ?? 0;
    // }

    const response = unwrapResult(
      await dispatch(
        createMatchThunk({
          clubId: this.getReduxData().selectedFixtureDetails?.clubId ?? 0,
          fixtureId: this.getReduxData().selectedFixtureDetails?.fixtureId ?? 0,
          data: body,
        })
      )
    );

    customEvent({
      event: "match_create_successful",
      payload: {
        ...matchCreateSuccessful,
      },
    });

    if (response?.responseState) {
      const [schedules, clubIdFromLocalStorage] = await Promise.all([
        await glUnwrapResult(
          await glDispatch(
            fetchSchedulesThunk({
              clubId: this.getReduxData().selectedFixtureDetails?.clubId ?? 0,
            })
          )
        ),
        await getStoredValueForKey("clubId"),
      ]);

      this.navigation.navigate("liveScoringScreen", {
        selectedLeague: clubIdFromLocalStorage,
        type: "scoring",
      });

      glDispatch(
        setSelectedFixtureDetails(
          this.findMatchByFixtureId(
            Number(this.getReduxData().selectedFixtureDetails?.fixtureId),
            schedules?.data?.myMatches
          )
        )
      );
      glDispatch(
        setSelectedFixtureInStore(
          this.findMatchByFixtureId(
            Number(this.getReduxData().selectedFixtureDetails?.fixtureId),
            schedules?.data?.myMatches
          )
        )
      );
      this.navigation.navigate(SCORING_SCREEN_V1);

      dispatch(clearNewPlayers());
      dispatch(setUmpire1(null));
      dispatch(setUmpire2(null));
      dispatch(setTeam1Captain(null));
      dispatch(setTeam2Captain(null));
      dispatch(setUmpire1TeamId(null));
      dispatch(setUmpire2TeamId(null));
      dispatch(setTeam1PlayingEleven([]));
      dispatch(setTeam2PlayingEleven([]));
      dispatch(setTeam1WicketKeeper(null));
      dispatch(setTeam2WicketKeeper(null));
      dispatch(setTeam1NewPlayersList([]));
      dispatch(setTeam2NewPlayersList([]));
      dispatch(setOvers({ id: "20", value: 20 }));
    } else {
      dispatch(setError(response?.errorMessage));
      dispatch(setErrorTitle(ERROR));
      dispatch(setIsErrorModalOpen(true));
    }

    dispatch(setIsLoaded(false));
  }

  findMatchByFixtureId(fixtureId: number, myMatches: MyMatch[]) {
    return myMatches?.find((match: any) => match?.fixtureId === fixtureId);
  }

  getPlayerById = ({
    players,
    id,
  }: {
    players: { [key: number]: string };
    id: number;
  }): { id: number; value: string } | undefined => {
    const player = players?.[id];

    if (player) {
      return { id, value: player };
    }

    // Return undefined if not found
    return undefined;
  };

  isNewPlayer = ({ id }: { id: StringOrNumber }) => {
    const {
      team1NewPlayersList,
      team2NewPlayersList,
      teamOneNewPlayersList,
      teamTwoNewPlayersList,
    } = this.getReduxData();

    const bothNewTeamPlayers = [
      ...team1NewPlayersList,
      ...team2NewPlayersList,
      ...teamOneNewPlayersList,
      ...teamTwoNewPlayersList,
    ];

    return bothNewTeamPlayers?.some(
      (player) => Number(player?.newPlayerId) === Number(id)
    );
  };
}

/** utils */

const removeNewPlayersFromPlaying11 = ({
  playing11,
  newPlayers,
}: {
  playing11: StringOrNumber[];
  newPlayers: AddNewPlayers[];
}) => {
  const newPlayerIds = newPlayers?.map((player) =>
    player.newPlayerId?.toString()
  );

  const updatedTeam1Players = playing11?.filter(
    (playerId) => !newPlayerIds.includes(String(playerId))
  );

  return updatedTeam1Players;
};

const getBattingPositions = (
  team1Players: StringOrNumber[] = [],
  team2Players: StringOrNumber[] = [],
  playersBattingPositions: { [key: number]: string | number } = {}
): { [key: number]: string | number } => {
  const team1PlayerIds = team1Players.map((item) => Number(item));
  const team2PlayerIds = team2Players.map((item) => Number(item));
  const validBattingPositions = playersBattingPositions || {};

  const allPlayerIds = [...team1PlayerIds, ...team2PlayerIds];

  const filteredBattingPositions = Object.keys(validBattingPositions)
    .filter((key) => allPlayerIds.includes(Number(key)))
    .reduce<{ [key: number]: string | number }>((obj, key) => {
      obj[Number(key)] = validBattingPositions[Number(key)];
      return obj;
    }, {}); // Initial value type specified here

  return filteredBattingPositions;
};
