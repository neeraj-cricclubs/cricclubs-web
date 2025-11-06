import {RouteProp} from '@react-navigation/native';
import {StackParamsList} from '../../interfaces/NavigationInterface';
import {AppStackParamList} from '../../routes/AppStack';

export interface AdvancedSeiresDetails {
  name: string;
  startDate: string;
  divisionCount: number;
  divisions: string[];
}

export interface ManageAdvancedSeriesScreenRouteProps {
  mode?: 'Add' | 'Edit';
  seriesId?: string;
}

export interface ManageAdvancedSeriesScreenProps<
  T extends keyof AppStackParamList,
> extends StackParamsList<T> {
  route: RouteProp<{params: ManageAdvancedSeriesScreenRouteProps}, 'params'>;
}
