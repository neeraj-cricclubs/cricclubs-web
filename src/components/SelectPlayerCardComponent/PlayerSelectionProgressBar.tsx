import {FlatList, Image, Text, View} from '@gluestack-ui/themed';
import React from 'react';

interface PlayerCountStatusProps {
  maximumPlayers: number;
  selectedPlayers: number;
}

export const PlayerSelectionProgressBar = ({
  maximumPlayers,
  selectedPlayers,
}: PlayerCountStatusProps) => {
  const renderItem = ({item, index}: {item: number; index: number}) => {
    const isSelected = index < selectedPlayers;
    const isLastSelected = index === selectedPlayers - 1;

    return (
      <View key={index} position="relative">
        <Image
          w={28}
          h={12}
          alt=""
          source={
            isSelected
              ? require('../../../assets/icons/selectedPlayerBar.png')
              : require('../../../assets/icons/unSelectedPlayerBar.png')
          }
        />
        {isLastSelected && (
          <Text
            position="absolute"
            top={0}
            left={0}
            right={0}
            bottom={0}
            fontSize={10}
            textAlign="center"
            variant="semiBoldText8Black">
            {selectedPlayers}
          </Text>
        )}
      </View>
    );
  };

  return (
    <FlatList
      horizontal
      alignSelf="center"
      renderItem={renderItem}
      keyExtractor={item => item?.toString()}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{alignItems: 'center'}}
      ItemSeparatorComponent={() => <View style={{width: 1}} />}
      data={Array.from({length: maximumPlayers}, (_, index) => index)}
    />
  );
};
