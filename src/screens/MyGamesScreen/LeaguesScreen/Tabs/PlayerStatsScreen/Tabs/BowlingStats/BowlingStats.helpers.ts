import {BowlingStats} from '../../../../../../../interfaces/LeaguesInterface';
import {Category} from './BowlingStats.interfaces';

export const formulaBowlingAve = ({
  runsScored,
  wickets,
  roundOff,
}: {
  runsScored: number;
  wickets: number;
  roundOff?: number;
}): any => {
  if (!roundOff) roundOff = 1;

  if (runsScored == 0) {
    return '0.00';
  } else if (wickets == 0) {
    return '0.00';
  }
  let value: any;
  value = runsScored / wickets;
  value = value.toFixed(roundOff);
  return value;
};

export const formulaEcon = ({
  runs,
  balls,
  roundOff = 2,
}: {
  runs: number;
  balls: number;
  roundOff?: number;
}): any => {
  if (!roundOff) roundOff = 1;

  if (runs == 0 || balls == 0) {
    return '0.00';
  }
  let value: any;
  value = runs / (balls / 6);
  value = value.toFixed(roundOff);
  return value;
};

export const formulaBowlingSR = ({
  balls,
  wickets,
}: {
  balls: number;
  wickets: number;
}): any => {
  let value: any;
  if (wickets == 0) {
    return '0.00';
  } else {
    value = balls / wickets;
    value = value.toFixed(2);
    return value;
  }
};

export const getBowlingDataByCategory = (
  stats: BowlingStats,
  category: Category,
): any => {
  if (category === 'Most Wickets') return stats?.wickets;
  else if (category === 'Most Dot Balls') return stats?.dotBalls;
  else if (category === '4 Wickets Haul') return stats?.fourWickets;
  else if (category === '5 Wickets Haul') return stats?.fiveWickets;
  else if (category === 'Best Bowling Economy Rate')
    return formulaEcon({balls: stats?.balls, runs: stats?.runs});
  else if (category === 'Best Bowling Average')
    return formulaBowlingAve({
      runsScored: stats?.runs,
      wickets: stats?.wickets,
      roundOff: 2,
    });
  else if (category === 'Best Bowling Strike Rate')
    return formulaBowlingSR({
      balls: stats?.balls,
      wickets: stats?.wickets,
    });
};

export const getBowlingTopPerformanceByCategory = (
  stats: BowlingStats[],
  category: Category,
): any[] => {
  if (category === 'Most Wickets')
    return [...stats]?.sort((a, b) => b.wickets - a.wickets)?.slice(0, 3);
  else if (category === 'Most Dot Balls')
    return [...stats]?.sort((a, b) => b.dotBalls - a.dotBalls)?.slice(0, 3);
  else if (category === '4 Wickets Haul')
    return [...stats]
      ?.sort((a, b) => b.fourWickets - a.fourWickets)
      ?.slice(0, 3);
  else if (category === '5 Wickets Haul')
    return [...stats]
      ?.sort((a, b) => b.fiveWickets - a.fiveWickets)
      ?.slice(0, 3);
  else if (category === 'Best Bowling Economy Rate')
    return [...stats]
      ?.map(stat => {
        const economy = formulaEcon({
          balls: stat?.balls,
          runs: stat?.runs,
        });

        return {
          ...stat,
          economy,
        };
      })
      ?.sort((a, b) => a.economy - b.economy)
      ?.slice(0, 3);
  else if (category === 'Best Bowling Average') {
    return [...stats]
      ?.map(stat => {
        const average = formulaBowlingAve({
          runsScored: stat.runs ?? 0,
          wickets: stat.wickets ?? 0,
          roundOff: 2,
        });

        return {
          ...stat,
          average: isNaN(average) ? 0 : average,
        };
      })
      ?.sort((a, b) => {
        if (a.average === '0.00') return 1;
        if (b.average === '0.00') return -1;
        // Otherwise, sort by strike rate in ascending order
        return a.average - b.average;
      })
      ?.slice(0, 3);
  } else if (category === 'Best Bowling Strike Rate') {
    return [...stats]
      ?.map(stat => ({
        ...stat,
        strikeRate: formulaBowlingSR({
          balls: stat.balls,
          wickets: stat?.wickets,
        }),
      }))
      ?.sort((a, b) => {
        if (a.strikeRate === '0.00') return 1;
        if (b.strikeRate === '0.00') return -1;
        // Otherwise, sort by strike rate in ascending order
        return a.strikeRate - b.strikeRate;
      })
      ?.slice(0, 3);
  } else {
    return [];
  }
};
