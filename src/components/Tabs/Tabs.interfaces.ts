import {ReactNode} from 'react';
import {TextStyle, ViewStyle} from 'react-native';
import {TextVariants} from '../../../config/variants';

export interface TabDataProps {
  title: string;
  subtitle?: string;
  key: string;
  children: ReactNode;
}

export interface TabsProps<T extends TabDataProps[]> {
  data: TabDataProps[];
  defaultTab?: T[number]['key'];
  onChangeTab?: (key: T[number]['key']) => void;
  tabsContainerStyle?: ViewStyle;
  tabType?: 'pill' | 'normal';
  activeTextColor?: string;
  tabTextStyle?: TextStyle;
  tabTextVariant?: TextVariants;
}
