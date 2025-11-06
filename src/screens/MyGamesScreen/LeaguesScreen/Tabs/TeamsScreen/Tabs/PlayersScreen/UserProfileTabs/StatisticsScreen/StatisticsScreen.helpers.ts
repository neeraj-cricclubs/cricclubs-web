import {
  BowlingStats,
  FormatStats,
  PlayerBattingStats,
  PlayerBowlingStats,
  PlayerStats,
  StatItem,
  StatsCategory,
} from "../../../../../../../../../interfaces/PlayerStatisticsInterface";
import { OVERALL } from "../../../../../../../../../utils/strings";

export const getPlayerInfo = ({
  data,
  keys,
}: {
  data: PlayerStats[];
  keys: (keyof PlayerStats)[];
}) => {
  return data?.reduce((totals, stat) => {
    keys?.map((item) => {
      if (totals?.[item]) {
        totals[item] += stat?.[item];
      } else {
        totals[item] = stat?.[item];
      }
    });
    return totals;
  }, {} as PlayerStats);
};

export const seriesTypesObj = [
  {
    id: "all",
    value: OVERALL,
  },
  {
    id: "Twenty20",
    value: "T20",
  },
  { id: "OneDay", value: "ODI" },
  { id: "Test", value: "Test" },
  { id: "Practice", value: "Practice" },
];

export const getFilterTypesObj = (type: "batting" | "bowling") => [
  {
    id: "none",
    value: "None",
  },
  {
    id: "year",
    value: "By Year",
  },
  { id: "innings", value: "By Innings" },
  {
    id: "style",
    value: `By ${type === "batting" ? "Bowling" : "Batting"} Style`,
  },
];

export const seriesTypeHeaderLabelsObj: { [key: string]: string } = {
  Twenty20: "T20",
  OneDay: "ODI",
  Test: "Test",
  Practice: "Practice",
};

export const matchStatsKeyValuePairs = (type: "batting" | "bowling") =>
  type === "batting"
    ? {
        matches: "Matches",
        innings: "Innings",
        ballsFaced: "Balls Faced",
        runsScored: "Runs Scored",
        average: "Average",
        strikeRate: "Strike Rate",
        highestScore: "Highest Score",
        notOuts: "Not Outs",
        fours: "Fours",
        sixers: "Sixers",
        ducks: "Ducks",
        twentyFives: "25s",
        fifties: "50s",
        seventyFives: "75s",
        hundreds: "Hundreds",
        points: "Points",
      }
    : {
        matches: "Matches",
        innings: "Innings",
        runsConceded: "Runs Conceded",
        overs: "Overs",
        wickets: "Wickets",
        maidens: "Maidens",
        average: "Average",
        economy: "Economy",
        ballsBowled: "Balls Bowled",
        points: "Points",
      };

export const sumSeriesData = (
  seriesData: PlayerBattingStats | PlayerBowlingStats
) => {
  const result: any = {};

  Object.keys(seriesData ?? {})?.forEach((seriesType) => {
    const stats =
      (seriesData as any)?.[seriesType]?.overAllStats;

    if (!result[seriesType]) {
      result[seriesType] = {}; // Initialize the aggregated stats for this series
    }

    stats?.forEach((stat: any) => {
      Object.keys(stat).forEach((key) => {
        if (typeof stat[key] === "number") {
          // Sum numeric values
          result[seriesType][key] = (result[seriesType][key] || 0) + stat[key];
        } else {
          // Retain the first non-numeric value (if applicable)
          if (!result[seriesType][key]) {
            result[seriesType][key] = stat[key];
          }
        }
      });
    });
  });

  return result;
};

export const groupDataByFilter = ({
  data,
  key,
  type,
}: {
  data?: StatsCategory | FormatStats;
  key: string;
  type?: "batting" | "bowling";
}) => {
  // If 'None' filter is selected, return the original data as a single group
  if (key === "None") {
    return {"Overall": data?.overAllStats?.[0]};
  }

  let filteredKey = "";
  if (key === "By Year") filteredKey = "yearWiseStats";
  else if (key === "By Innings") filteredKey = "inningsWiseStats";
  else if (key === "By Bowling Style") filteredKey = "bowlingStylesStats";
  else if (key === "By Batting Style") filteredKey = "battingStylesStats";

  const result: Record<string | number, any> = {};

  const statsArray = (data as any)?.[filteredKey];
  if (!statsArray) return result;

  statsArray.forEach((stat: any) => {
      let statKey = "";
      if (key === "By Year") statKey = "matchYear";
      else if (key === "By Innings") statKey = "innings_nummber";
      else if (key === "By Bowling Style") statKey = "bowlingStyle";
      else if (key === "By Batting Style") statKey = "battingStyle";

      const labelKey = stat?.[statKey];
      
      // Skip if labelKey is undefined or null
      if (labelKey === undefined || labelKey === null) {
        return;
      }

      if (type === "batting") {
        if (!result[labelKey]) {
          result[labelKey] = {
            matches: 0,
            innings: 0,
            runsScored: 0,
            ballsFaced: 0,
            average: 0,
            strikeRate: 0,
            highestScore: 0,
            notOuts: 0,
            fours: 0,
            sixers: 0,
            ducks: 0,
            twentyFives: 0,
            fifties: 0,
            seventyFives: 0,
            hundreds: 0,
            points: 0,
          };
        }

        result[labelKey].matches += stat.matches || 0;
        result[labelKey].innings += stat.innings || 0;
        result[labelKey].runsScored += stat.runsScored || 0;
        result[labelKey].ballsFaced += stat.ballsFaced || 0;
        result[labelKey].average = stat.average || result[labelKey].average;
        result[labelKey].strikeRate =
          stat.strikeRate || result[labelKey].strikeRate;
        result[labelKey].highestScore =
          stat.highestScore || result[labelKey].highestScore;
        result[labelKey].notOuts += stat.notOuts || 0;
        result[labelKey].fours += stat.fours || 0;
        result[labelKey].sixers += stat.sixers || 0;
        result[labelKey].ducks += stat.ducks || 0;
        result[labelKey].twentyFives += stat.twentyFives || 0;
        result[labelKey].fifties += stat.fifties || 0;
        result[labelKey].seventyFives += stat.seventyFives || 0;
        result[labelKey].hundreds += stat.hundreds || 0;
        result[labelKey].points += stat.points || 0;
      } else {
        if (!result[labelKey]) {
          result[labelKey] = {
            matches: 0,
            innings: 0,
            runsConceded: 0,
            ballsBowled: 0,
            overs: "0.0",
            maidens: 0,
            wickets: 0,
            average: "",
            economy: "",
            battingStyle: "",
            points: 0,
          };
        }

        // Aggregate the stats for the given labelKey
        result[labelKey].matches += stat.matches || 0;
        result[labelKey].innings += stat.innings || 0;
        result[labelKey].runsConceded += stat.runsConceded || 0;
        result[labelKey].ballsBowled += stat.ballsBowled || 0;
        result[labelKey].maidens += stat.maidens || 0;
        result[labelKey].wickets += stat.wickets || 0;

        // Directly sum the overs as they are without converting them
        result[labelKey].overs = stat.overs;

        // Aggregate average, economy, battingStyle, and points directly without any extra logic
        result[labelKey].average = stat.average || result[labelKey].average;
        result[labelKey].economy = stat.economy || result[labelKey].economy;
        result[labelKey].battingStyle =
          stat.battingStyle || result[labelKey].battingStyle;
        result[labelKey].points += stat.points || 0;
      }
    }
  );

  return result;
};
