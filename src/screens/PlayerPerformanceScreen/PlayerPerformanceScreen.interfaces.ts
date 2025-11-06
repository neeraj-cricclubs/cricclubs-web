import {RouteProp} from '@react-navigation/native';
import {playerDetails} from '../../components/ScoreCardBattingStats';
import {PlayerType} from '../../interfaces/commonInterfaces';
import {StackParamsList} from '../../interfaces/NavigationInterface';
import {AppStackParamList} from '../../routes/AppStack';

export interface PlayerPerformanceProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<
    {
      params: {
        selectedPlayerData: playerDetails;
        playerType: PlayerType;
      };
    },
    'params'
  >;
}
