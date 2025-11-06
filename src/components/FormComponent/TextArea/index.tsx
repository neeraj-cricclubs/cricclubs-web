import { Textarea, TextareaInput, View } from "@gluestack-ui/themed";
import { useField } from "formik";
import { t } from "i18next";
import React, { useCallback, useMemo } from "react";
import { colors, newDesignColors } from "../../../styles/colors";
import { ErrorMessage } from "../ErrorMessage";
import { FieldHeader } from "../FieldHeader";
import { FormConfigProps } from "../FormComponent.interface";
import { FormLabel } from "../FormLabel";

export const TextAreaField = <T extends {}>(props: FormConfigProps<T>) => {
  const {
    label,
    required,
    title,
    formikProps,
    identifier,
    placeholder,
    readonly,
  } = props;

  const [field, _, helpers] = useField(identifier as string);
  const { setValue, setTouched } = helpers;

  const inputValue = useMemo(() => field?.value, [field]);
  const name = useMemo(() => field?.name, [field]);

  const handleChange = useCallback((value: string) => {
    setTouched(true);
    setValue?.(value);
  }, []);

  const handleBlur = useCallback(
    () => formikProps?.handleBlur(name as string),
    [formikProps, name]
  );

  return (
    <View
      borderWidth={1}
      bg={newDesignColors.white}
      py={10}
      px={15}
      borderRadius={15}
      borderColor={newDesignColors.borderColor}
    >
      {title && <FieldHeader {...props} />}
      <FormLabel title={label} required={required} />
      <Textarea
        mt={7}
        borderWidth={0}
        borderColor={colors.black}
        bg={newDesignColors.white}
      >
        <TextareaInput
          readOnly={readonly}
          value={inputValue as string}
          color={colors.black}
          placeholder={placeholder ?? t("WRITE_HERE")}
          fontSize={12}
          placeholderTextColor={newDesignColors.black}
          onChangeText={handleChange}
          onBlur={handleBlur}
          p={0}
          fontWeight={"$semibold"}
        />
      </Textarea>
      <ErrorMessage<T> {...{ identifier: name as keyof T }} />
    </View>
  );
};
