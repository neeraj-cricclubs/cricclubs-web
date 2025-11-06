import {HStack, Image, Pressable, Text} from '@gluestack-ui/themed';
import React from 'react';
import {RESOURCE_URL} from '../../../utils/constants';
import {CheckBox} from '../../CheckBox';
import {ChatConnectionCardProps} from './ConnectionCard.interface';

export const ChatConnectionCard = ({
  item,
  onPressCallback,
  showCheckBox = true,
  isConnectionSelected,
}: ChatConnectionCardProps) => {
  return (
    <Pressable flex={1} onPress={() => onPressCallback(item)}>
      <HStack
        py={8}
        px={16}
        gap={12}
        flex={1}
        alignItems="center"
        justifyContent="space-between">
        <HStack gap={12} alignItems="center">
          <Image
            w={40}
            h={40}
            alt=""
            borderRadius={40}
            source={
              item?.profileImagePath
                ? {
                    uri: `${RESOURCE_URL}${item?.profileImagePath}`,
                  }
                : require('../../../../assets/default/user-cc.png')
            }
          />
          <Text variant="mediumText16Black">
            {item?.firstName} {item?.lastName}
          </Text>
        </HStack>
        {showCheckBox && (
          <CheckBox
            checked={isConnectionSelected}
            onPress={() => onPressCallback(item)}
            style={{
              paddingBottom: 0,
            }}
            checkBoxStyle={{width: 24, height: 24, borderRadius: 4}}
          />
        )}
      </HStack>
    </Pressable>
  );
};
