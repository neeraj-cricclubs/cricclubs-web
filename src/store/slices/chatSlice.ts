import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import {
  getChatConversationsListThunk,
  getChatMembersThunk,
  getMessagesByIdsThunk,
  getMessagesThunk,
  getRecentlyActiveListThunk,
} from "../../api/thunks/chatThunk";
import {
  ChatMembers,
  ChatMessages,
  ConversationList,
  MessageActions,
  RecentlyActiveList,
} from "../../interfaces/ChatInterface";

interface InitialValues {
  blockedUsers: string[];
  showDeleteModal: boolean;
  chatMembers?: ChatMembers;
  showDeleteOption: boolean;
  sendMessageLoader: boolean;
  meta: { loading: boolean };
  showBlockUserModal: boolean;
  showMoreOptionsModal: boolean;
  chatMessages?: ChatMessages[];
  selectedConnections: number[];
  messageActions: MessageActions;
  messagesByIds?: ChatMessages[];
  selectedConversations: string[];
  selectedMsgsForDeletion: string[];
  selectedChatItem?: ConversationList;
  showMuteNotificationsModal: boolean;
  conversationList?: ConversationList[];
  recentlyActiveList?: RecentlyActiveList[];
  groupedMessages: {
    media: ChatMessages[];
    docs: ChatMessages[];
    links: ChatMessages[];
  };
}

const initialValues: InitialValues = {
  blockedUsers: [],
  messageActions: null,
  showDeleteModal: false,
  showDeleteOption: false,
  chatMessages: undefined,
  selectedConnections: [],
  meta: { loading: false },
  sendMessageLoader: false,
  selectedConversations: [],
  showBlockUserModal: false,
  selectedMsgsForDeletion: [],
  showMoreOptionsModal: false,
  selectedChatItem: undefined,
  showMuteNotificationsModal: false,
  groupedMessages: { media: [], docs: [], links: [] },
};

export const chatSlice = createSlice({
  name: "chat",
  initialState: initialValues,

  reducers: {
    setSelectedConversation: (state, action) => {
      set(state, "selectedConversations", action.payload);
    },
    setSelectedConnections: (state, action) => {
      set(state, "selectedConnections", action.payload);
    },
    setShowDeleteModal: (state, action) => {
      set(state, "showDeleteModal", action.payload);
    },
    setShowBlockUserModal: (state, action) => {
      set(state, "showBlockUserModal", action.payload);
    },
    setShowMuteNotificationsModal: (state, action) => {
      set(state, "showMuteNotificationsModal", action.payload);
    },
    setSelectedchatItem: (state, action) => {
      set(state, "selectedChatItem", action.payload);
    },
    setGroupedMessages: (state, action) => {
      set(state, "groupedMessages", action.payload);
    },
    setAddNewMessage: (state, action) => {
      set(state, "chatMessages", action.payload);
    },
    setSelectedMsgsForDeletion: (state, action) => {
      set(state, "selectedMsgsForDeletion", action.payload);
    },
    setShowDeleteOption: (state, action) => {
      set(state, "showDeleteOption", action.payload);
    },
    setMessageActions: (state, action: PayloadAction<MessageActions>) => {
      set(state, "messageActions", action.payload);
    },
    setShowMoreOptionsModal: (state, action) => {
      set(state, "showMoreOptionsModal", action.payload);
    },
    setBlockedUsers: (state, action) => {
      set(state, "blockedUsers", action.payload);
    },
    setSendMessageLoader: (state, action) => {
      set(state, "sendMessageLoader", action.payload);
    },
    updateConversationList: (state, action) => {
      set(state, "conversationList", action.payload);
    },
  },
  extraReducers(builder) {
    if (
      getChatConversationsListThunk &&
      getRecentlyActiveListThunk &&
      getMessagesThunk &&
      getMessagesByIdsThunk &&
      getChatMembersThunk
    ) {
      builder
        .addCase(getChatConversationsListThunk.pending, (state) => {
          set(state, "meta", { loading: true });
        })
        .addCase(getChatConversationsListThunk.fulfilled, (state, action) => {
          set(state, "conversationList", action.payload?.data);
          set(state, "meta", { loading: false, status: "success" });
        })
        .addCase(getChatConversationsListThunk.rejected, (state) => {
          set(state, "meta", { loading: false });
        })

        .addCase(getRecentlyActiveListThunk.pending, (state) => {
          set(state, "meta", { loading: true });
        })
        .addCase(getRecentlyActiveListThunk.fulfilled, (state, action) => {
          set(state, "recentlyActiveList", action.payload?.data);
          set(state, "meta", { loading: false, status: "success" });
        })
        .addCase(getRecentlyActiveListThunk.rejected, (state) => {
          set(state, "meta", { loading: false });
        })

        .addCase(getMessagesThunk.pending, (state) => {
          set(state, "meta", { loading: true });
        })
        .addCase(getMessagesThunk.fulfilled, (state, action) => {
          set(
            state,
            "chatMessages",
            Array.isArray(action.payload?.data) ? action.payload?.data : []
          );
          set(state, "meta", { loading: false, status: "success" });
        })
        .addCase(getMessagesThunk.rejected, (state) => {
          set(state, "meta", { loading: false });
        })

        .addCase(getMessagesByIdsThunk.pending, (state) => {
          set(state, "meta", { loading: true });
        })
        .addCase(getMessagesByIdsThunk.fulfilled, (state, action) => {
          set(state, "messagesByIds", action.payload?.data);
          set(state, "meta", { loading: false, status: "success" });
        })
        .addCase(getMessagesByIdsThunk.rejected, (state) => {
          set(state, "meta", { loading: false });
        })

        .addCase(getChatMembersThunk.pending, (state) => {
          set(state, "meta", { loading: true });
        })
        .addCase(getChatMembersThunk.fulfilled, (state, action) => {
          set(state, "chatMembers", action.payload?.data);
          set(state, "meta", { loading: false, status: "success" });
        })
        .addCase(getChatMembersThunk.rejected, (state) => {
          set(state, "meta", { loading: false });
        });
    }
  },
});

export const {
  setBlockedUsers,
  setAddNewMessage,
  setMessageActions,
  setGroupedMessages,
  setShowDeleteModal,
  setShowDeleteOption,
  setSelectedchatItem,
  setSendMessageLoader,
  setShowBlockUserModal,
  updateConversationList,
  setSelectedConnections,
  setShowMoreOptionsModal,
  setSelectedConversation,
  setSelectedMsgsForDeletion,
  setShowMuteNotificationsModal,
} = chatSlice.actions;

export default chatSlice.reducer;
