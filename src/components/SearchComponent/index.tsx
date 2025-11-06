import {
  CloseIcon,
  Input,
  InputField,
  InputIcon,
  InputSlot,
  SearchIcon,
  View,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { ViewStyle } from "react-native";
import { newDesignColors } from "../../styles/colors";

interface SearchComponentProps {
  style?: ViewStyle;
  searchQuery: string;
  placeholder?: string;
  showCloseIcon?: boolean;
  setSearchQuery: (text: string) => void;
  onSubmit?: () => void;
  showError?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  autoFocus?: boolean;
  containerStyle?: ViewStyle;
}

export const SearchComponent = ({
  style,
  searchQuery,
  setSearchQuery,
  showCloseIcon = false,
  placeholder = t("SEARCH_SCORER"),
  onSubmit,
  showError,
  onFocus,
  onBlur,
  autoFocus = false,
  containerStyle,
}: SearchComponentProps) => {
  return (
    <View style={containerStyle}>
      <Input
        h={43}
        // my={10}
        px={10}
        flex={1}
        borderWidth={1}
        borderRadius={10}
        bg={newDesignColors.white}
        variant="mediumText12Black"
        borderColor={newDesignColors.borderColor}
        style={style}
      >
        <InputSlot>
          <InputIcon as={SearchIcon} w={23} h={23} />
        </InputSlot>
        <InputField
          value={searchQuery}
          placeholder={placeholder}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          onSubmitEditing={onSubmit}
          onFocus={onFocus}
          onBlur={onBlur}
          autoFocus={autoFocus}
        />
        {showCloseIcon && searchQuery?.length > 0 && (
          <InputSlot onPress={() => setSearchQuery("")}>
            <InputIcon as={CloseIcon} w={23} h={23} />
          </InputSlot>
        )}
      </Input>
    </View>
  );
};
