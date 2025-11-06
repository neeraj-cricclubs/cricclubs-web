import { ReactNode } from "react";
import { ViewStyle } from "react-native";

export interface InfoCardDropdownProps {
  title: string;
  value?: string;
  onPress?: () => void;
  style?: ViewStyle;
  placeholder?: string;
  suffix?: ReactNode;
  required?: boolean;
  hideDropdownIcon?: boolean;
  titleStyle?: ViewStyle;
}
