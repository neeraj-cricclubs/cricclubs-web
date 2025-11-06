import {
  FlatList,
  Icon,
  Image,
  PlayIcon,
  Pressable,
  Text,
  VStack,
} from '@gluestack-ui/themed';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Dimensions} from 'react-native';
import Video, {VideoRef} from 'react-native-video';
import {useSelector} from 'react-redux';
import {ChatMessages} from '../../../../../interfaces/ChatInterface';
import {ReducerState} from '../../../../../store/store';
import {newDesignColors} from '../../../../../styles/colors';
import {RESOURCE_URL} from '../../../../../utils/constants';
import {decryptText} from '../../../ChatScreen/ChatScreen.helpers';
import {groupByYearAndMonth} from '../../MediaLinkDocsScreen.helpers';

const windowWidth = Dimensions.get('window').width;

export const MediaScreen = () => {
  const groupedMessages = useSelector(
    (state: ReducerState) => state.chat.groupedMessages,
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const videoRefs = useRef<Map<string, VideoRef>>(new Map());

  const data = useMemo(() => {
    return groupByYearAndMonth(groupedMessages?.media || []);
  }, [groupedMessages]);

  const flattenedData = useMemo(
    () =>
      Object.entries(data).map(([year, messages]) => ({
        title: year,
        data: messages,
      })),
    [data],
  );

  const togglePlayPause = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  const renderSectionHeader = useCallback(
    ({title}: {title: string}) => (
      <VStack p={10} bg={newDesignColors.backgroundColor}>
        <Text variant="semiBoldText15Black">{title}</Text>
      </VStack>
    ),
    [],
  );

  const renderSection = useCallback(
    ({item}: {item: ChatMessages}) => {
      return item?.msgType === 'IMAGE' ? (
        <Image
          w={windowWidth / 3}
          h={windowWidth / 3}
          alt=""
          source={{
            uri: `${RESOURCE_URL}${decryptText(item?.text)}`,
          }}
        />
      ) : (
        <VStack position="relative">
          <Video
            source={{
              uri: `${RESOURCE_URL}${decryptText(item?.text)}`,
            }}
            ref={ref => videoRefs.current.set(item.messageId, ref!)}
            onBuffer={e => console.log('Buffering:', e)}
            onError={e => console.log('Error:', e)}
            resizeMode="cover"
            paused={!isPlaying}
            style={{
              width: windowWidth / 3,
              height: windowWidth / 3,
            }}
          />
          <Pressable
            position="absolute"
            top={'50%'}
            left={'50%'}
            transform={[{translateX: -10}, {translateY: -10}]}
            onPress={togglePlayPause}>
            <Icon as={PlayIcon} size="xl" color={newDesignColors.white} />
          </Pressable>
        </VStack>
      );
    },
    [isPlaying, videoRefs],
  );

  const renderItem = useCallback(
    ({item}) => (
      <VStack>
        {renderSectionHeader({title: item?.title})}
        <FlatList
          numColumns={3}
          data={item?.data}
          renderItem={renderSection}
          keyExtractor={(item, index) => index.toString()}
        />
      </VStack>
    ),
    [renderSection, renderSectionHeader],
  );

  return (
    <FlatList
      data={flattenedData.reverse()}
      renderItem={renderItem}
      keyExtractor={(item, index) => index.toString()}
      ListFooterComponent={() => <VStack style={{height: 10}} />}
    />
  );
};
