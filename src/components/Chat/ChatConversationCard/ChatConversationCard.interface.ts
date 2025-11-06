import {ConversationList} from '../../../interfaces/ChatInterface';

export interface ChatConversationCardProps {
  item: ConversationList;
  isConversationSelected: boolean;
  onPressCallback: (item: ConversationList) => void;
  onLongPressCallback: (item: ConversationList) => void;
}
