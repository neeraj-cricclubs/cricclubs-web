import {HStack, Text, VStack} from '@gluestack-ui/themed';
import React from 'react';
import {newDesignColors} from '../../../styles/colors';
import {FormConfigProps} from '../FormComponent.interface';

export const FieldHeader = (props: FormConfigProps) => {
  const {title, description, required} = props;
  return (
    <VStack gap={5} pb={5}>
      <HStack alignItems="center" gap={5}>
        <Text variant="mediumText12Black">{title}</Text>
        {required && <Text color={newDesignColors.red}>*</Text>}
      </HStack>
      {description && <Text variant="mediumText9DotColor">{description}</Text>}
    </VStack>
  );
};
