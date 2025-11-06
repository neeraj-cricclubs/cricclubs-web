import {ViewStyle} from 'react-native';
import {Batsman} from '../../../interfaces/ScoringInterface';

export interface BatterStatsProps {
  onClickEdit?: () => void;
  batterDetails?: Batsman;
  style?: ViewStyle;
  showSwapIcon?: boolean;
}
