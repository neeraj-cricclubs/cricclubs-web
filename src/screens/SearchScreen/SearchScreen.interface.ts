import {
  AcademyList,
  ConnectionSuggestionsProps,
  LeaguesList,
} from "../../interfaces/SearchScreenInterface";

export type CriteriaType = "league" | "people" | undefined;

export interface SectionHeaderProps {
  title: string;
}

export interface RenderSuggestionsListProps {
  item: ConnectionSuggestionsProps;
  index: number;
}

export interface RenderLeaguesListProps {
  item: LeaguesList;
  index: number;
}

export interface RenderAcademyListProps {
  item: AcademyList;
  index: number;
}
