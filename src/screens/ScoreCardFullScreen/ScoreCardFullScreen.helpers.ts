import { ScoreCardController } from "../../controllers/ScoreCardController";
import { Batting, Bowling, Extras } from "../../interfaces/ScoreCardInterface";
import {
  calculateEconomy,
  calculateOverNumber,
  calculateStrikeRate,
} from "../../utils/cricketUtils";

export const transformBattingPlayerData = (playersData: Batting[]) => {
  const scorecardController = new ScoreCardController();
  return playersData
    ?.filter((player) => player.outStringNoLink !== "DNB")
    ?.map((player) => ({
      name: `${player?.firstName} ${player?.lastName}`,
      logo: player?.profilepic_file_path,
      details: [
        player?.runsScored,
        player?.ballsFaced,
        player?.fours,
        player?.sixers,
        calculateStrikeRate({
          ballsFaced: player?.ballsFaced,
          runsScored: player?.runsScored,
        }),
      ],
      outDetails: player?.outStringNoLink,
      playerId: player?.playerID,
      teamName: scorecardController.getTeamNameByPlayerId(player?.playerID),
      impactPlayerIn: player?.impactPlayerIn,
      impactPlayerOut: player?.impactPlayerOut,
    }));
};

export const transformBowlingPlayerData = (
  playersData: Bowling[],
  seriesType: string
) => {
  const scorecardController = new ScoreCardController();
  return playersData?.map((player) => {
    return {
      name: `${player?.firstName} ${player?.lastName}`,
      logo: player?.profilepic_file_path,
      details: [
        player?.balls >= 6
          ? // ? (player?.balls / 6).toFixed(1)
            calculateOverNumber(player?.balls, seriesType)
          : `0.${player?.balls}`,
        player?.maidens,
        player?.runs,
        player?.wickets,
        calculateEconomy({
          oversBowled: calculateOverNumber(player?.balls, seriesType),
          runsConceded: player?.runs,
        }),
        player?.wides,
        player?.noBalls,
      ],
      playerId: player?.playerID,
      teamName: scorecardController.getTeamNameByPlayerId(player?.playerID),
      impactPlayerIn: player?.impactPlayerIn,
      impactPlayerOut: player?.impactPlayerOut,
    };
  });
};

export const getYetToBatPlayers = (players: Batting[]) => {
  return players
    ?.filter((player) => player?.outStringNoLink === "DNB")
    ?.map((player) => {
      const firstName = player?.firstName || "";
      const lastName = player?.lastName || "";
      return {
        name: `${firstName} ${lastName}`.trim(),
        playerId: player?.playerID,
      };
    });
};

export const formatExtrasData = (data: Extras | undefined) => {
  if (!data) return "0";

  const total = Object.values(data).reduce((sum, value) => sum + value, 0);

  const extras = Object.entries(data)
    .filter(([, value]) => value > 0)
    .map(([key, value]) => `${key} (${value})`)
    .join(" ");

  return { extras, total };
};
