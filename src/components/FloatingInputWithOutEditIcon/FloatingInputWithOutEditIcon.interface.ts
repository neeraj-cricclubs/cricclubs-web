import { ElementType } from "react";
import { TextInputProps, ViewStyle } from "react-native";

export interface FloatingInputWithOutEditIconProps
  extends Omit<TextInputProps, "onChange"> {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  isDefaultFocused?: boolean;
  required?: boolean;
  contentStyle?: ViewStyle;
  type?: "text" | "password";
  onPressIcon?: () => void;
  icon?: ElementType;
  error?: string;
  onclickFocused?: () => void;
}
