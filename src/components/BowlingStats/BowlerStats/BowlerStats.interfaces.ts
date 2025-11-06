import {ViewStyle} from 'react-native';
import {Bowler} from '../../../interfaces/ScoringInterface';

export interface BowlerStatsProps {
  onClickEdit?: () => void;
  bowlerDetails?: Bowler;
  style?: ViewStyle;
}
