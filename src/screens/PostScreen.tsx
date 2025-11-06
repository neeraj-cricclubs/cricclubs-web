import {Box, Text} from '@gluestack-ui/themed';
import React from 'react';
import {StackParamsList} from '../interfaces/NavigationInterface';

export const PostScreen = ({navigation}: StackParamsList<'Post'>) => {
  return (
    <Box style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
      <Text color="black" fontSize={24}>
        Post Screen
      </Text>
    </Box>
  );
};
