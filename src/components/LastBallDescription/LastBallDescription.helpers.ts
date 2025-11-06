import { BallObject } from "../../interfaces/ScoringInterface";
import store from "../../store/store";
import { wicketTypes } from "../../utils/common";
import { getGlReduxState } from "../../utils/perf-improvement/gl-redux/gl-redux";

export const getLastBallDescription = (
  ballsObject: BallObject[]
): { title: string; subTitle: string } => {
  const ballObjectLength = ballsObject?.length;
  const totalState = getGlReduxState();
  // const totalState = store.getState();

  const teamPlayers = {
    ...totalState?.continueScoring?.battingTeamPlayers,
    ...totalState?.continueScoring?.bowlingTeamPlayers,
  };
  const isSuperOverClicked = totalState.continueScoring.isSuperOverClicked;

  const superOverBalls = ballsObject?.filter((item) => item?.isSuperOver === 1);

  const lastBall = isSuperOverClicked
    ? superOverBalls[superOverBalls?.length - 1]
    : ballsObject[ballObjectLength - 1];

  if (lastBall?.ballType === "Bowler Run-up Start" && lastBall?.bowler) {
    return {
      title: `${
        teamPlayers?.[lastBall?.bowler?.toString()]
      } begins the run-up `,
      subTitle: "",
    };
  } else if (lastBall?.ballType === "Bowler Run-up Stop" && lastBall?.bowler) {
    return {
      title: `${teamPlayers?.[lastBall?.bowler?.toString()]} stops the run-up `,
      subTitle: "",
    };
  } else if (lastBall?.ballRequestFrom === "drsUmpireReview") {
    return {
      title: (lastBall?.comment ?? "")?.replace?.(/<[^>]*>/g, ""),
      subTitle: "",
    };
  } else if (
    lastBall?.comment !== "" &&
    lastBall?.comment?.includes("comes to the crease") &&
    lastBall?.batsman &&
    !lastBall?.runner
  ) {
    return {
      title: `${teamPlayers?.[lastBall?.batsman?.toString()]} on strike now.`,
      subTitle: "",
    };
  } else if (
    lastBall?.comment !== "" &&
    lastBall?.comment?.includes("comes to the crease") &&
    lastBall?.batsman &&
    lastBall?.runner
  ) {
    return {
      title: `${
        teamPlayers?.[lastBall?.runner?.toString()]
      } at the non-striking end.`,
      subTitle: "",
    };
  } else if (
    lastBall?.comment !== "" &&
    lastBall?.comment?.includes("comes into the attack.") &&
    lastBall?.bowler
  ) {
    return {
      title: `${
        teamPlayers?.[lastBall?.bowler?.toString()]
      } comes into attack.`,
      subTitle: "",
    };
  } else if (
    lastBall?.outMethod &&
    lastBall?.outMethod !== "" &&
    lastBall?.outPerson &&
    lastBall?.bowler
  ) {
    return {
      title: `WICKET! ${
        teamPlayers?.[lastBall?.bowler?.toString()]
      } to ${teamPlayers?.[lastBall?.outPerson?.toString()]?.trim()}, `,
      subTitle: wicketTypes?.[lastBall?.outMethod],
    };
  } else if (
    lastBall?.batsman &&
    lastBall?.bowler &&
    (lastBall?.ballType === "Add Penalties" ||
      lastBall?.ballType === "Remove Penalties")
  ) {
    return {
      title: `${teamPlayers?.[lastBall?.bowler?.toString()]} to ${
        teamPlayers?.[lastBall?.batsman?.toString()]
      }, `,
      subTitle: `PENALTY`,
    };
  } else if (lastBall?.batsman && lastBall?.bowler) {
    return {
      title: `${teamPlayers?.[lastBall?.bowler?.toString()]} to ${
        teamPlayers?.[lastBall?.batsman?.toString()]
      }, `,
      subTitle: `${lastBall?.runs} ${lastBall?.runs === 1 ? "run" : "runs"}`,
    };
  }

  return { title: "", subTitle: "" };
};
