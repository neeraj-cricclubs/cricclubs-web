import {Text} from '@gluestack-ui/themed';
import {useField} from 'formik';
import React from 'react';
import {ConditionalRender} from '../../ConditionalRender';
import {ErrorMessageProps} from './ErrorMessage.interface';

export const ErrorMessage = <T extends {}>({
  identifier,
}: ErrorMessageProps<T>) => {
  const [_, meta] = useField(identifier as string);

  return (
    <ConditionalRender
      condition={!!(meta && meta?.error && meta?.touched)}
      ifTrue={
        <Text variant="regularText10Red" pl={10} mt={5}>
          {meta?.error as string}
        </Text>
      }
      ifFalse={<></>}
    />
  );
};
