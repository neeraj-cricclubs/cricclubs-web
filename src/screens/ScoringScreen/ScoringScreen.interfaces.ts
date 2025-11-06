import {StackParamsList} from '../../interfaces/NavigationInterface';
import {AppStackParamList} from '../../routes/AppStack';

export interface ScoringScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {}
