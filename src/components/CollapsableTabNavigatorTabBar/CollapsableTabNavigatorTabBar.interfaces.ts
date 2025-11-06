import {TabBarProps} from 'react-native-collapsible-tab-view';

export interface CollapsableTabNavigatorTabBarProps extends TabBarProps {
  setFocusedTab: (tab: string) => void;
}
