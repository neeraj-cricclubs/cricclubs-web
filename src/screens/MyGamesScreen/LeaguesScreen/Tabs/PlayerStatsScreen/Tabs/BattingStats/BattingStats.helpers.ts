import { BattingStats } from "../../../../../../../interfaces/LeaguesInterface";
import { Category } from "./BattingStats.interfaces";

export const formulaAve = ({
  runsScored,
  innings,
  notOuts,
}: {
  runsScored: number;
  innings: number;
  notOuts: number;
}): string => {
  if (runsScored == 0) {
    return "0.00";
  } else if (innings - notOuts == 0) {
    // return "--.--"; In Ionic if calculatedBattingAvg is --.-- then converting to 0 in player stats
    return "0.00";
  } else {
    let value: any;
    value = runsScored / (innings - notOuts);
    value = value.toFixed(2);
    return value;
  }
};

export const formulaSR = ({
  runsScored,
  ballsFaced,
  roundOff = 2,
}: {
  runsScored: number;
  ballsFaced: number;
  roundOff?: number;
}): any => {
  let value: any;
  if (runsScored == 0) {
    if (roundOff == 0) return "0";
    else return "0.00";
  } else {
    value = (runsScored / ballsFaced) * 100;
    value = value.toFixed(roundOff);
    return value;
  }
};

export const getDataByCategory = (
  stats: BattingStats,
  category: Category
): any => {
  if (category === "Runs") return stats?.runsScored;
  else if (category === "Fours") return stats?.fours;
  else if (category === "Sixes") return stats?.sixers;
  else if (category === "50s") return stats?.fifties;
  else if (category === "100s") return stats?.hundreds;
  else if (category === "HS") return stats?.highestScore;
  else if (category === "Avg")
    return formulaAve({
      runsScored: stats?.runsScored,
      innings: stats?.innings,
      notOuts: stats?.notOuts,
    });
  else if (category === "S.R")
    return formulaSR({
      runsScored: stats?.runsScored,
      ballsFaced: stats?.ballsFaced,
    });
};

export const getTopPerformanceByCategory = (
  stats: BattingStats[],
  category: Category
): any[] => {
  if (category === "Runs")
    return [...stats]?.sort((a, b) => b.runsScored - a.runsScored)?.slice(0, 3);
  else if (category === "Fours")
    return [...stats]?.sort((a, b) => b.fours - a.fours)?.slice(0, 3);
  else if (category === "Sixes")
    return [...stats]?.sort((a, b) => b.sixers - a.sixers)?.slice(0, 3);
  else if (category === "50s")
    return [...stats]?.sort((a, b) => b.fifties - a.fifties)?.slice(0, 3);
  else if (category === "100s")
    return [...stats]?.sort((a, b) => b.hundreds - a.hundreds)?.slice(0, 3);
  else if (category === "HS")
    return [...stats]
      ?.sort((a, b) => b.highestScore - a.highestScore)
      ?.slice(0, 3);
  else if (category === "Avg") {
    return [...stats]
      ?.map((stat) => {
        const average = formulaAve({
          runsScored: stat.runsScored ?? 0,
          innings: stat.innings ?? 1,
          notOuts: stat.notOuts ?? 0,
        });

        return {
          ...stat,
          average: isNaN(average) ? 0 : average,
        };
      })
      ?.sort((a, b) => b.average - a.average)
      ?.slice(0, 3);
  } else if (category === "S.R") {
    return [...stats]
      ?.map((stat) => ({
        ...stat,
        strikeRate: formulaSR({
          runsScored: stat.runsScored,
          ballsFaced: stat.ballsFaced,
        }),
      }))
      ?.sort((a, b) => b.strikeRate - a.strikeRate)
      ?.slice(0, 3);
  } else {
    return [];
  }
};
