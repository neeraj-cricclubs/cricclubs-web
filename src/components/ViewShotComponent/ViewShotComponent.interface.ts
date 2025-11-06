import {ReactNode} from 'react';
import {ViewStyle} from 'react-native';

export interface ViewShotComponentProps {
  title: string;
  message: string;
  children: ReactNode;
  style?: ViewStyle;
}

export interface ViewShotComponentHandlerProps {
  captureHandler: () => void;
}
