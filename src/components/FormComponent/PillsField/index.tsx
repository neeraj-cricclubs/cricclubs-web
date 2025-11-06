import {HStack, Text, View} from '@gluestack-ui/themed';
import {useField} from 'formik';
import React, {useCallback, useMemo} from 'react';
import {newDesignColors} from '../../../styles/colors';
import {Tabs} from '../../Tabs';
import {FormConfigProps} from '../FormComponent.interface';

export const PillsField = <T extends {}>(props: FormConfigProps<T>) => {
  const {label, required, fieldProps, identifier} = props;

  const [field, _, helpers] = useField(identifier as string);

  const {setValue, setTouched} = helpers;

  const value = useMemo(() => field?.value, [field]);
  const name = useMemo(() => field?.name, [field]);

  const onChangeTabHandler = useCallback((key: string) => {
    setTouched(true);
    setValue(key);
    fieldProps?.onChangeTab?.(key);
  }, []);

  return (
    <View
      p={13}
      gap={10}
      bg={newDesignColors.white}
      borderWidth={1}
      borderColor={newDesignColors?.borderColor}
      borderRadius={15}>
      <HStack alignItems="center" gap={5}>
        <Text variant="semiBoldText12Black">{label}</Text>
        {required && <Text color={newDesignColors.red}>*</Text>}
      </HStack>
      {fieldProps && (
        <Tabs
          {...{
            ...fieldProps,
            defaultTab: value ?? fieldProps?.data?.[0]?.key,
            onChangeTab: onChangeTabHandler,
          }}
        />
      )}
    </View>
  );
};
