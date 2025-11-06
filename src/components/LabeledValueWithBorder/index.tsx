import React from 'react';
import {VStack, Text} from '@gluestack-ui/themed';
import {ViewStyle} from 'react-native';
import {newDesignColors} from '../../styles/colors';
import {TextVariants} from '../../../config/variants';
import {HtmlEntitiesText} from '../HtmlEntitiesText';

interface LabeledValueWithBorderProps {
  label: string;
  value: string;
  borderColor?: string;
  containerStyle?: ViewStyle;
  valueVariant?: TextVariants;
}

export const LabeledValueWithBorder = ({
  label,
  value,
  containerStyle,
  borderColor = newDesignColors.ligntOrange,
  valueVariant = 'semiBoldMediumText10Black',
}: LabeledValueWithBorderProps) => {
  return (
    <VStack
      pl={10}
      gap={4}
      flex={1}
      borderLeftWidth={2}
      borderColor={borderColor}
      style={containerStyle}>
      <Text variant="regularText10Grey1">{label}</Text>
      <HtmlEntitiesText
        text={value?.trim() ? value : 'N/A'}
        variant={valueVariant}
      />
    </VStack>
  );
};
