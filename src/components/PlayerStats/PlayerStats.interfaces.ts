import {VoidFunction} from '../ModalWithRadioButton';
import {StatsProps} from '../Stats/Stats.interfaces';

export interface PlayerStatsProps {
  onPress?: VoidFunction;
  name: string;
  profileUrl?: string;
  isSelected?: boolean;
  totalPoints?: number;
  gradientText?: string;
  teamName?: string;
  stats?: StatsProps[];
  isBatter?: boolean;
  isBowler?: boolean;
}
