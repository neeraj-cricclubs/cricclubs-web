import {FlatList, Text, VStack} from '@gluestack-ui/themed';
import React, {useCallback, useMemo} from 'react';
import {useSelector} from 'react-redux';
import {ReducerState} from '../../../../../store/store';
import {groupByYearAndMonth} from '../../MediaLinkDocsScreen.helpers';
import {newDesignColors} from '../../../../../styles/colors';
import {ChatMessages} from '../../../../../interfaces/ChatInterface';
import {decryptText} from '../../../ChatScreen/ChatScreen.helpers';

export const LinksScreen = () => {
  const groupedMessages = useSelector(
    (state: ReducerState) => state.chat.groupedMessages,
  );

  const data = useMemo(() => {
    return groupByYearAndMonth(groupedMessages?.links || []);
  }, [groupedMessages]);

  const flattenedData = useMemo(
    () =>
      Object.entries(data).map(([year, messages]) => ({
        title: year,
        data: messages,
      })),
    [data],
  );

  const renderSectionHeader = useCallback(
    ({title}: {title: string}) => (
      <VStack p={10} bg={newDesignColors.backgroundColor}>
        <Text variant="semiBoldText15Black">{title}</Text>
      </VStack>
    ),
    [],
  );

  const renderSection = useCallback(
    ({item}: {item: ChatMessages}) => <Text>{decryptText(item?.text)}</Text>,
    [],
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
