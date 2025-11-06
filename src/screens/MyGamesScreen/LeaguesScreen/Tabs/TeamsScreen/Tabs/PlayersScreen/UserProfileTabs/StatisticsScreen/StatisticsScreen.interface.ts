import {IdValue} from '../../../../../../../../../interfaces/ScoringInterface';

export interface SelectedFiltersProps {
  seriesType?: IdValue;
  filterType?: IdValue;
  selectedYear?: IdValue;
  selectedInnings?: IdValue;
  selectedBowlingStyle?: IdValue;
  selectedBattingStyle?: IdValue;
}

export interface StatisticsScreenProps {
  type: 'batting' | 'bowling';
}
