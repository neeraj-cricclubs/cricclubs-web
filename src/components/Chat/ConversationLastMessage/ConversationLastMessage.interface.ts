import { MsgTypes } from "../../../interfaces/ChatInterface";

export interface ConversationLastMessageProps {
  userId: number | undefined;
  lastMsg?: string;
  lastMessageDeletedMembers?: number[];
  lastMsgType: MsgTypes;
}
