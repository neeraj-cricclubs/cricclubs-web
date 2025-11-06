export interface ConversationList {
  conversationId: string;
  groupName?: string;
  groupImage?: string;
  members: number[];
  groupAdmins?: number[];
  lastMsg?: string;
  lastMsgType?: string;
  lastMsgUserId: number;
  lastMsgTimeStamp: string;
  createdDateTime: any;
  otherUserId: number;
  otherUserName?: string;
  otherUserImagePath?: string;
  isCricClubsSupport?: boolean;
  status?: string;
  unReadCount: number;
  memberIdNameMap: any;
  chatDeletedMembers?: any[];
  chatBlockedMembers: any;
  lastMessageDeletedMembers?: number[];
  muteNotifications: number;
}

export interface RecentlyActiveList {
  userId: number;
  firstName: string;
  lastName: string;
  profileImagePath: string;
  status: string;
  isConnected: number;
  connectCount: number;
  isFollowing: number;
  isConnectRequested: number;
  isConnectRequestedBy: number;
}

export interface ChatMembers {
  [playerId: string]: string;
}

export interface UrlMetadata {
  desc: string;
  image: string;
  title: string;
  type: string;
}

export interface ChatMessages {
  converstationId: string;
  messageId: string;
  sender: number;
  msgType: string;
  text: string | { lat?: any; long?: any; image?: string; text?: string };
  timestamp: string;
  status: string;
  fileType?: any;
  replyMessageId?: string;
  deleted?: number[];
  isURL?: boolean;
  urlMetadata?: UrlMetadata;
  replyMessageObject?: any;
}

export type MsgTypes =
  | "TEXT"
  | "IMAGE"
  | "LOCATION"
  | "OBJECT"
  | "VIDEO"
  | "FILE";

export type DeleteTypes = "me" | "all";

export type MessageActions = "forward" | "delete" | "reply" | null;

export interface MessageFromServer {
  conversationId: string;
  lastMsgUserId: number;
  messageId: string;
  msgType: string;
  receiver: number;
  sender: number;
  text: string;
  timeNow: string;
}
