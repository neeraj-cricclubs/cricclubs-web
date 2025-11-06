import { MaterialTopTabBarProps } from "@react-navigation/material-top-tabs";
import { ReactNode } from "react";
import { ViewStyle } from "react-native";

export interface TabNavigatorProps {
  children: React.ReactNode;
  tabBarItemStyle?: ViewStyle;
  initialRouteName?: string;
  teamOneName?: string;
  teamTwoName?: string;
}

export interface MyTabBarComponentProps extends MaterialTopTabBarProps {
  render?: ReactNode;
  teamOneName?: string;
  teamTwoName?: string;
}
