import {Image, VStack} from '@gluestack-ui/themed';
import React from 'react';
import {newDesignColors} from '../../../styles/colors';

interface ConversationStatusIndicatorProps {
  isSelected: boolean;
  status?: string; // 'active' | 'inActive' | null;
}

export const ConversationStatusIndicator = ({
  isSelected,
  status,
}: ConversationStatusIndicatorProps) => {
  if (isSelected) {
    return (
      <Image
        w={16}
        h={16}
        alt=""
        right={0}
        bottom={0}
        position="absolute"
        source={require('../../../../assets/icons/successIcon.png')}
      />
    );
  }

  if (status === 'active') {
    return (
      <VStack
        p={3}
        right={0}
        bottom={0}
        alignItems="center"
        position="absolute"
        borderRadius={'$full'}
        justifyContent="center"
        bg={newDesignColors.white}>
        <VStack w={8} h={8} borderRadius={4} bg={newDesignColors.lightGreen} />
      </VStack>
    );
  }

  if (status === 'inActive') {
    return (
      <VStack
        right={0}
        bottom={0}
        alignItems="center"
        position="absolute"
        borderRadius={'$full'}
        justifyContent="center"
        bg={newDesignColors.white}>
        <Image
          w={16}
          h={16}
          alt=""
          source={require('../../../../assets/icons/away.png')}
        />
      </VStack>
    );
  }

  return null;
};
