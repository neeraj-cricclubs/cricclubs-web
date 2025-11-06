import { HStack, Switch, Text } from "@gluestack-ui/themed";
import { useField } from "formik";
import React, { useCallback, useMemo } from "react";
import { newDesignColors } from "../../../styles/colors";
import { FormConfigProps } from "../FormComponent.interface";

export const SwitchField = <T extends {}>(props: FormConfigProps<T>) => {
  const { label, formikProps, identifier, fieldProps, readonly } = props;

  const [field, _, helpers] = useField(identifier as string);

  const { setValue, setTouched } = helpers;

  const toggleValue = useMemo(() => field?.value, [field]);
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
      // p={13}
      // bg={newDesignColors.white}
      // borderWidth={1}
      // borderRadius={15}
      // borderColor={newDesignColors.borderColor}
    >
      <Text fontSize={13} variant="mediumText12Black">
        {label}
      </Text>
      <Switch
        value={toggleValue}
        onValueChange={onChangeHandler}
        trackColor={{
          true: newDesignColors.primaryColor,
          false: newDesignColors.borderColor,
        }}
        size="sm"
        {...fieldProps}
      />
    </HStack>
  );
};
