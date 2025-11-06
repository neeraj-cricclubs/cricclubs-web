import {Pressable, Text} from '@gluestack-ui/themed';
import {ButtonProps} from '../../interfaces/commonInterfaces';
import {newDesignColors} from '../../styles/colors';
import React from 'react';

export const PrimaryButton = ({
  title,
  onPress,
  pressableStyle,
}: ButtonProps) => {
  return (
    <Pressable
      py={12}
      borderWidth={1}
      borderRadius={150}
      borderColor={newDesignColors.orange}
      alignItems="center"
      onPress={onPress}
      style={pressableStyle}>
      <Text variant="mediumText12Orange">{title}</Text>
    </Pressable>
  );
};
