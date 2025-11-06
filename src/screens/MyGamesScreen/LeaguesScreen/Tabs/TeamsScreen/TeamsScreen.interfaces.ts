import { IdValue } from "../../../../../interfaces/ScoringInterface";

export interface TeamsScreenProps {
  seriesId?: string;
  showFilter?: boolean;
  getCreateTeamProps?: ({
    seriesDetails,
    teamName,
  }: {
    seriesDetails: IdValue;
    teamName: string;
  }) => void;
  emptyDataString?: string;
}
