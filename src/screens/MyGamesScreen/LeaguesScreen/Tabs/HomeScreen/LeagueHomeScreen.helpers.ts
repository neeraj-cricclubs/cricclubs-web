import moment from 'moment';
import {SeriesList, Team} from '../../../../../interfaces/LeaguesInterface';

export const formatDate = (dateString: string) => {
  const formattedDate = moment(dateString, 'MM/DD/YYYY', true).format(
    'MMM DD, YYYY',
  );
  return formattedDate;
};

export const containsHtml = (str: string): boolean => {
  const htmlTagRegex = /<\/?[a-z][\s\S]*>/i; // Regex to detect HTML tags
  return htmlTagRegex.test(str);
};

interface TeamSummary {
  SNo: number;
  logo: string;
  teamName: string;
  matches: number;
  won: number;
  lost: number;
  tie: number;
  noResult: number;
  points: number;
  netRunRate: number;
  teamId: number;
}

export const extractTeamSummary = (data: Team[]): TeamSummary[] => {
  return data?.map((item, index) => {
    const team = item?.team;
    return {
      SNo: index + 1,
      logo: team?.logo_file_path,
      teamName: team?.teamName,
      matches: team?.matches,
      won: team?.won,
      lost: team?.lost,
      tie: team?.tie,
      noResult: team?.noResult,
      points: team?.points,
      netRunRate: team?.netRunRate,
      teamId: team?.teamID,
    };
  });
};

export const transformSeriesData = (data: Record<string, any>) => {
  const keys = [
    'matches',
    'players',
    'runs',
    'wickets',
    'balls',
    'fours',
    'sixers',
    'twentyFives',
    'halfCenturies',
    'centuries',
    'ducks',
    'maidens',
    'fourWickets',
    'fiveWickets',
    'hattrick',
    'wides',
    'catches',
    'runOuts',
    'noBalls',
    'highestRunsScoredPlayerRuns',
    'bestBowlingFigure',
    'lowestTotal',
    'highestTotal',
  ];

  const titles = {
    matches: 'Matches',
    players: 'Players',
    runs: 'Runs',
    wickets: 'Wickets',
    balls: 'Balls',
    fours: 'Fours',
    sixers: 'Sixes',
    twentyFives: '25s',
    halfCenturies: '50s',
    centuries: '100s',
    ducks: 'Ducks',
    maidens: 'Maidens',
    fourWickets: '4Ws Haul',
    fiveWickets: '5Ws Haul',
    hattrick: 'Hattricks',
    wides: 'Wides',
    catches: 'Catches',
    runOuts: 'Runouts',
    noBalls: 'No Balls',
    highestRunsScoredPlayerRuns: 'Highest Score',
    bestBowlingFigure: 'Best Bowling Figures',
    lowestTotal: 'Lowest Team Score',
    highestTotal: 'Highest Team Score',
  };

  return keys.map((key, index) => ({
    id: index + 1,
    title: titles?.[key as keyof typeof titles],
    value: data?.[key],
  }));
};

export const transformSeriesList = ({
  seriesList,
  includeAllSeries = true,
}: {
  seriesList: SeriesList[];
  includeAllSeries?: boolean;
}) => {
  const transformedList = seriesList?.map(series => ({
    id: series.seriesID,
    value: series.parentSeriesName
      ? `${series.seriesName} (${series.parentSeriesName})`
      : series.seriesName,
  }));

  return includeAllSeries
    ? [{id: 'All Series', value: 'All Series'}, ...transformedList]
    : transformedList;
};

export const getUniqueYears = (seriesList: {year: string}[]) => {
  return [
    {id: 'All Years', value: 'All Years'},
    ...[...new Set(seriesList?.map(series => series.year))].map(year => ({
      id: year,
      value: year,
    })),
  ].filter(item => item?.id);
};
