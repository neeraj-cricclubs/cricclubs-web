import { BallObject } from "../interfaces/ScoringInterface";
import { setActionsBeforeBall } from "../store/slices/continueScoringSlice";
import { glDispatch } from "./perf-improvement/gl-redux/gl-redux";
import { BATTER, BOWLER, RUNNER } from "./strings";

export const ACTION_LOGS = {
  // Ball Actions
  EDIT_BALLS_OPENED: "clicked on Edit Balls",
  EDIT_BALL_SAVE: (ballObject: BallObject) => {
    const {
      ballType,
      ballId,
      runs,
      batsman,
      runner,
      bowler,
      inningsNumber,
      over,
      ball,
      outMethod,
      outPerson,
      clientId,
    } = ballObject;

    const data = [
      { label: "ballId", value: ballId },
      { label: BATTER, value: batsman },
      { label: RUNNER, value: runner },
      { label: BOWLER, value: bowler },
      { label: "inningsNumber", value: inningsNumber },
      { label: "over", value: over },
      { label: "ball", value: ball },
      { label: "outMethod", value: outMethod },
      { label: "outPerson", value: outPerson },
      { label: "ClientId", value: clientId },
    ];

    return `clicked on Edit Ball Edit Save ${ballType} ${runs} runs,  ${data
      ?.map((item) => `${item?.label} - ${item?.value}`)
      .join(", ")}`;
  },
  EDIT_ADD_BALL_OPENED: `Clicked on Add Ball in Edit Balls`,
  EDIT_ADD_BALL_SAVE: (ballObject: BallObject) => {
    const {
      ballType,
      ballId,
      runs,
      batsman,
      runner,
      bowler,
      inningsNumber,
      over,
      ball,
      outMethod,
      outPerson,
      clientId,
    } = ballObject;

    const data = [
      { label: "ballId", value: ballId },
      { label: BATTER, value: batsman },
      { label: RUNNER, value: runner },
      { label: BOWLER, value: bowler },
      { label: "inningsNumber", value: inningsNumber },
      { label: "over", value: over },
      { label: "ball", value: ball },
      { label: "outMethod", value: outMethod },
      { label: "outPerson", value: outPerson },
      { label: "ClientId", value: clientId },
    ];

    return `clicked on Edit Ball Edit Save ${ballType} ${runs} runs,  ${data
      ?.map((item) => `${item?.label} - ${item?.value}`)
      .join(", ")}`;
  },
  EDIT_BALL_DELETE: "clicked on Edit Balls Deleted balls",
  EDIT_BALL_DELETE_SAVE: (clientId: number) =>
    `Clicked on delete ball confirm - clientId : ${clientId}`,
  EDIT_BALL_SWAP_PLAYERS: "clicked on Edit Ball Swap Players",
  EDIT_BALL_CHANGE_BOWLER: (bowlerName: string) =>
    `clicked on EditBall Change Bowler to ${bowlerName}`,
  EDIT_BALL_CHANGE_BATTER_RUNNER: (batter: string, runner: string) =>
    `clicked on EditBall Change Batter to ${batter}, Runner to ${runner}`,
  EDIT_BALL_WICKET: (wicketType: string) =>
    `clicked on EditBall Wicket - ${wicketType}`,

  // End Over / Match / Session
  END_OVER: "clicked on End Over",
  SAVE_END_OVER: "clicked on Save End Over",
  CANCEL_END_OVER: "clicked on Cancel End Over",
  END_MATCH_ACTION: "clicked on Actions End Match",
  END_MATCH_WINNER: (winner: string) => `End Match Winner - ${winner}`,
  SAVE_END_MATCH_REGULAR: "clicked on Save Regular End Match",
  SAVE_END_MATCH_SUMMARY: "clicked on Save Update Match Summary End Match",
  CANCEL_END_MATCH: "clicked on Cancel End Match",
  END_SCORING_SESSION_ACTION: "clicked on Actions End Scoring Session",
  SAVE_END_SCORING_SESSION: "clicked on Save End Scoring Session",
  CANCEL_END_SCORING_SESSION: "clicked on Cancel End Scoring Session",

  // Player Management
  ADD_PLAYERS_MODAL: "clicked on Add Players Modal",
  SAVE_ADD_PLAYERS: "clicked on Save Add Players",
  CANCEL_ADD_PLAYERS: "clicked on Cancel Add Players",
  REMOVE_PLAYERS_MODAL: "clicked on Remove Players",
  SAVE_REMOVE_PLAYERS: "clicked on Save Remove Players",
  CANCEL_REMOVE_PLAYERS: "clicked on Cancel Remove Players",
  ADD_CLUB_PLAYERS_MODAL: "clicked on Add Players From Club Modal",
  SAVE_ADD_CLUB_PLAYERS_TEAM1: (teamPlayersIds: string) =>
    `clicked on Save Add Players from Club Team1 - ${teamPlayersIds}`,
  SAVE_ADD_CLUB_PLAYERS_TEAM2: (teamPlayersIds: string) =>
    `clicked on Save Add Players from Club Team2 - ${teamPlayersIds}`,
  CANCEL_ADD_CLUB_PLAYERS: "clicked on Cancel Add Players from Club",
  TEAM1_ADD_PLAYERS: (teamPlayersIds: string) =>
    `Add Players Team1 : ${teamPlayersIds}`,
  TEAM2_ADD_PLAYERS: (teamPlayersIds: string) =>
    `Add Players Team2 : ${teamPlayersIds}`,
  TEAM1_ADD_NEW_PLAYERS: "Add New Players Team1",
  TEAM2_ADD_NEW_PLAYERS: "Add New Players Team2",
  TEAM1_REMOVE_PLAYERS: (teamPlayersIds: string) =>
    `Remove Players Team1 : ${teamPlayersIds}`,
  TEAM2_REMOVE_PLAYERS: (teamPlayersIds: string) =>
    `Remove Players Team2 : ${teamPlayersIds}`,

  // Impact Players, WK, Retire
  IMPACT_PLAYER_ACTION: "clicked on Actions Impact Player",
  SAVE_IMPACT_PLAYERS: (impactIn: string, impactOut: string) =>
    `clicked on Save Impact Players: In-${impactIn}, out-${impactOut}`,
  CANCEL_IMPACT_PLAYERS: "clicked on Cancel Impact Players",
  REPLACE_WK_ACTION: "clicked on Actions Replace Wicket Keeper",
  REPLACE_WK: (newWK: string) => `clicked on Replace Wicket ${newWK}`,
  CANCEL_REPLACE_WK: "clicked on Cancel Replace Wicket Keeper",
  RETIRE_BATTER: "clicked on Retire Batter",
  SAVE_RETIRE_BATTER: (batter: string) =>
    `clicked on Save Retire Batter: ${batter}`,
  CANCEL_RETIRE_BATTER: "clicked on Cancel Retire Batter",
  RETIRE_BOWLER: "clicked on Retire Bowler",
  SAVE_RETIRE_BOWLER: `clicked on Save Retire Bowler`,
  CANCEL_RETIRE_BOWLER: "clicked on Cancel Retire Bowler",

  // Toss/Inning
  CHANGE_TOSS: "clicked on Change Toss",
  SAVE_TOSS: (winner: number, battingFirst: number) =>
    `clicked on Save Toss: ${winner} Batting: ${battingFirst}`,
  CANCEL_TOSS: "clicked on Cancel Toss",
  START_INNING: (inningNumber: number) =>
    `clicked on Start Inning ${inningNumber}`,

  CONTINUE_FIRST_INNING: `Clicked on Actions Continue First Innings`,
  CONTINUE_SECOND_INNING: `Clicked on Actions Continue Second Innings`,
  ADD_PLAYER_ACTIONS: `Clicked on Add Players from Actions`,

  // Over & Ball Settings
  CHANGE_MAX_OVERS: "clicked on Change max overs",
  SAVE_MAX_OVERS: (overs: number) =>
    `clicked on Save Change Max Overs to ${overs}`,
  CANCEL_MAX_OVERS: "clicked on Cancel Change Max Overs",
  CHANGE_BALLS_PER_OVER: "clicked on Change Balls Per Over",
  SAVE_BALLS_PER_OVER: (balls: number) =>
    `clicked on Save Change Balls Per Over to ${balls}`,
  CANCEL_BALLS_PER_OVER: "clicked on Cancel Change Balls Per Over",
  CHANGE_MAX_BALLS_PER_OVER: "clicked on Change Max Balls Per Over",
  SAVE_MAX_BALLS_PER_OVER: (balls: number) =>
    `clicked on Save Change Max Balls Per Over to ${balls}`,
  CANCEL_MAX_BALLS_PER_OVER: "clicked on Cancel Change Max Balls Per Over",
  CHANGE_RUNS_FOR_WIDE: "clicked on Change runs for wide",

  CANCEL_CHANGE_RUNS_FOR_WIDE: "clicked on Cancel Change runs for wide",

  CHANGE_RUNS_FOR_NOBALL: "clicked on Change runs for Noball",

  CANCEL_CHANGE_RUNS_FOR_NOBALL: "clicked on Cancel Change runs for Noball",

  CLICKED_EXTRAS_TYPE: (type: string) =>
    `Clicked on Count extras as good ball type - ${type}`,

  SAVE_IGNORE_LAST_OVERS: (overs: string, ballType: string) =>
    `Clicked on gnore${ballType}LastOvers - ${overs}`,

  // Extras
  OPEN_WIDES_MODAL: "clicked on Wides Modal",
  SAVE_WIDES: (data: string) => `clicked on ${data}`,
  CANCEL_WIDES: "clicked on Wides Cancel",
  OPEN_NOBALL_MODAL: "clicked on NoBall Modal",
  SAVE_NOBALL: (data: string) => `clicked on ${data}`,
  CANCEL_NOBALL: "clicked on NoBall Cancel",
  OPEN_BYES_MODAL: "clicked on Byes Modal",
  SAVE_BYES: (runs: number) => `clicked on Byes Save with ${runs} runs`,
  CANCEL_BYES: "clicked on Byes Cancel",

  OPEN_LEG_BYES_MODAL: "clicked on Leg Byes Modal",
  SAVE_LEG_BYES: (runs: number) => `clicked on Leg Byes Save with ${runs} runs`,
  CANCEL_LEG_BYES: "clicked on Leg Byes Cancel",

  OPEN_PENALTY_MODAL: "clicked on Penalty Modal",
  SAVE_PENALTY: (data: string) => `clicked on Save ${data}`,
  CANCEL_ADD_PENALTY: "clicked on Add Penalty Cancel",

  OPEN_WICKET_SCREEN: "clicked on Wicket",
  SAVE_WICKET: (type: string) => `clicked on Wicket Save ${type}`,

  CANCEL_CHANGE_RUNS_FOR: "clicked on Cancel Change Runs for",
  SAVE_CHANGE_RUNS_FOR_WIDE: (runs: number) =>
    `clicked on Save Change Runs for Wide: ${runs}`,
  SAVE_CHANGE_RUNS_FOR_NOBALL: (runs: number) =>
    `clicked on Save Change Runs for NoBall: ${runs}`,

  CLICKED_OVERLAY_CONTROLS: "Clicked on overlay controls",

  // Pitchmap

  WAGON_WHEEL_OPENED: "Wagon Wheel opened",
  WAGON_WHEEL_CANCEL: "Wagon Wheel Cancel",
  SAVE_WAGON_WHEEL: "clicked on Save Wagon Wheel",
  SAVE_PITCHMAP: "clicked on Save Pitchmap",
  PITCHMAP_OPENED: "pitchMap Directions opened",
  PITCHMAP_CANCEL: "pitchMap Directions Cancel",

  // Comment
  COMMENT_BUTTON: "clicked on Comment",
  MATCH_COMMENT_SAVE: "clicked on Match level Comment Save",
  COMMENT_SAVE: (comment: string) => `clicked on Comment Save: "${comment}"`,
  COMMENT_CANCEL: "clicked on Comment Cancel",

  // Selections
  EDIT_SELECT_BATSMAN: "clicked on Edit selectBatsman",
  EDIT_SELECT_RUNNER: "clicked on Edit selectRunner",
  EDIT_SELECT_BOWLER: "clicked on Edit selectBowler",
  EDIT_SELECT_PREV_BOWLER: "clicked on Edit selectBowler",

  SELECT_BATSMAN: `clicked on selectBatsman`,
  SELECT_RUNNER: `clicked on selectRunner`,
  SELECT_BOWLER: `clicked on selectBowler`,
  SELECT_PLAYER_SAVE: (playerRole: string) =>
    `clicked on Select Player Save ${playerRole}`,
  SELECT_PLAYER_CANCEL: (playerRole: string) =>
    `clicked on Select Player Cancel ${playerRole}`,

  // Misc
  SETTINGS_SCREEN: "clicked on Settings",
  SUPPORT_BUTTON: "clicked on Support",
  ACTIONS_TARGET_RUNS: "clicked on Actions Target Runs",
  SAVE_TARGET_RUNS: (runs: number, overs: number) =>
    `clicked on Save Target Runs: ${runs}, Overs: ${overs}`,
  CANCEL_TARGET_RUNS: "clicked on Cancel Target Runs",
  DELAYED_MATCH: "clicked on Delayed Match",
  CANCEL_DELAYED_MATCH: "clicked on Cancel Delayed Match",
  SAVE_DELAYED_MATCH: (overs: string, balls: string) =>
    `clicked on Save Delayed Match - Overs: ${overs}, Balls: ${balls}`,
  DELETE_DELAYED_MATCH: (ballClientId: number) =>
    `clicked on Delete Delayed Match - ballClientId: ${ballClientId}`,
  ADD_ONE_BALL: "clicked on +1 Ball",
  SHORT_OVER: "clicked on Short over",
  CANCEL_SHORT_OVER: "clicked on Cancel Short over",
  SAVE_SHORT_OVER: `clicked on Save Short over`,
  SCORECARD: "clicked on Scorecard",
  END_SCORING_SESSION: "clicked on EndScoringSession",
  SWAP_PLAYERS: `clicked on Swap Players`,
  RUNS_CLICK: (runs: string) => `${runs} clicked`,
  DELETE_BALLS: "clicked on delete Balls",
  DELETE_BALLS_IN_SERVER: "Delete ball in server ",
  DELETE_BALLS_IN_SERVER_AFTER_NETWORK_RESTORE:
    "Delete ball in server after network restore",
  SAVE_BALLS_IN_SERVER: "Save ball in server",
  MAX_BALLS_REACHED:
    "reached max balls per Over, adding bowler count balls if over is not completed",

  // App
  APP_INIT: (version: string) =>
    `Initializing scoring page with App version ${version}`,

  CLICKED_ON_DRS_REVIEW: "clicked on DRS Review",
  CLICKED_ON_DRS_REVIEW_SAVE: "clicked on DRS Review Save",
  CLICKED_ON_DRS_REVIEW_CANCEL: "clicked on DRS Review Cancel",
  MODAL_OPENED_UNSAVED_BALLS_MODAL: "Unsaved Balls Modal Opened",
  SAVE_OFFLINE_BALLS: "Clicked on Save offline balls to server",
  CANCEL_OFFLINE_BALLS: "Clicked on Cancel offline balls to server",
};

export const addActionsBeforeBallSave = (action: string) => {
  const dateId = new Date();
  let tempDateTime =
    dateId.getHours() +
    ":" +
    dateId.getMinutes() +
    ":" +
    dateId.getSeconds() +
    ":" +
    dateId.getMilliseconds();

  glDispatch(setActionsBeforeBall(tempDateTime + " - " + action));
};
