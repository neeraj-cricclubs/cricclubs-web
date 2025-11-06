import {IdValue} from '../../interfaces/ScoringInterface';

export interface HorizontalScrollingTabsProps {
  data: IdValue[];
  onPressTab?: (id: string) => void;
  disableFocus?: boolean;
}
