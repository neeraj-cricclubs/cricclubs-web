import { ChatMessages } from "../../../interfaces/ChatInterface";

export interface ChatMessagesListProps {
  userId: number;
  messages: ChatMessages[];
  onLongPressCallback: (item: ChatMessages) => void;
}
