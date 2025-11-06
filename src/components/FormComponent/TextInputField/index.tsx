import { View } from "@gluestack-ui/themed";
import { useField } from "formik";
import React, { useCallback, useMemo } from "react";
import { FloatingInput } from "../../FloatingInput";
import { ErrorMessage } from "../ErrorMessage";
import { FieldHeader } from "../FieldHeader";
import { FormConfigProps } from "../FormComponent.interface";

export const TextInputField = <T extends {}>(props: FormConfigProps<T>) => {
  const {
    label,
    required,
    title,
    formikProps,
    identifier,
    placeholder,
    fieldProps,
    onChange,
    readonly,
  } = props;

  const [field, _, helpers] = useField(identifier as string);

  const { setValue, setTouched } = helpers;

  const name = useMemo(() => field?.name, [field]);

  const inputValue = useMemo(() => field?.value, [field]);

  const handleBlur = useCallback(
    () => formikProps?.handleBlur(name as string),
    [formikProps, name]
  );

  const onChangeHandler = useCallback(
    (value: string) => {
      onChange?.(value);
      setTouched(true);
      setValue?.(value);
    },
    [onChange]
  );

  return (
    <View>
      {title && <FieldHeader {...props} />}
      {/* <FormLabel title={label} required={required} /> */}
      <FloatingInput
        {...{
          value: inputValue as string,
          label: label as string,
          required,
          onChange: onChangeHandler,
          onBlur: handleBlur,
          placeHolder: placeholder ?? "Enter",
          readonly,
          ...fieldProps,
        }}
      />
      <ErrorMessage<T> {...{ identifier: name as keyof T }} />
    </View>
  );
};
