import {HStack, Text} from '@gluestack-ui/themed';
import React from 'react';
import {Dimensions} from 'react-native';
import {newDesignColors} from '../styles/colors';

interface ShowToastProps {
  title: string;
  description?: string;
  variant?: 'Error' | 'Warning' | 'Success';
  toast: any;
}

let isToastVisible = false;

const windowWidth = Dimensions.get('window').width;

export const ShowToast = ({
  title,
  variant = 'Success',
  toast,
}: ShowToastProps) => {
  if (!isToastVisible) {
    isToastVisible = true;
    toast.show({
      render: () => {
        return (
          <HStack
            p={10}
            mt={50}
            mx={20}
            borderRadius={6}
            alignItems="center"
            justifyContent="space-between"
            bg={getToastColor(variant)}>
            <Text
              variant="mediumText12Black"
              color={variant === 'Success' ? '$black' : '$white'}>
              {title}
            </Text>
          </HStack>
        );
      },
      placement: 'top',
      style: {
        backgroundColor: 'transparent',
        marginHorizontal: 20,
        borderRadius: 16,
        elevation: 0,
      },
      onCloseComplete: () => {
        isToastVisible = false;
      },
    });
  }
};

const getImage = (variant: string) => {
  switch (variant) {
    case 'Error':
      return require('../../assets/icons/errorToastImage.png');
    case 'Success':
      return require('../../assets/icons/successToastImage.png');
    case 'Warning':
      return require('../../assets/icons/warningToastImage.png');
    default:
      return;
  }
};

const getToastColor = (variant: string) => {
  switch (variant) {
    case 'Error':
      return newDesignColors.red;
    case 'Success':
      return newDesignColors.paleGreen;
    case 'Warning':
      return newDesignColors.yellow;
    default:
      return;
  }
};
