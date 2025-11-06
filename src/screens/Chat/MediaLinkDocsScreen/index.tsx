import React, {useEffect} from 'react';
import {useSelector} from 'react-redux';
import {StackParamsList} from '../../../interfaces/NavigationInterface';
import {ChatTopTabs} from '../../../routes/ChatTopTabs';
import {getChatMessages, getSelectedChatItem} from '../../../store/selector';
import {setGroupedMessages} from '../../../store/slices/chatSlice';
import {dispatch} from '../../../store/store';
import {groupData} from './MediaLinkDocsScreen.helpers';

export const MediaLinkDocsScreen = ({
  navigation,
}: StackParamsList<'MediaLinkDocsScreen'>) => {
  const messagesList = useSelector(getChatMessages) || [];
  const selectedChatItem = useSelector(getSelectedChatItem);

  useEffect(() => {
    navigation.setOptions({
      title: selectedChatItem?.groupName || selectedChatItem?.otherUserName,
    });
  }, [navigation]);

  useEffect(() => {
    const res = groupData({messages: messagesList});
    dispatch(setGroupedMessages(res));
  }, [dispatch, messagesList]);

  return <ChatTopTabs />;
};
