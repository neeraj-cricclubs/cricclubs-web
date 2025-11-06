export interface InningsDataType {
  score?: number;
  overs?: number;
  wickets?: number;
  inningsKey?: string;
  onGoingInningNumber?: number;
}

export interface TeamComponentProps {
  logo: string;
  score?: number;
  overs?: string;
  teamName: string;
  wickets?: number;
  matchType?: string;
  inningsKey?: string;
  showScores?: boolean;
  inningsNumber?: number;
  showNextInningsData?: boolean;
  nextInningsData?: InningsDataType;
}
