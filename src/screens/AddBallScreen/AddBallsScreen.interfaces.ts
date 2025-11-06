import {RouteProp} from '@react-navigation/native';
import {StackParamsList} from '../../interfaces/NavigationInterface';
import {AppStackParamList} from '../../routes/AppStack';

export interface AddBallScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route?: RouteProp<{params: {innings: number; over: number}}, 'params'>;
}
