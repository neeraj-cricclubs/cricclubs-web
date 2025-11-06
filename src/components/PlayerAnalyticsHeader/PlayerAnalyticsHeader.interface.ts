import { ReactNode } from "react";
import { IdValue } from "../../interfaces/ScoringInterface";

export interface PlayerAnalyticsHeaderProps {
  title: string;
  enableFilter?: boolean;
  enableShare?: boolean;
  children?: ReactNode;
  getFiltersString?: (queryStr: string) => void;
  bowlingStyleData?: IdValue[];
  battingStyleData?: IdValue[];
  showBowlingStyleFilter?: boolean;
  showBattingStyleFilter?: boolean;
  getBattingStyle?: (battingStyle: IdValue) => void;
  getBowlingStyle?: (bowlingStyle: IdValue) => void;
}
