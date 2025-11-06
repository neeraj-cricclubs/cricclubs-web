import {
  deleteBallThunk,
  getBallsThunk,
  getPlayerStatsThunk,
} from "../api/thunks/continueScoringThunk";
import {
  BallObject,
  IdValue,
  InningsDetails,
} from "../interfaces/ScoringInterface";
import { Wickets } from "../screens/WicketsScreenV1";
import { AllInningsDetails } from "../store/slices/continueScoringSlice";
import { battingAverage } from "../utils/cricketUtils";
import { triggerForceUpdateForCreateBall } from "../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import {
  getGlReduxState,
  glDispatch,
  glUnwrapResult,
} from "../utils/perf-improvement/gl-redux/gl-redux";
import {
  ALL_OVERS,
  CURRENT_BALL,
  CURRENT_OVER,
  SELECT_BATTER,
  SELECT_BOWLER,
  SELECT_RUNNER,
} from "../utils/strings";
import { CricketController } from "./CricketController";
import { OfflineController } from "./OfflineController";

export interface WicketItem {
  id: string;
  value: string;
}

export interface Extras {
  "Good Ball": WicketItem[];
  Bye: WicketItem[];
  "Leg Bye": WicketItem[];
  Wide: WicketItem[];
  "No Ball of Bat": WicketItem[];
  "No Ball": WicketItem[];
  "No Ball Bye": WicketItem[];
  "No Ball Leg Bye": WicketItem[];
  "Good No Ball Bye": WicketItem[];
  "Good No Ball Leg Bye": WicketItem[];
  "Add Penalties": WicketItem[];
  "Remove Penalties": WicketItem[];
}

const noBallData = {
  "No Ball Bye": [
    {
      id: "NB+1",
      value: "NB+1",
    },
    {
      id: "NB+2",
      value: "NB+2",
    },
    {
      id: "NB+3",
      value: "NB+3",
    },
    {
      id: "NB+4",
      value: "NB+4",
    },
    {
      id: "NB+5",
      value: "NB+5",
    },
    {
      id: "NB+6",
      value: "NB+6",
    },
    {
      id: "NB+7",
      value: "NB+7",
    },
    {
      id: "NB+8",
      value: "NB+8",
    },
    {
      id: "NB+9",
      value: "NB+9",
    },
  ],

  "No Ball Leg Bye": [
    {
      id: "NB+1",
      value: "NB+1",
    },
    {
      id: "NB+2",
      value: "NB+2",
    },
    {
      id: "NB+3",
      value: "NB+3",
    },
    {
      id: "NB+4",
      value: "NB+4",
    },
    {
      id: "NB+5",
      value: "NB+5",
    },
    {
      id: "NB+6",
      value: "NB+6",
    },
    {
      id: "NB+7",
      value: "NB+7",
    },
    {
      id: "NB+8",
      value: "NB+8",
    },
    {
      id: "NB+9",
      value: "NB+9",
    },
  ],
};

const balltypes = ["Bowler Run-up Start", "Bowler Run-up Stop"];

export const wickets: WicketItem[] = [
  { id: "b", value: Wickets.Bowled },
  { id: "ct", value: Wickets.Catch_Fielder },
  { id: "ctw", value: Wickets.Catch_Wicket_Keeper },
  { id: "lbw", value: Wickets.LBW },
  { id: "st", value: Wickets.Stumped },
  { id: "ro", value: Wickets.Run_Out },
  { id: "ht", value: Wickets.Hit_Wicket },
  { id: "hdb", value: Wickets.Handled_Ball },
  { id: "hbt", value: Wickets.Hit_Ball_Twice },
  { id: "to", value: Wickets.Timed_Out },
  { id: "mk", value: Wickets.Run_Out_Mankad },
  { id: "obf", value: Wickets.Obstructing_The_Field },
  { id: "rto", value: Wickets.Retired_Out },
];

export const wicketIdByType = {
  [Wickets.Bowled]: "b",
  [Wickets.Catch_Fielder]: "ct",
  [Wickets.Catch_Wicket_Keeper]: "ctw",
  [Wickets.LBW]: "lbw",
  [Wickets.Stumped]: "st",
  [Wickets.Run_Out]: "ro",
  [Wickets.Hit_Wicket]: "ht",
  [Wickets.Handled_Ball]: "hdb",
  [Wickets.Hit_Ball_Twice]: "hbt",
  [Wickets.Timed_Out]: "to",
  [Wickets.Run_Out_Mankad]: "mk",
  [Wickets.Obstructing_The_Field]: "obf",
  [Wickets.Retired_Out]: "rto",
};

export const ballTypes: { id: string; value: string }[] = [
  { id: "Wide", value: "Wide" },
  { id: "No Ball", value: "No Ball" },
  { id: "Bye", value: "Bye" },
  { id: "Leg Bye", value: "Leg Bye" },
  { id: "Penalties", value: "Penalties" },
  { id: "Good Ball", value: "Good Ball" },
  { id: "In Progress", value: "In Progress" },
  { id: "Bowler Count Ball", value: "Bowler Count Ball" },
  { id: "No Count Ball", value: "No Count Ball" },
  // { id: "No Ball of Bat", value: "No Ball of Bat" },
  // { id: "Add Penalties", value: "Add Penalties" }, //Removed add from above list
  // { id: "Remove Penalties", value: "Remove Penalties" },
  // { id: "Good No Ball Bye", value: "Good No Ball Bye" },
  // { id: "Good No Ball Leg Bye", value: "Good No Ball Leg Bye" },
  // { id: "No Ball Bye", value: "No Ball Bye" },
  // { id: "No Ball Leg Bye", value: "No Ball Leg Bye" },
];

export class EditBallController {
  constructor() {}

  cricketController = new CricketController();

  getReduxData() {
    /*
     * Plainly alias the state to glRedux state since only continueScoring,
     * liveScoring & actionsData slices are referenced
     */
    const totalState = getGlReduxState();

    const ballsData = totalState.continueScoring.ballsData;
    const duplicateBallsData = totalState.continueScoring.duplicateBallsData;
    const matchData = totalState.continueScoring.liveMatchDetails;
    const currentOverNumber =
      totalState.continueScoring.currentRunningOverNumber;
    const playerStats = totalState.continueScoring.playerStats;
    const outPlayersList = totalState.continueScoring.outPlayersList;
    const selectedMatchDetails = totalState.liveScoring.selectedClub;
    const matchInningsData = totalState.continueScoring.allInningsData;
    const inningsNumber = totalState.continueScoring.currentInningsNumber;
    const isSuperOverClicked = totalState.continueScoring.isSuperOverClicked;
    const battingTeamPlayers = totalState.continueScoring.battingTeamPlayers;
    const bowlingTeamPlayers = totalState.continueScoring.bowlingTeamPlayers;
    const currentRunningOver = totalState.continueScoring.currentRunningOver;
    const currentInningScore = totalState.continueScoring.currentInningsScore;
    const currentInningsBalls = totalState.continueScoring.currentInningsBalls;
    const noballRuns =
      Number(totalState?.actions?.actionsData?.noballRuns) ?? 1;
    const maxBallsPerOver =
      Number(totalState?.actions?.actionsData?.maxBallsPerOver) ?? 6;
    const selectedFixtureDetails =
      totalState.liveScoring.selectedFixtureDetails;
    const isContinueFirstInningsClicked =
      totalState.continueScoring.isContinueFirstInnings;

    return {
      matchData,
      ballsData,
      noballRuns,
      playerStats,
      inningsNumber,
      outPlayersList,
      maxBallsPerOver,
      matchInningsData,
      currentOverNumber,
      duplicateBallsData,
      currentInningScore,
      isSuperOverClicked,
      battingTeamPlayers,
      bowlingTeamPlayers,
      currentRunningOver,
      currentInningsBalls,
      selectedMatchDetails,
      selectedFixtureDetails,
      isContinueFirstInningsClicked,
    };
  }

  async onClickDeleteBall({
    clientId,
    selectedInnings,
  }: {
    clientId: number;
    selectedInnings: number;
  }) {
    const offlineController = new OfflineController();

    offlineController.storeDeletedBall([clientId]);

    let ballInstances: number[] = [];

    if (this.getReduxData().inningsNumber === 1) {
      const ballObject = this.getReduxData().ballsData.inning1Balls.find(
        (item: BallObject) => item.clientId === clientId
      );

      ballInstances = [ballObject?.ballInstance];
    } else if (this.getReduxData().inningsNumber === 2) {
      const ballObject = this.getReduxData().ballsData.inning2Balls.find(
        (item: BallObject) => item.clientId === clientId
      );

      ballInstances = [ballObject?.ballInstance];
    } else if (this.getReduxData().inningsNumber === 3) {
      const ballObject = this.getReduxData().ballsData.inning3Balls.find(
        (item: BallObject) => item.clientId === clientId
      );

      ballInstances = [ballObject?.ballInstance];
    } else if (this.getReduxData().inningsNumber === 4) {
      const ballObject = this.getReduxData().ballsData.inning4Balls.find(
        (item: BallObject) => item.clientId === clientId
      );

      ballInstances = [ballObject?.ballInstance];
    }

    const data = {
      clientIds: [clientId],
      ballInstance: ballInstances,
      isDeleted: true,
      inningsNumber: this.getReduxData().inningsNumber,
    };

    await Promise.all([
      await glDispatch(
        deleteBallThunk({
          clubId: this.getReduxData().selectedFixtureDetails?.clubId ?? 0,
          data,
          offlineController,
        })
      ),
      await glDispatch(
        getBallsThunk({
          clubId: this.getReduxData().selectedFixtureDetails?.clubId ?? 0,
          matchId: this.getReduxData().selectedFixtureDetails?.matchId ?? 0,
        })
      ),
    ]);

    this.cricketController.calculateCurrentInningsData();
  }

  async onClickSaveBalls({
    playerRole,
    selectedBall,
    changedPlayer,
    selectedPlayer,
    isAllBallsSelected,
    selectedBowlerType,
  }: {
    playerRole?: "Select Batter" | "Select Runner" | "Select Bowler";
    selectedPlayer: number;
    changedPlayer: IdValue;
    isAllBallsSelected: boolean;
    selectedBowlerType: string;
    selectedBall?: BallObject;
  }) {
    const {
      currentInningsBalls: currentInningBalls,
      battingTeamPlayers,
      bowlingTeamPlayers,
      selectedFixtureDetails,
    } = this.getReduxData();

    if (playerRole == SELECT_BATTER) {
      if (Number(selectedPlayer) !== Number(changedPlayer?.id)) {
        if (isAllBallsSelected) {
          let updatedBallsArray = [];

          for (let i = 0; i < currentInningBalls.length; i++) {
            const tempBall = { ...currentInningBalls[i] };

            if (tempBall?.batsman === Number(selectedPlayer)) {
              tempBall.batsman = Number(changedPlayer?.id);
              tempBall.isSaved = false;
              updatedBallsArray.push(tempBall);
            }

            if (tempBall?.runner === Number(selectedPlayer)) {
              tempBall.runner = Number(changedPlayer?.id);
              tempBall.isSaved = false;
              updatedBallsArray.push(tempBall);
            }

            if (tempBall?.ballType === "Auto Comment Ball") {
              const batsmanName = battingTeamPlayers?.[selectedPlayer] + "</b>";

              if (
                tempBall?.comment &&
                tempBall?.comment?.includes(batsmanName?.trim())
              ) {
                const response = glUnwrapResult(
                  await glDispatch(
                    getPlayerStatsThunk({
                      playerId: Number(changedPlayer?.id),
                      seriesType: selectedFixtureDetails?.seriesType ?? "",
                    })
                  )
                );

                if (response?.responseState) {
                  let comment =
                    response?.data?.battingStats?.length > 0
                      ? `<b>${
                          changedPlayer?.value
                        }</b>, comes to the crease. </br> MAT:${
                          response?.data?.battingStats?.[0]?.matches
                        } | RUNS:${
                          response?.data?.battingStats?.[0]?.runsScored
                        } | AVG:${battingAverage({
                          runsScored:
                            response?.data?.battingStats?.[0]?.runsScored,
                          innings: response?.data?.battingStats?.[0]?.innings,
                          notOuts: response?.data?.battingStats?.[0]?.notOuts,
                        })} | HR:${
                          response?.data?.battingStats?.[0]?.highestScore
                        }`
                      : `<b>${changedPlayer?.value}</b>, comes to the crease.`;

                  tempBall.comment = comment;
                  tempBall.isSaved = false;
                  tempBall.ballRequestFrom = "ChangeBatsmanBallApp";
                }

                updatedBallsArray.push(tempBall);
              }
            }
          }

          await this.cricketController.saveBallsInSever(updatedBallsArray);
        } else {
          const updatedBallObject = {
            ...selectedBall,
            ballRequestFrom: "ChangeBatsmanBallApp",
            batsman: Number(changedPlayer?.id),
            isSaved: false,
          };

          await this.cricketController.saveBallsInSever([
            updatedBallObject as BallObject,
          ]);
        }
      }
    } else if (playerRole == SELECT_RUNNER) {
      if (Number(selectedPlayer) !== Number(changedPlayer?.id)) {
        if (isAllBallsSelected) {
          let updatedBallsArray = [];

          for (let i = 0; i < currentInningBalls.length; i++) {
            const tempBall = { ...currentInningBalls[i] };

            if (tempBall?.batsman === Number(selectedPlayer)) {
              tempBall.batsman = Number(changedPlayer?.id);
              tempBall.isSaved = false;
              updatedBallsArray.push(tempBall);
            }

            if (tempBall?.runner === Number(selectedPlayer)) {
              tempBall.runner = Number(changedPlayer?.id);
              tempBall.isSaved = false;
              updatedBallsArray.push(tempBall);
            }

            if (tempBall?.ballType === "Auto Comment Ball") {
              const batsmanName = battingTeamPlayers?.[selectedPlayer] + "</b>";

              if (
                tempBall?.comment &&
                tempBall?.comment?.includes(batsmanName?.trim())
              ) {
                const response = glUnwrapResult(
                  await glDispatch(
                    getPlayerStatsThunk({
                      playerId: Number(changedPlayer?.id),
                      seriesType: selectedFixtureDetails?.seriesType ?? "",
                    })
                  )
                );

                if (response?.responseState) {
                  let comment =
                    response?.data?.battingStats?.length > 0
                      ? `<b>${
                          changedPlayer?.value
                        }</b>, comes to the crease. </br> MAT:${
                          response?.data?.battingStats?.[0]?.matches
                        } | RUNS:${
                          response?.data?.battingStats?.[0]?.runsScored
                        } | AVG:${battingAverage({
                          runsScored:
                            response?.data?.battingStats?.[0]?.runsScored,
                          innings: response?.data?.battingStats?.[0]?.innings,
                          notOuts: response?.data?.battingStats?.[0]?.notOuts,
                        })} | HR:${
                          response?.data?.battingStats?.[0]?.highestScore
                        }`
                      : `<b>${changedPlayer?.value}</b>, comes to the crease.`;

                  tempBall.comment = comment;
                  tempBall.isSaved = false;
                  tempBall.ballRequestFrom = "ChangeBatsmanBallApp";
                }

                updatedBallsArray.push(tempBall);
              }
            }
          }

          await this.cricketController.saveBallsInSever(updatedBallsArray);
        } else {
          const updatedBallObject = {
            ...selectedBall,
            ballRequestFrom: "ChangeBatsmanBallApp",
            runner: Number(changedPlayer?.id),
            isSaved: false,
          };

          await this.cricketController.saveBallsInSever([
            updatedBallObject as BallObject,
          ]);
        }
      }
    } else if (playerRole == SELECT_BOWLER) {
      if (Number(selectedPlayer) !== Number(changedPlayer?.id)) {
        if (selectedBowlerType === CURRENT_BALL) {
          const updatedBallObject = {
            ...selectedBall,
            ballRequestFrom: "ChangeBowlerBallApp",
            bowler: Number(changedPlayer?.id),
            isSaved: false,
          };

          await this.cricketController.saveBallsInSever([
            updatedBallObject as BallObject,
          ]);
        } else if (selectedBowlerType === CURRENT_OVER) {
          const currentOverBalls = currentInningBalls?.filter(
            (item) => item?.over === selectedBall?.over
          );

          let updatedBallsArray = [];

          for (let i = 0; i < currentOverBalls.length; i++) {
            const tempBall = { ...currentOverBalls[i] };

            if (
              tempBall?.bowler === Number(selectedPlayer) &&
              tempBall?.ballType !== "Auto Comment Ball"
            ) {
              tempBall.bowler = Number(changedPlayer?.id);
              tempBall.isSaved = false;
              tempBall.ballRequestFrom = "ChangeBowlerOverApp";
              updatedBallsArray.push(tempBall);
            }
            if (
              tempBall?.ballType === "Auto Comment Ball" &&
              tempBall?.bowler === Number(selectedPlayer)
            ) {
              const bowlerName = bowlingTeamPlayers?.[selectedPlayer] + "</b>";

              if (
                tempBall?.comment &&
                tempBall?.comment?.includes(bowlerName?.trim())
              ) {
                const response = glUnwrapResult(
                  await glDispatch(
                    getPlayerStatsThunk({
                      playerId: Number(changedPlayer?.id),
                      seriesType: selectedFixtureDetails?.seriesType ?? "",
                    })
                  )
                );

                if (response?.responseState) {
                  let comment = `<b>${changedPlayer?.value}</b>, comes into the attack.`;

                  tempBall.bowler = Number(changedPlayer?.id);
                  tempBall.comment = comment;
                  tempBall.isSaved = false;
                }

                updatedBallsArray.push(tempBall);
              }
            }
          }

          await this.cricketController.saveBallsInSever(updatedBallsArray);
        } else if (selectedBowlerType === ALL_OVERS) {
          const currentOverBalls = currentInningBalls?.filter(
            (item) => item?.bowler === selectedBall?.bowler
          );

          let updatedBallsArray = [];

          for (let i = 0; i < currentOverBalls.length; i++) {
            const tempBall = { ...currentOverBalls[i] };

            if (
              tempBall?.ballType === "Auto Comment Ball" &&
              tempBall?.bowler === Number(selectedPlayer)
            ) {
              const bowlerName = bowlingTeamPlayers?.[selectedPlayer] + "</b>";

              if (
                tempBall?.comment &&
                tempBall?.comment?.includes(bowlerName?.trim())
              ) {
                const response = glUnwrapResult(
                  await glDispatch(
                    getPlayerStatsThunk({
                      playerId: Number(changedPlayer?.id),
                      seriesType: selectedFixtureDetails?.seriesType ?? "",
                    })
                  )
                );

                if (response?.responseState) {
                  let comment = `<b>${changedPlayer?.value}</b>, comes into the attack.`;

                  tempBall.bowler = Number(changedPlayer?.id);
                  tempBall.comment = comment;
                  tempBall.isSaved = false;
                }

                updatedBallsArray.push(tempBall);
              }
            } else if (tempBall?.bowler === Number(selectedPlayer)) {
              tempBall.bowler = Number(changedPlayer?.id);
              tempBall.isSaved = false;
              updatedBallsArray.push(tempBall);
            }
          }

          await this.cricketController.saveBallsInSever(updatedBallsArray);
        }
      }
    }

    await glDispatch(
      getBallsThunk({
        clubId: Number(selectedFixtureDetails?.clubId),
        matchId: Number(selectedFixtureDetails?.matchId),
      })
    );

    this.cricketController.calculateCurrentInningsData();

    triggerForceUpdateForCreateBall();
    // navigation.goBack();
  }

  /** utils */

  getBattingTeamPlayers(ball?: BallObject, selectedInnings?: number) {
    const team1Players = this.getReduxData().matchData?.players1;
    const team2Players = this.getReduxData().matchData?.players2;
    const followon = this.getReduxData().matchData?.isFollowon;

    if (ball) {
      const { batsman, runner } = ball;

      if (
        team1Players &&
        (Object.hasOwn(team1Players, Number(batsman)) ||
          Object.hasOwn(team1Players, Number(runner)))
      ) {
        return Object.entries(team1Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      } else if (
        team2Players &&
        (Object.hasOwn(team2Players, Number(batsman)) ||
          Object.hasOwn(team2Players, Number(runner)))
      ) {
        return Object.entries(team2Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
    } else {
      if (selectedInnings == 1 && team1Players) {
        return Object.entries(team1Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
      if (selectedInnings == 2 && team2Players) {
        return Object.entries(team2Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
      if (selectedInnings == 3 && team2Players && followon === 1) {
        return Object.entries(team2Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
      if (selectedInnings == 3 && team1Players && followon === 0) {
        return Object.entries(team1Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
      if (selectedInnings == 4 && team1Players && followon === 1) {
        return Object.entries(team1Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
      if (selectedInnings == 4 && team2Players && followon === 0) {
        return Object.entries(team2Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
    }

    return [];
  }

  getCurrentBallBattingTeamPlayers(ball: BallObject) {
    const { batsman, runner } = ball;

    const relevantIds = [batsman, runner];

    const bothTeamPlayers = {
      ...this.getReduxData().matchData?.players1,
      ...this.getReduxData().matchData?.players2,
    };

    return Object.entries(bothTeamPlayers)
      .filter(([key]) => relevantIds.includes(Number(key)))
      .map(([key, value]) => ({ id: Number(key), value }));
  }

  getCurrentBallBowlingTeamPlayers(
    ball?: BallObject,
    selectedInnings?: number
  ) {
    const team1Players = this.getReduxData().matchData?.players1;
    const team2Players = this.getReduxData().matchData?.players2;
    const followon = this.getReduxData().matchData?.isFollowon;

    if (ball) {
      const { bowler } = ball;
      if (team1Players && Object.hasOwn(team1Players, Number(bowler))) {
        return Object.entries(team1Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      } else if (team2Players && Object.hasOwn(team2Players, Number(bowler))) {
        return Object.entries(team2Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
    } else {
      if (selectedInnings == 1 && team2Players) {
        return Object.entries(team2Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
      if (selectedInnings == 2 && team1Players) {
        return Object.entries(team1Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
      if (selectedInnings == 3 && team1Players && followon === 1) {
        return Object.entries(team1Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
      if (selectedInnings == 3 && team2Players && followon === 0) {
        return Object.entries(team2Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
      if (selectedInnings == 4 && team2Players && followon === 1) {
        return Object.entries(team2Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
      if (selectedInnings == 4 && team1Players && followon === 0) {
        return Object.entries(team1Players).map(([key, value]) => ({
          id: Number(key),
          value,
        }));
      }
    }

    return [];
  }

  getPlayerById(id?: number): { id: number; value: string } | null {
    if (id === undefined) return null;

    const bothTeamPlayers = {
      ...this.getReduxData().matchData?.players1,
      ...this.getReduxData().matchData?.players2,
    };

    const playerName = bothTeamPlayers?.[id]?.trim();
    return playerName ? { id, value: playerName } : null;
  }

  getWicketValueById(id: string): IdValue | undefined {
    const wicket = wickets.find((item) => item.id === id);
    return wicket ? { id: wicket.id, value: wicket.value } : undefined;
  }

  generateInningsDataInEditBalls(
    inningNumber: number,
    isSuperOverClicked: boolean,
    currentInningBalls: BallObject[]
  ) {
    const seriesType = this.getReduxData().matchData?.seriesType;
    const isContinueFirstInningsClicked =
      this.getReduxData().isContinueFirstInningsClicked;

    const inningsNumber =
      seriesType === "2X" && isContinueFirstInningsClicked ? 2 : inningNumber;

    const inningsData = [];
    if (isSuperOverClicked) {
      for (let i = 1; i <= 2; i++) {
        inningsData.push({ id: i, value: `Innings ${i}` });
      }
    } else {
      for (let i = 1; i <= inningsNumber; i++) {
        if (i == inningsNumber && currentInningBalls.length == 0) break;
        else inningsData.push({ id: i, value: `Innings ${i}` });
      }
    }
    return inningsData;
  }

  generateOversDataInEditBalls(overNumber: number) {
    const oversData = [];
    for (let i = 0; i <= overNumber; i++) {
      oversData.push({ id: i + 1, value: i + 1 });
    }
    return oversData;
  }

  getBallsList({ inningsNumber }: { inningsNumber: number }) {
    const ballsData = this.getReduxData().ballsData;
    const duplicateBallsData = this.getReduxData().duplicateBallsData;

    const inning1WithoutSuperOverBalls =
      this.getReduxData().ballsData.inning1Balls?.filter(
        (item) => item?.isSuperOver == 0
      );

    const inning2WithoutSuperOverBalls =
      this.getReduxData().ballsData.inning2Balls?.filter(
        (item) => item?.isSuperOver == 0
      );

    if (inningsNumber === 1)
      return inning1WithoutSuperOverBalls?.length > 0
        ? ballsData?.inning1Balls
        : duplicateBallsData?.inning1Balls;
    else if (inningsNumber === 2)
      return inning2WithoutSuperOverBalls?.length > 0
        ? ballsData?.inning2Balls
        : duplicateBallsData?.inning2Balls;
    else if (inningsNumber === 3) return ballsData?.inning3Balls;
    else if (inningsNumber === 4) return ballsData?.inning4Balls;
  }

  getSelectedOverBalls({
    selectedInningBallsList,
    selectedOver,
  }: {
    selectedInningBallsList: BallObject[];
    selectedOver: number;
  }) {
    return selectedInningBallsList?.filter(
      (eachBall) =>
        eachBall?.over === selectedOver - 1 && eachBall.isSuperOver == 0
    );
  }

  getInningsData({
    allInningsData,
    selectedInning,
  }: {
    allInningsData: AllInningsDetails;
    selectedInning: number;
  }): InningsDetails {
    const inning1WithoutSuperOverBalls = this.getReduxData().isSuperOverClicked
      ? this.getReduxData().ballsData.inning1Balls?.filter(
          (item) => item?.isSuperOver == 0
        )?.length > 0
        ? this.getReduxData().ballsData.inning1Balls?.filter(
            (item) => item?.isSuperOver == 0
          )
        : this.getReduxData().duplicateBallsData.inning1Balls?.filter(
            (item) => item?.isSuperOver == 0
          )
      : this.getReduxData().ballsData.inning1Balls?.filter(
          (item) => item?.isSuperOver == 0
        );

    const inning2WithoutSuperOverBalls = this.getReduxData().isSuperOverClicked
      ? this.getReduxData().ballsData.inning2Balls?.filter(
          (item) => item?.isSuperOver == 0
        )?.length > 0
        ? this.getReduxData().ballsData.inning2Balls?.filter(
            (item) => item?.isSuperOver == 0
          )
        : this.getReduxData().duplicateBallsData.inning2Balls?.filter(
            (item) => item?.isSuperOver == 0
          )
      : this.getReduxData().ballsData.inning2Balls?.filter(
          (item) => item?.isSuperOver == 0
        );

    const inning1LastBallObj =
      inning1WithoutSuperOverBalls?.[inning1WithoutSuperOverBalls?.length - 1];

    const inning2LastBallObj =
      inning2WithoutSuperOverBalls?.[inning2WithoutSuperOverBalls?.length - 1];

    const inning3LastBallObj =
      this.getReduxData().ballsData.inning3Balls?.[
        this.getReduxData().ballsData.inning3Balls?.length - 1
      ];

    const inning4LastBallObj =
      this.getReduxData().ballsData.inning4Balls?.[
        this.getReduxData().ballsData.inning4Balls?.length - 1
      ];

    if (selectedInning === 1) {
      return {
        overs: `${inning1LastBallObj?.over}.${inning1LastBallObj?.ball}`,
        score: allInningsData?.firstInningsData?.score,
        wickets: allInningsData?.firstInningsData?.wickets,
      };
    } else if (selectedInning === 2) {
      return {
        overs: `${inning2LastBallObj?.over}.${inning2LastBallObj?.ball}`,
        score: allInningsData?.secondInningsData?.score,
        wickets: allInningsData?.secondInningsData?.wickets,
      };
    } else if (selectedInning === 3) {
      return {
        overs: `${inning3LastBallObj?.over}.${inning3LastBallObj?.ball}`,
        score: allInningsData?.thirdInningsData?.score,
        wickets: allInningsData?.thirdInningsData?.wickets,
      };
    } else if (selectedInning === 4) {
      return {
        overs: `${inning4LastBallObj?.over}.${inning4LastBallObj?.ball}`,
        score: allInningsData?.fourthInningsData?.score,
        wickets: allInningsData?.fourthInningsData?.wickets,
      };
    }
    return {
      overs: "0",
      score: 0,
      wickets: 0,
    };
  }

  getLastBall({ ballsData }: { ballsData: BallObject[] }) {
    let filteredBalls = ballsData?.filter(
      (item) => !["Auto Comment Ball", "No Count Ball"].includes(item?.ballType)
    );

    return filteredBalls?.[filteredBalls?.length - 1];
  }

  getNewBallObject(ballData: BallObject) {
    const data = { ...ballData };
    data.ballRequestFrom = "EditBallApp";
    data.isSaved = false;

    data.outMethod = "";
    data.outPerson = 0;
    data.wicketTaker1 = 0;
    data.wicketTaker2 = 0;

    return data;
  }

  getIsBallExist({
    ballsData,
    ballNumber,
    overNumber,
  }: {
    ballsData: BallObject[];
    ballNumber: number;
    overNumber: number;
  }) {
    return ballsData?.find(
      (item) =>
        !balltypes?.includes(item?.ballType) &&
        item.ball == ballNumber &&
        item.over == overNumber - 1
    );
  }
}
