import {RouteProp} from '@react-navigation/native';
import {CoverPhoto} from '../../interfaces/LeaguesInterface';
import {StackParamsList} from '../../interfaces/NavigationInterface';
import {AppStackParamList} from '../../routes/AppStack';

export interface EachAlbumProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<
    {
      params: {
        albumId: number;
        albumName: string;
        clubId: number;
      };
    },
    'params'
  >;
}

export interface RenderAlbumsByIdProps {
  item: CoverPhoto;
  index: number;
}
