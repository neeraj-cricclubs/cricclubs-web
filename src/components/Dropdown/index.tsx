import {HStack, Image, Pressable, Text, VStack} from '@gluestack-ui/themed';
import React, {useState} from 'react';
import {newDesignColors} from '../../styles/colors';
import {ConditionalRender} from '../ConditionalRender';
import {DropdownDataProps, DropdownProps} from './Dropdown.interfaces';

export const Dropdown = ({
  data,
  title,
  render,
  defaultOpen = false,
  selectedItem,
  prefix,
  suffix,
}: DropdownProps) => {
  const [openDropdown, setOpenDropdown] = useState(defaultOpen);

  return (
    <VStack
      borderWidth={1}
      borderRadius={10}
      borderColor={newDesignColors.borderColor}
      backgroundColor={newDesignColors.white}>
      <Pressable
        alignItems="center"
        justifyContent="space-between"
        flexDirection="row"
        backgroundColor={newDesignColors.white}
        borderRadius={10}
        onPress={() => setOpenDropdown(!openDropdown)}
        py={15}
        px={10}
        borderBottomWidth={openDropdown ? 1 : 0}
        borderBottomColor={openDropdown ? newDesignColors?.borderColor : ''}
        gap={10}>
        <HStack gap={10} alignItems="center" flex={1}>
          {prefix}
          <Text variant="textSmallSemiBold">{title}</Text>
        </HStack>
        <HStack gap={10} alignItems="center">
          {suffix}
          <Image
            source={require('../../../assets/icons/arrow_drop_down.png')}
            h={23}
            w={23}
            alt=""
            style={{transform: [{rotate: openDropdown ? '180deg' : '0deg'}]}}
          />
        </HStack>
      </Pressable>
      {openDropdown && (
        <ConditionalRender
          condition={!!render}
          ifTrue={render}
          ifFalse={
            <VStack backgroundColor={newDesignColors.white} borderRadius={10}>
              {data
                ?.filter(Boolean)
                ?.map((item: DropdownDataProps, index: number) => (
                  <Pressable
                    py={15}
                    px={10}
                    key={item.key}
                    onPress={item.action}
                    disabled={item?.disable}
                    opacity={item?.disable ? 0.3 : 1}
                    bg={
                      selectedItem === item?.key
                        ? newDesignColors.highlightedTextColor
                        : newDesignColors.white
                    }
                    borderBottomLeftRadius={index === data?.length - 1 ? 10 : 0}
                    borderBottomRightRadius={
                      index === data?.length - 1 ? 10 : 0
                    }>
                    {item.value !== '' && (
                      <Text
                        flex={1}
                        fontSize={13}
                        variant="mediumTextDotColor"
                        color={
                          selectedItem === item?.key
                            ? newDesignColors.black
                            : newDesignColors.dotColor
                        }>
                        {item.value}
                      </Text>
                    )}
                    {item?.subLabel && (
                      <Text
                        variant="mediumTextDotColor"
                        fontSize={13}
                        color={
                          selectedItem === item?.key
                            ? newDesignColors.black
                            : newDesignColors.dotColor
                        }>
                        {item.subLabel}
                      </Text>
                    )}
                    {item.render}
                  </Pressable>
                ))}
            </VStack>
          }
        />
      )}
    </VStack>
  );
};
