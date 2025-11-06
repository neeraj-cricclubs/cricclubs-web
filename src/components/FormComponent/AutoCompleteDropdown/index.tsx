import {
  Divider,
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useField } from "formik";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Platform } from "react-native";
import { AutocompleteDropdown } from "react-native-autocomplete-dropdown";
import { fonts } from "../../../../config/tokens";
import { newDesignColors } from "../../../styles/colors";
import { NO_RESULTS_FOUND } from "../../../utils/strings";
import { ConditionalRender } from "../../ConditionalRender";
import { HtmlEntitiesText } from "../../HtmlEntitiesText";
import TextInput from "../../TextInput";
import { ErrorMessage } from "../ErrorMessage";
import { FormConfigProps } from "../FormComponent.interface";
import { FormLabel } from "../FormLabel";

export const AutoCompleteDropdown = <T extends {}>(
  props: FormConfigProps<T>
) => {
  const {
    label,
    identifier,
    options,
    onChange,
    required,
    prefix,
    onSelect,
    initialValue,
    readonly,
  } = props;

  const { t } = useTranslation();
  const [field, _, helpers] = useField(identifier as string);
  const { setValue, setTouched } = helpers;

  const dataSet =
    options?.map((item) => ({
      id: item?.id,
      title: item?.value,
    })) ?? [];

  const value = useMemo(() => field?.value, [field]);
  const name = useMemo(() => field?.name, [field]);

  const [isFocused, setIsFocused] = useState(false);
  const [text, setText] = useState<string>(initialValue ?? "");
  const [filteredOptions, setFilteredOptions] = useState(dataSet);

  const dropdownRef = useRef(null);

  const handleChangeText = useCallback(
    (value: string) => {
      onChange?.(value);
      setText(value);
      const filtered = dataSet.filter((item) =>
        item.title?.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredOptions(filtered);
    },
    [onChange, dataSet]
  );

  const handleSelect = useCallback(
    (item: { id: string; title: string }) => {
      setText(item.title);
      setValue(item.id);
      setTouched(true);
      onSelect?.(item.id);
      setIsFocused(false);
    },
    [setText, setValue, setTouched, onSelect]
  );

  useEffect(() => {
    if (value && value !== "") {
      const data = dataSet?.find((item) => item?.id === value);
      setText(data?.title ?? "");
    }
  }, []);

  // Web: close dropdown on outside click
  useEffect(() => {
    if (Platform.OS === "web" && isFocused) {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          dropdownRef.current &&
          !(dropdownRef.current as any).contains(event.target as Node)
        ) {
          setIsFocused(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isFocused]);

  return (
    <VStack>
      <Pressable
        py={10}
        rounded={15}
        borderWidth={1}
        position="relative"
        justifyContent="center"
        borderColor={newDesignColors.borderColor}
      >
        {!isFocused && (
          <Pressable
            px={15}
            alignItems="center"
            gap={15}
            w="100%"
            onPress={() => setIsFocused(true)}
            flexDirection="row"
          >
            {prefix}
            <HStack alignItems="center" w="90%" justifyContent="space-between">
              <View gap={6} flex={1}>
                <FormLabel title={label} required={required} />
                {text && (
                  <HtmlEntitiesText
                    text={text}
                    variant="mediumText12Black"
                    numberOfLines={1}
                  />
                )}
              </View>
              {!readonly && (
                <Pressable onPress={() => setIsFocused(true)}>
                  <Image
                    h={23}
                    w={23}
                    alt=""
                    source={require("../../../../assets/icons/edit.png")}
                  />
                </Pressable>
              )}
            </HStack>
          </Pressable>
        )}

        {isFocused && (
          <ConditionalRender
            condition={Platform.OS !== "web"}
            ifTrue={
              <HStack
                position="relative"
                zIndex={1}
                alignItems="center"
                px={10}
                py={10}
              >
                {prefix}
                <View w={"93%"}>
                  <Text px={15} pt={5} variant="mediumText">
                    {label}
                  </Text>
                  <AutocompleteDropdown
                    direction="down"
                    inputHeight={34}
                    closeOnBlur={false}
                    showChevron={false}
                    initialValue={value}
                    clearOnFocus={false}
                    dataSet={dataSet}
                    closeOnSubmit={false}
                    onClear={() => {
                      setValue?.("");
                      setText("");
                    }}
                    onChangeText={handleChangeText}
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
                      maxHeight: 28,
                      backgroundColor: newDesignColors.white,
                      borderRadius: 12,
                    }}
                    textInputProps={{
                      style: {
                        padding: 0,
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
                          setTouched(true);
                          onSelect?.(item?.id);
                          setText(item?.title ?? "");
                          setValue?.(item?.id);
                        }}
                      >
                        <Text variant="mediumText12Black">{item.title}</Text>
                      </Pressable>
                    )}
                  />
                </View>
              </HStack>
            }
            ifFalse={
              <View
                ref={dropdownRef}
                px={15}
                py={10}
                zIndex={1}
                position="relative"
              >
                <FormLabel title={label} required={required} />
                <View
                  borderWidth={1}
                  borderRadius={8}
                  borderColor={newDesignColors.borderColor}
                  h={40}
                  w={"100%"}
                  mt={3}
                  justifyContent="center"
                >
                  <TextInput
                    value={text}
                    onChange={handleChangeText}
                    inputStyle={{
                      height: "100%",
                      width: "100%",
                      paddingHorizontal: 5,
                    }}
                  />
                </View>
                <View
                  bg={newDesignColors.white}
                  mt={10}
                  borderRadius={13}
                  shadowColor="#000"
                  shadowOffset={{ width: 3, height: 2 }}
                  shadowOpacity={0.2}
                  shadowRadius={3}
                  elevation={3}
                  maxHeight={150}
                >
                  {filteredOptions.length > 0 ? (
                    <FlatList
                      data={filteredOptions}
                      keyboardShouldPersistTaps="handled"
                      keyExtractor={(item) => item.id}
                      ItemSeparatorComponent={() => (
                        <Divider h={1} bg={newDesignColors.borderColor} />
                      )}
                      renderItem={({ item }) => (
                        <Pressable
                          p={10}
                          onPress={() => handleSelect(item)}
                          backgroundColor="transparent"
                        >
                          <Text variant="mediumText12Black">{item.title}</Text>
                        </Pressable>
                      )}
                    />
                  ) : (
                    <Text
                      textAlign="center"
                      py={10}
                      variant="mediumText12Black"
                    >
                      {NO_RESULTS_FOUND}
                    </Text>
                  )}
                </View>
              </View>
            }
          />
        )}
      </Pressable>

      <ErrorMessage<T> {...{ identifier: name as keyof T }} />
    </VStack>
  );
};
