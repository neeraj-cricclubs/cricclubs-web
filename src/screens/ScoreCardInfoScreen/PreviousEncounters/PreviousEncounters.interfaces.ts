import {DataType} from '../DetailsStatsCard/DetailsStatsCard.interfaces';

export interface EachTeamStats {
  teamName: string;
  wins: number;
}

export interface MatchesDataProps {
  teamsData: EachTeamStats[];
  drawMatches: number;
}

export interface TeamHeaderProps extends DataType {
  align?: 'left' | 'right' | 'center';
}

export interface ProgressBarProps {
  flex: number;
  color: string;
}
