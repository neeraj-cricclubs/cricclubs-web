import {Text, VStack} from '@gluestack-ui/themed';
import React from 'react';
import {newDesignColors} from '../../../../../../../../../../styles/colors';
import {PlayerInfoCardProps} from './PlayerInfoCard.interface';

export const PlayerInfoCard = ({title, value}: PlayerInfoCardProps) => {
  return (
    <VStack
      justifyContent="center"
      alignItems="center"
      flex={1}
      bg={newDesignColors.white}
      p={10}
      borderRadius={10}
      style={{
        shadowColor: '#286DAD80',
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
        elevation: 1,
      }}>
      <Text variant="semiBoldText15Black">{value ?? 0}</Text>
      <Text variant="mediumText11Grey" pt={5}>
        {title}
      </Text>
    </VStack>
  );
};
