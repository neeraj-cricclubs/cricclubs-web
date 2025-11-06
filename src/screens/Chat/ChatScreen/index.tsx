import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { t } from "i18next";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import SocketApis from "../../../api/socketApi";
import {
  getChatConversationsListThunk,
  getRecentlyActiveListThunk,
} from "../../../api/thunks/chatThunk";
import { ChatConversationCard } from "../../../components/Chat/ChatConversationCard";
import LoaderComponent from "../../../components/LoaderComponent";
import ModalComponent from "../../../components/ModalComponent";
import { Radio } from "../../../components/Radio";
import { SearchComponent } from "../../../components/SearchComponent";
import { SkipLoginComponent } from "../../../components/SkipLoginComponent";
import { ChatController } from "../../../controllers/ChatController";
import { ConversationList } from "../../../interfaces/ChatInterface";
import { HomeTabParamList } from "../../../routes/HomeTabs";
import {
  getConversationList,
  getSelectedConversations,
  getSkipLogin,
  getUserLoginDetails,
} from "../../../store/selector";
import {
  setSelectedchatItem,
  setSelectedConversation,
  setShowBlockUserModal,
  setShowDeleteModal,
  setShowMuteNotificationsModal,
} from "../../../store/slices/chatSlice";
import { setSelectedUserId } from "../../../store/slices/userProfileSlice";
import { dispatch, ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { CCSupportUser } from "../../../utils/constants";
import { muteNotificationsData } from "./ChatScreen.helpers";

export interface TabParamsList<T extends keyof HomeTabParamList> {
  navigation?: StackNavigationProp<HomeTabParamList, T>;
  route?: { params: { hashTag: string } };
}

export const ChatScreen = ({}: TabParamsList<"Chat">) => {
  const chatController = new ChatController();
  const isFocused = useIsFocused();

  const navigation = useNavigation();

  const skipLogin = useSelector(getSkipLogin);
  const conversationList = useSelector(getConversationList) ?? [];
  const selectedConversations = useSelector(getSelectedConversations);
  const showDeleteModal = useSelector(
    (state: ReducerState) => state.chat.showDeleteModal
  );
  const showMuteNotificationModal = useSelector(
    (state: ReducerState) => state.chat.showMuteNotificationsModal
  );
  const showBlockUserModal = useSelector(
    (state: ReducerState) => state.chat.showBlockUserModal
  );

  const loginDetails = useSelector(getUserLoginDetails);

  const [muteTime, setMuteTime] = useState("");
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const initialRender = useRef(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedConversationDetails, setSelectedConversationDetails] =
    useState<ConversationList | null>();

  const filteredConversations = useMemo(() => {
    if (!conversationList) return [];

    let updatedList = [...conversationList];

    // Find index of CCSupportUser in the list
    const indexFound = updatedList?.findIndex(
      (conversation) =>
        conversation?.members?.includes(CCSupportUser?.userId) ||
        conversation?.otherUserId === CCSupportUser?.userId ||
        conversation?.userId === CCSupportUser?.userId
    );

    if (indexFound > -1) {
      // If found, move CCSupportUser to the top
      const itemFound = updatedList?.splice(indexFound, 1)[0];
      updatedList = [
        { ...itemFound, isCricClubsSupport: true, status: "active" },
        ...updatedList,
      ];
    } else if (
      CCSupportUser &&
      !updatedList?.some(
        (conversation) => conversation?.userId === CCSupportUser.userId
      )
    ) {
      // If not found, add CCSupportUser to the top
      updatedList.unshift(CCSupportUser);
    }

    return updatedList.filter(
      (conversation) =>
        conversation?.groupName
          ?.toLowerCase()
          ?.includes(searchText.toLowerCase()) ||
        conversation?.otherUserName
          ?.toLowerCase()
          ?.includes(searchText.toLowerCase())
    );
  }, [conversationList, searchText]);

  const getData = async () => {
    if (loginDetails) {
      await Promise.all([
        dispatch(getChatConversationsListThunk()),
        dispatch(getRecentlyActiveListThunk()),
      ]);
    }
  };

  useFocusEffect(
    useCallback(() => {
      (async () => {
        if (conversationList?.length === 0 && initialRender.current) {
          setIsLoading(true);
        }
        dispatch(setSelectedUserId(loginDetails?.userId));
        await getData();

        if (conversationList?.length === 0 && initialRender.current) {
          setIsLoading(false);
        }
        initialRender.current = false;
      })();

      return () => {
        dispatch(setSelectedConversation([]));
      };
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      let socketApi: SocketApis | null = null;

      const setupSocket = async () => {
        socketApi = await SocketApis.getInstance();

        const subscription = socketApi.getMessage().subscribe({
          next: (data) => {
            chatController.getMessagesFromSocket(data?.message);
            chatController.updateMessageStatus({
              conversationId: data?.message?.conversationId,
              otherUserId: [data?.message?.sender],
            });
          },
          error: (err) =>
            console.error("Error in getMessage subscription", err),
        });

        // return () => {
        //   console.log("Unsubscribing from getMessage");
        //   subscription.unsubscribe();
        // };
      };

      if (isFocused) {
        setupSocket();
      }

      // return () => {
      //   console.log("Cleanup on unmount, chat screen");
      //   socketApi?.unSubscribe();
      // };
    }, [isFocused])
  );

  const handleSelectConversation = useCallback(
    (conversationId: string, conversation: ConversationList) => {
      if (selectedConversations?.includes(conversationId)) {
        const updatedConversations = selectedConversations?.filter(
          (id) => id !== conversationId
        );

        dispatch(setSelectedConversation(updatedConversations));
        setSelectedConversationDetails(null);
      } else {
        if (selectedConversations?.length < 1) {
          dispatch(setSelectedConversation([conversationId]));
          setSelectedConversationDetails(conversation);
        }
      }
    },
    [selectedConversations]
  );

  const renderItem = useCallback(
    ({ item }: { item: ConversationList }) => {
      const isSelected = selectedConversations?.includes(item?.conversationId);

      return (
        <ChatConversationCard
          item={item}
          key={item?.conversationId}
          onPressCallback={() => {
            // if (selectedConversations?.length > 0) {
            //   handleSelectConversation(item?.conversationId);
            // } else {
            dispatch(setSelectedchatItem(item));
            navigation?.navigate("ConversationScreen");
            // }
          }}
          onLongPressCallback={() => {
            handleSelectConversation(item?.conversationId, item);
          }}
          isConversationSelected={isSelected}
        />
      );
    },
    [selectedConversations]
  );

  const listFooterComponent = useCallback(() => <VStack h={76} />, []);

  if (skipLogin) {
    return <SkipLoginComponent />;
  }

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <VStack flex={1} bg={newDesignColors.white}>
      <ScrollView
        flex={1}
        stickyHeaderIndices={[0]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={getData}
            colors={[newDesignColors.primaryColor]}
          />
        }
      >
        <VStack bg={newDesignColors.backgroundColor}>
          <SearchComponent
            placeholder={t("SEARCH")}
            showCloseIcon={true}
            searchQuery={searchText}
            setSearchQuery={setSearchText}
            style={{
              marginTop: 11,
              marginBottom: 9,
              marginHorizontal: 14,
              height: 43,
              paddingVertical: Platform.OS === "web" ? 10 : 0,
            }}
          />
        </VStack>
        <FlatList
          mb={66}
          renderItem={renderItem}
          data={filteredConversations}
          keyboardShouldPersistTaps="handled"
          ListFooterComponent={listFooterComponent}
        />
      </ScrollView>
      <Pressable
        w={55}
        h={55}
        right={14}
        bottom={120}
        borderRadius={28}
        alignItems="center"
        position="absolute"
        justifyContent="center"
        bg={newDesignColors.primaryColor}
        onPress={() => {
          navigation?.navigate("NewChatScreen");
        }}
      >
        <Image
          w={24}
          h={24}
          alt=""
          source={require("../../../../assets/icons/add.png")}
        />
      </Pressable>

      {showBlockUserModal && (
        <ModalComponent
          showModal={showBlockUserModal}
          headerTitle={t("BLOCK_USER")}
          onClickCancel={() => {
            dispatch(setShowBlockUserModal(false));
          }}
          onClickOk={async () => {
            setIsLoading(true);

            await chatController.blockUser({
              userId: selectedConversationDetails?.otherUserId as number,
              action: "BLOCK",
            });
            setSelectedConversationDetails(null);
            dispatch(setSelectedConversation([]));
            dispatch(setShowBlockUserModal(false));

            setIsLoading(false);
          }}
          onClose={() => {
            dispatch(setShowBlockUserModal(false));
          }}
        >
          <Text variant="mediumTextDotColor">
            {`Are you sure you want to block ${
              selectedConversationDetails?.otherUserName ||
              selectedConversationDetails?.groupName
            }`}
          </Text>
        </ModalComponent>
      )}

      {showMuteNotificationModal && (
        <ModalComponent
          showModal={showMuteNotificationModal}
          headerTitle={t("MUTE_NOTIFICATIONS_CONFIRMATION")}
          onClickCancel={() => {
            dispatch(setShowMuteNotificationsModal(false));
          }}
          onClickOk={async () => {
            setIsLoading(true);

            await chatController.muteUnMuteConversation({ muteTime: muteTime });
            dispatch(setSelectedConversation([]));
            dispatch(setShowMuteNotificationsModal(false));
            setMuteTime("");

            setIsLoading(false);
          }}
          onClose={() => {
            dispatch(setShowMuteNotificationsModal(false));
          }}
        >
          {muteNotificationsData?.map((item) => (
            <Radio
              key={item?.id}
              label={item.label}
              isActive={item?.value === muteTime}
              handlePress={() => setMuteTime(item?.value)}
            />
          ))}
        </ModalComponent>
      )}

      {showDeleteModal && (
        <ModalComponent
          showModal={showDeleteModal}
          headerTitle={t("DELETE_COMPLETE_CONVERSATION")}
          rightButtonTitle={t("DELETE")}
          onClickCancel={() => {
            dispatch(setShowDeleteModal(false));
          }}
          onClickOk={async () => {
            setIsLoading(true);

            await chatController.deleteConversation();
            dispatch(setSelectedConversation([]));
            dispatch(setShowDeleteModal(false));

            setIsLoading(false);
          }}
          onClose={() => {
            dispatch(setShowDeleteModal(false));
          }}
        >
          <Text mb={14} variant="mediumTextDotColor">
            {t("DELETE_WARNING_PERMANENT")}
          </Text>
          <Text variant="mediumTextDotColor">
            {t("DELETE_WARNING_RECIPIENT")}
          </Text>
        </ModalComponent>
      )}
    </VStack>
  );
};
