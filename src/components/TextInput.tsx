import { Input, InputField, InputIcon, InputSlot } from "@gluestack-ui/themed";
import React, { ElementType } from "react";
import {
  KeyboardTypeOptions,
  NativeSyntheticEvent,
  TextInputFocusEventData,
  TextStyle,
} from "react-native";
import { InputVariants } from "../../config/variants";
import { newDesignColors } from "../styles/colors";

export interface TextInputProps {
  value?: string;
  variant?: InputVariants;
  defaultValue?: any;
  onBlur?: (event: NativeSyntheticEvent<TextInputFocusEventData>) => void;
  placeHolder?: string;
  inputStyle?: TextStyle;
  onChange: (value: string) => void;
  keyboardType?: KeyboardTypeOptions;
  autoFocus?: boolean;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  type?: "text" | "password";
  secureTextEntry?: boolean;
  editable?: boolean;
  onPressIcon?: () => void;
  icon?: ElementType;
}

const TextInput = ({
  icon,
  type,
  value,
  onBlur,
  variant,
  inputStyle,
  onPressIcon,
  placeHolder,
  defaultValue,
  autoCapitalize,
  editable = true,
  secureTextEntry,
  autoFocus = false,
  onChange = () => {},
  keyboardType = "default",
}: TextInputProps) => {
  return (
    <Input m={0} p={0} variant={variant} borderWidth={0}>
      <InputField
        paddingHorizontal={0}
        paddingVertical={0}
        value={value}
        placeholder={placeHolder}
        onChangeText={(e) => {
          onChange(e);
        }}
        editable={editable}
        secureTextEntry={secureTextEntry}
        type={type}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        defaultValue={defaultValue}
        onBlur={onBlur}
        style={{ ...inputStyle, outlineStyle: "none", boxShadow: "none" }}
        focus={{
          borderColor: "transparent",
          outline: "none",
          boxShadow: "none",
        }}
        autoFocus={autoFocus}
      />
      {icon && (
        <InputSlot onPress={onPressIcon}>
          <InputIcon as={icon} color={newDesignColors.primaryColor} />
        </InputSlot>
      )}
    </Input>
  );
};

export default TextInput;
