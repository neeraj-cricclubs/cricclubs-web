import {ReactNode} from 'react';
import {IdValue} from '../../interfaces/ScoringInterface';

export interface AnalyticsHeaderProps {
  title?: string;
  enableFilter?: boolean;
  enableShare?: boolean;
  children?: ReactNode;
  showBothTeamInFilter?: boolean;
  getSelectedTeam?: (team: IdValue) => void;
  onTeamChange?: (team: IdValue) => void;
  getSelectedBatter?: (batter: IdValue) => void;
  getSelectedBowler?: (bowler: IdValue) => void;
  batterData?: IdValue[];
  bowlerData?: IdValue[];
  selectedBatterData?: IdValue[];
  selectedBowlerData?: IdValue[];
}
