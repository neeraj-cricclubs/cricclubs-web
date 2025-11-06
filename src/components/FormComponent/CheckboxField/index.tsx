import { HStack } from "@gluestack-ui/themed";
import { useField } from "formik";
import React, { useCallback, useMemo } from "react";
import { newDesignColors } from "../../../styles/colors";
import { CheckBox } from "../../CheckBox";
import { ErrorMessage } from "../ErrorMessage";
import { FieldHeader } from "../FieldHeader";
import { FormConfigProps } from "../FormComponent.interface";

export const CheckboxField = <T extends {}>(props: FormConfigProps<T>) => {
  const { identifier, readonly } = props;

  const [field, _, helpers] = useField(identifier as string);

  const { setValue, setTouched } = helpers;

  const value = useMemo(() => field?.value, [field]);
  const name = useMemo(() => field?.name, [field]);

  const onChangeHandler = useCallback((value: boolean) => {
    if (!readonly) {
      setTouched(true);
      setValue(value);
    }
  }, []);

  return (
    <HStack
      alignItems="center"
      justifyContent="space-between"
      p={13}
      bg={newDesignColors.white}
      borderWidth={1}
      borderRadius={15}
      borderColor={newDesignColors.borderColor}
    >
      <FieldHeader {...props} />
      <CheckBox
        checked={value}
        onPress={onChangeHandler}
        style={{ paddingBottom: 0 }}
      />
      <ErrorMessage<T> {...{ identifier: name as keyof T }} />
    </HStack>
  );
};
