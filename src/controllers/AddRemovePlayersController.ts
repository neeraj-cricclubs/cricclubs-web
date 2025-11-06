import { unwrapResult } from "@reduxjs/toolkit";
import _ from "lodash";
import { getLiveMatchInfoThunk } from "../api/thunks/continueScoringThunk";
import { saveLiveMatchInfoThunk } from "../api/thunks/TossThunk";
import { AddNewPlayers } from "../components/AddNewPlayersComponent";
import { KeyValue } from "../interfaces/ScoringInterface";
import {
  setAddedTeamOnePlayers,
  setAddedTeamTwoPlayers,
  setRemovedTeamOnePlayers,
  setRemovedTeamTwoPlayers,
} from "../store/slices/addRemovePlayersSlice";
import { clearNewPlayers } from "../store/slices/createMatchSlice";
import store, { dispatch } from "../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { convertObjectToArray } from "../utils/playerSelectionUtils";
import { CricketController } from "./CricketController";
import { getGlReduxState, glDispatch, glUnwrapResult } from "../utils/perf-improvement/gl-redux/gl-redux";

export class AddRemovePlayersController {
  constructor() {}

  cricketController = new CricketController();

  getReduxData() {
    const totalState = store.getState();
    const glReduxState = getGlReduxState();

    const selectedFixtureDetails =
    glReduxState.liveScoring.selectedFixtureDetails;
    const matchData = glReduxState?.continueScoring.liveMatchDetails;
    const removedTeamOnePlayers =
      totalState?.addRemovePlayers.removedTeamOnePlayers;
    const removedTeamTwoPlayers =
      totalState?.addRemovePlayers.removedTeamTwoPlayers;
    const addedTeamOnePlayers =
      totalState?.addRemovePlayers.addedTeamOnePlayers;
    const addedTeamTwoPlayers =
      totalState?.addRemovePlayers.addedTeamTwoPlayers;
    const teamOneNewPlayersList = totalState.addRemovePlayers.teamOneNewPlayers;
    const teamTwoNewPlayersList = totalState.addRemovePlayers.teamTwoNewPlayers;

    return {
      matchData,
      addedTeamOnePlayers,
      addedTeamTwoPlayers,
      teamOneNewPlayersList,
      teamTwoNewPlayersList,
      removedTeamOnePlayers,
      removedTeamTwoPlayers,
      selectedFixtureDetails,
    };
  }

  async addPlayers() {
    const team1Players = [
      ...convertObjectToArrayReturnId(
        this.getReduxData().matchData?.players1 ?? {}
      ),
      ...this.getReduxData().addedTeamOnePlayers,
    ]?.map((item) => String(item));

    if (this.getReduxData().addedTeamOnePlayers?.length > 0) {
      addActionsBeforeBallSave(
        ACTION_LOGS.TEAM1_ADD_PLAYERS(
          this.getReduxData().addedTeamOnePlayers?.join(",")
        )
      );
    }

    if (this.getReduxData().addedTeamTwoPlayers?.length > 0) {
      addActionsBeforeBallSave(
        ACTION_LOGS.TEAM2_ADD_PLAYERS(
          this.getReduxData().addedTeamTwoPlayers?.join(",")
        )
      );
    }

    const team2Players = [
      ...convertObjectToArrayReturnId(
        this.getReduxData().matchData?.players2 ?? {}
      ),
      ...this.getReduxData().addedTeamTwoPlayers,
    ]?.map((item) => String(item));

    let data: {
      matchID: number;
      players1?: string[];
      players2?: string[];
      newPlayers1?: AddNewPlayers[];
      newPlayers2?: AddNewPlayers[];
    } = {
      matchID: this.getReduxData().selectedFixtureDetails?.matchId ?? 0,
    };

    if (team1Players?.length > 0) {
      data.players1 = removeNewPlayersFromSelectedPlayers({
        selectedPlayers: team1Players,
        newPlayers: this.getReduxData().teamOneNewPlayersList,
      });
    }

    if (team2Players?.length > 0) {
      data.players2 = removeNewPlayersFromSelectedPlayers({
        selectedPlayers: team2Players,
        newPlayers: this.getReduxData().teamTwoNewPlayersList,
      });
    }

    if (this.getReduxData().teamOneNewPlayersList?.length > 0) {
      data.newPlayers1 = this.getReduxData().teamOneNewPlayersList;
    }

    if (this.getReduxData().teamTwoNewPlayersList?.length > 0) {
      data.newPlayers2 = this.getReduxData().teamTwoNewPlayersList;
    }

    const [saveResult, liveInfoResult] = await Promise.all([
      await glUnwrapResult(
        await glDispatch(
          saveLiveMatchInfoThunk({
            clubId: this.getReduxData().selectedFixtureDetails?.clubId ?? 0,
            matchId: this.getReduxData().selectedFixtureDetails?.matchId ?? 0,
            data,
          })
        )
      ),

      await glDispatch(
        getLiveMatchInfoThunk({
          clubId: this.getReduxData().selectedFixtureDetails?.clubId ?? 0,
          matchId: this.getReduxData().selectedFixtureDetails?.matchId ?? 0,
        })
      ),
    ]);

    if (saveResult?.responseState) {
      this.cricketController.calculateCurrentInningsData();

      dispatch(clearNewPlayers());

      if (
        this.getReduxData().addedTeamOnePlayers?.length > 0 &&
        this.getReduxData().addedTeamTwoPlayers?.length > 0
      ) {
        return `${
          this.getReduxData().addedTeamOnePlayers?.length
        } players added successfully in ${
          this.getReduxData().matchData?.teamOneName
        } and ${
          this.getReduxData().addedTeamTwoPlayers?.length
        } players added successfully in ${
          this.getReduxData().matchData?.teamTwoName
        }.`;
      } else if (this.getReduxData().addedTeamOnePlayers?.length > 0) {
        return `${
          this.getReduxData().addedTeamOnePlayers?.length
        } players added successfully in ${
          this.getReduxData().matchData?.teamOneName
        }.`;
      } else if (this.getReduxData().addedTeamTwoPlayers?.length > 0) {
        return `${
          this.getReduxData().addedTeamTwoPlayers?.length
        } players added successfully in ${
          this.getReduxData().matchData?.teamTwoName
        }`;
      }
    }
  }

  async removePlayers() {
    const { removedTeamOnePlayers, removedTeamTwoPlayers } =
      this.getReduxData();

    if (removedTeamOnePlayers?.length > 0) {
      addActionsBeforeBallSave(
        ACTION_LOGS.TEAM1_REMOVE_PLAYERS(removedTeamOnePlayers?.join(","))
      );
    }

    if (removedTeamTwoPlayers?.length > 0) {
      addActionsBeforeBallSave(
        ACTION_LOGS.TEAM2_REMOVE_PLAYERS(removedTeamTwoPlayers?.join(","))
      );
    }

    const team1Players = convertObjectToArray(
      this.getReduxData().matchData?.players1 ?? {}
    )
      .filter((item) => !removedTeamOnePlayers?.includes(item?.id))
      ?.map((item) => String(item?.id));

    const team2Players = convertObjectToArray(
      this.getReduxData().matchData?.players2 ?? {}
    )
      .filter((item) => !removedTeamTwoPlayers?.includes(item?.id))
      ?.map((item) => String(item?.id));

    const [saveResult, liveInfoResult] = await Promise.all([
      await glUnwrapResult(
        await glDispatch(
          saveLiveMatchInfoThunk({
            clubId: this.getReduxData().selectedFixtureDetails?.clubId ?? 0,
            matchId: this.getReduxData().selectedFixtureDetails?.matchId ?? 0,
            data: {
              matchID: this.getReduxData().selectedFixtureDetails?.matchId,
              players1: team1Players,
              players2: team2Players,
            },
          })
        )
      ),

      await glDispatch(
        getLiveMatchInfoThunk({
          clubId: this.getReduxData().selectedFixtureDetails?.clubId ?? 0,
          matchId: this.getReduxData().selectedFixtureDetails?.matchId ?? 0,
        })
      ),
    ]);

    if (saveResult?.responseState) {
      this.cricketController.calculateCurrentInningsData();

      dispatch(setAddedTeamOnePlayers([]));
      dispatch(setAddedTeamTwoPlayers([]));
      dispatch(setRemovedTeamOnePlayers([]));
      dispatch(setRemovedTeamTwoPlayers([]));

      if (
        removedTeamOnePlayers?.length > 0 &&
        removedTeamTwoPlayers?.length > 0
      ) {
        return `${
          removedTeamOnePlayers?.length
        } players removed successfully in ${
          this.getReduxData().matchData?.teamOneName
        } and ${
          removedTeamTwoPlayers?.length
        } players removed successfully in ${
          this.getReduxData().matchData?.teamTwoName
        }.`;
      } else if (removedTeamOnePlayers?.length > 0) {
        return `${
          removedTeamOnePlayers?.length
        } players removed successfully in ${
          this.getReduxData().matchData?.teamOneName
        }.`;
      } else if (removedTeamTwoPlayers?.length > 0) {
        return `${
          removedTeamTwoPlayers?.length
        } players removed successfully in ${
          this.getReduxData().matchData?.teamTwoName
        }`;
      }
    }
  }
}

/** utils */

export const convertObjectToArrayReturnId = (data: KeyValue): string[] => {
  if (_.isEmpty(data)) return [];
  return _.sortBy(
    Object.entries(data).map(([id, value]) => id),
    "value"
  );
};

const removeNewPlayersFromSelectedPlayers = ({
  selectedPlayers,
  newPlayers,
}: {
  selectedPlayers: string[];
  newPlayers: AddNewPlayers[];
}) => {
  const newPlayerIds = newPlayers?.map((player) =>
    player.newPlayerId?.toString()
  );

  const updatedTeam1Players = selectedPlayers?.filter(
    (playerId) => !newPlayerIds.includes(String(playerId))
  );

  return updatedTeam1Players;
};
