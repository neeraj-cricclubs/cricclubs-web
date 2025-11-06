import { HStack, Text, View } from "@gluestack-ui/themed";
import { useField } from "formik";
import React, { useCallback, useEffect, useMemo } from "react";
import { newDesignColors } from "../../../styles/colors";
import { Radio } from "../../Radio";
import { ErrorMessage } from "../ErrorMessage";
import { FormConfigProps } from "../FormComponent.interface";

export const RadioField = <T extends {}>(props: FormConfigProps<T>) => {
  const {
    label,
    identifier,
    options,
    required,
    onChange,
    readonly,
    setDefaultValue = true,
  } = props;

  const [field, _, helpers] = useField(identifier as string);

  const { setValue, setTouched } = helpers;

  const value = useMemo(() => field?.value, [field]);
  const name = useMemo(() => field?.name, [field]);

  const radioValue = useMemo(
    () => options?.find((option) => option.id === value),
    [options, value]
  );

  const onChangeHandler = useCallback(
    (id: string) => {
      onChange?.(id);
      setTouched(true);
      setValue?.(id);
    },
    [onChange]
  );

  useEffect(() => {
    if (options) {
      setDefaultValue && onChangeHandler((value ?? options?.[0]?.id) as string);
    }
  }, [options]);

  return (
    <View
      p={13}
      bg={newDesignColors.white}
      borderWidth={1}
      borderColor={newDesignColors?.borderColor}
      borderRadius={15}
    >
      <HStack alignItems="center" gap={5}>
        <Text variant="semiBoldText12Black">{label}</Text>
        {required && <Text color={newDesignColors.red}>*</Text>}
      </HStack>
      <HStack
        flexWrap="wrap"
        alignItems="center"
        justifyContent="space-between"
      >
        {options?.map((item) => (
          <Radio
            key={item?.id}
            isActive={item?.id === radioValue?.id}
            label={String(item?.value) ?? ""}
            handlePress={() => !readonly && onChangeHandler(item?.id as string)}
          />
        ))}
      </HStack>
      <ErrorMessage<T> {...{ identifier: name as keyof T }} />
    </View>
  );
};
