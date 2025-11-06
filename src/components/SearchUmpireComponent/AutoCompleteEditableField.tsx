import {
  Divider,
  HStack,
  Image,
  Pressable,
  Text,
  View,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import { debounce } from "lodash";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { AutocompleteDropdown } from "react-native-autocomplete-dropdown";
import { useSelector } from "react-redux";
import { fonts } from "../../../config/tokens";
import { getUmpiresForSeriesThunk } from "../../api/thunks/createMatchThunk";
import { getSelectedFixtureDetails } from "../../store/selector";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";

interface EditableFieldProps {
  label: string;
  value: string;
  searchType: string;
  autoCompleteValue: string;
  onChangeText: (value: string) => void;
  onChange: (data: { id: number; value: string }) => void;
}

type UmpireData = {
  [key: number]: string;
};

export const AutoCompleteEditableField = ({
  label,
  value,
  onChange,
  searchType,
  onChangeText,
  autoCompleteValue,
}: EditableFieldProps) => {
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
  const [isFocused, setIsFocused] = useState(false);
  const ref = useRef(null);
  const [text, setText] = useState<string>("");

  const [umpiresList, setUmpiresList] = useState<
    {
      id: string;
      title: string;
    }[]
  >([]);

  const fetchResults = useCallback(
    async (inputText: string) => {
      const response = await dispatch(
        getUmpiresForSeriesThunk({
          clubId: Number(selectedFixtureDetails?.clubId),
          searchString: inputText,
          searchType,
          seriesId: Number(selectedFixtureDetails?.seriesId),
        })
      );

      if (response?.payload?.responseState) {
        const dataSet = Object.entries(response?.payload?.data).map(
          ([key, value]) => ({
            id: key,
            title: value as string,
          })
        );

        setUmpiresList(dataSet);
      }
    },
    [dispatch, searchType, selectedFixtureDetails]
  );

  const debouncedFetchResults = useCallback(debounce(fetchResults, 300), [
    fetchResults,
  ]);

  const handleChangeText = (text: string) => {
    setText(text);
    // onChangeText(text);
    debouncedFetchResults(text);
  };

  useEffect(() => {
    if (autoCompleteValue) {
      handleChangeText(autoCompleteValue);
    }
  }, [autoCompleteValue]);

  // useEffect(() => {
  //   if (umpiresList && value) {
  //     setInitialValue(umpiresList?.find((item) => item?.title === value));
  //   }
  // }, [umpiresList, value])

  return (
    <Pressable
      h={53}
      my={13}
      py={10}
      rounded={15}
      borderWidth={1}
      position="relative"
      justifyContent="center"
      onPress={() => {
        ref.current?.focus();
        setIsFocused(true);
      }}
      borderColor={newDesignColors.borderColor}
    >
      {!isFocused && (
        <HStack px={15} alignItems="center" justifyContent="space-between">
          <View gap={6}>
            <Text variant={value ? "mediumText" : "mediumText12Black"}>
              {label}
            </Text>
            {text && (
              <HtmlEntitiesText text={text} variant="mediumText12Black" />
            )}
          </View>
          <Pressable onPress={() => setIsFocused(true)}>
            <Image
              h={23}
              w={23}
              alt=""
              source={require("../../../assets/icons/edit.png")}
            />
          </Pressable>
        </HStack>
      )}
      {isFocused && (
        <View position="relative" zIndex={1}>
          <View>
            <Text px={15} variant="mediumText">
              {label}
            </Text>
            <AutocompleteDropdown
              direction="down"
              inputHeight={36}
              closeOnBlur={false}
              showChevron={false}
              initialValue={value?.toString()}
              clearOnFocus={false}
              dataSet={umpiresList}
              closeOnSubmit={false}
              // onSelectItem={onChange}
              onChangeText={handleChangeText}
              // InputComponent={() => (
              //   <TextInput
              //     inputStyle={variants.input.mediumText12Black}
              //     value={value}
              //     onChange={handleChangeText}
              //     onBlur={() => setIsFocused(false)}
              //   />
              // )}
              flatListProps={{ keyboardShouldPersistTaps: "handled" }}
              ItemSeparatorComponent={() => (
                <Divider h={1} bg={newDesignColors.borderColor} />
              )}
              containerStyle={{
                borderRadius: 15,
                backgroundColor: newDesignColors.white,
              }}
              suggestionsListContainerStyle={{
                marginBottom: 10,
                marginTop: Platform.OS === "ios" ? 50 : 5,
                backgroundColor: newDesignColors.white,
                shadowColor: "#000",
                shadowOffset: { width: 3, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 3,
                elevation: 3,
                padding: 10,
              }}
              inputContainerStyle={{
                backgroundColor: newDesignColors.white,
                borderRadius: 15,
              }}
              textInputProps={{
                style: {
                  fontSize: 12,
                  fontWeight: "600",
                  fontFamily: fonts.secondary_semi_bold,
                  color: newDesignColors.black,
                },
              }}
              EmptyResultComponent={
                <Text textAlign="center" variant="mediumText12Black">
                  {t("NO_RESULTS_FOUND")}
                </Text>
              }
              renderItem={(item, index) => (
                <Pressable
                  p={8}
                  onPress={() => {
                    setIsFocused(false);
                    setText(item?.title);
                    onChangeText(item?.id);
                    onChange({
                      id: item?.id,
                      value: item?.title,
                    });
                  }}
                >
                  <Text variant="mediumText12Black">{item.title}</Text>
                </Pressable>
              )}
            />
          </View>
        </View>
      )}
    </Pressable>
  );
};
