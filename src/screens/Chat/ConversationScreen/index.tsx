import { KeyboardAvoidingView, Text, useToast } from "@gluestack-ui/themed";
import { useFocusEffect, useIsFocused } from "@react-navigation/native";
import { t } from "i18next";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AppState,
  Keyboard,
  Platform,
  TouchableWithoutFeedback,
} from "react-native";
import { useSelector } from "react-redux";
import EmojiPicker from "rn-emoji-keyboard";
import SocketApis from "../../../api/socketApi";
import { ChatMessagesList } from "../../../components/Chat/ChatMessagesList";
import LoaderComponent from "../../../components/LoaderComponent";
import ModalComponent from "../../../components/ModalComponent";
import { Radio } from "../../../components/Radio";
import { ChatController } from "../../../controllers/ChatController";
import { ChatMessages, MsgTypes } from "../../../interfaces/ChatInterface";
import { StackParamsList } from "../../../interfaces/NavigationInterface";
import {
  getBlockedUsers,
  getChatMessages,
  getSelectedChatItem,
  getUserLoginDetails,
  shouldShowDeleteOption,
} from "../../../store/selector";
import {
  setAddNewMessage,
  setBlockedUsers,
  setMessageActions,
  setSelectedMsgsForDeletion,
  setSendMessageLoader,
  setShowBlockUserModal,
  setShowDeleteOption,
  setShowMoreOptionsModal,
  setShowMuteNotificationsModal,
} from "../../../store/slices/chatSlice";
import { setAppState } from "../../../store/slices/LoginSlice";
import { dispatch, ReducerState } from "../../../store/store";
import { copyToClipboard } from "../../../utils/common";
import {
  encryptText,
  muteNotificationsData,
} from "../ChatScreen/ChatScreen.helpers";
import { ActionSheetItem } from "./components/ActionSheetComponent";
import { MsgReplyActionSheetComponent } from "./components/ActionSheetComponent/MsgReplyActionSheetComponent";
import { MessageActionsBar } from "./components/MessageActionsBar";
import { MessageInputBar } from "./components/MessageInputBar";

export const ConversationScreen = ({
  navigation,
}: StackParamsList<"ConversationScreen">) => {
  const chatController = new ChatController();
  const isFocused = useIsFocused();

  const blockedUsers = useSelector(getBlockedUsers);
  const messagesList = useSelector(getChatMessages) || [];
  const selectedChatItem = useSelector(getSelectedChatItem);
  const loggedInUserDetails = useSelector(getUserLoginDetails);
  const showDeleteOption = useSelector(shouldShowDeleteOption);
  const showMoreOptionsModal = useSelector(
    (state: ReducerState) => state.chat.showMoreOptionsModal
  );
  const showMuteNotificationModal = useSelector(
    (state: ReducerState) => state.chat.showMuteNotificationsModal
  );
  const showBlockUserModal = useSelector(
    (state: ReducerState) => state.chat.showBlockUserModal
  );
  const messageActions = useSelector(
    (state: ReducerState) => state.chat.messageActions
  );

  const [muteTime, setMuteTime] = useState("");
  const [message, setMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showActionSheet, setShowActionSheet] = useState<boolean>(false);
  const [isOpenEmojiPicker, setIsOpenEmojiPicker] = useState<boolean>(false);
  const [showmsgReplyActionSheet, setShowMsgReplyActionSheet] = useState(false);
  const [selectedAction, setSelectedAction] = useState<
    "clear chat" | "block" | "notification" | null
  >(null);
  const appStatus = useRef<boolean>(false);

  const longPressSelectedMsg = useRef<ChatMessages | null>();

  const toast = useToast();

  useFocusEffect(
    useCallback(() => {
      let socketApi: SocketApis | null = null;

      dispatch(setAppState(true));

      const setupSocket = async () => {
        console.log("Setting up getMessage listener, conversation screen");

        socketApi = await SocketApis.getInstance();

        const isBlocked = selectedChatItem?.chatBlockedMembers?.includes(
          selectedChatItem?.otherUserId
        );
        if (selectedChatItem?.conversationId && !isBlocked) {
          chatController.updateMessageStatus({
            conversationId: selectedChatItem?.conversationId,
            otherUserId: [`${selectedChatItem?.otherUserId}`],
          });
        }

        const subscription = socketApi.getMessage().subscribe({
          next: (data) => {
            chatController.getMessagesFromSocketInConversation(data?.message);
          },
          error: (err) =>
            console.error("Error in getMessage subscription", err),
        });

        await chatController.socketMessageStatusChanged();

        return () => {
          console.log("Unsubscribing from getMessage");
          subscription.unsubscribe();
        };
      };

      if (isFocused) {
        setTimeout(() => {
          setupSocket();
        }, 1000);
      }

      return () => {
        console.log("Cleanup on unmount, conversation screen");
        dispatch(setAppState(false));
        socketApi?.unSubscribe();
      };
    }, [isFocused])
  );

  const actionSheetItems: ActionSheetItem[] = [
    {
      title: t("CAMERA"),
      action: () => {
        Platform.OS !== "web" &&
          chatController.onPressLaunchCamera({
            toast,
            conversationId: selectedChatItem?.conversationId as string,
            msgType: "IMAGE",
          });
      },
      imageSource: require("../../../../assets/icons/cameraCircle.png"),
    },
    {
      title: t("RECORD_VIDEO"),
      action: () => {
        Platform.OS !== "web" &&
          chatController.onPressLaunchCamera({
            toast,
            conversationId: selectedChatItem?.conversationId as string,
            msgType: "VIDEO",
          });
      },
      imageSource: require("../../../../assets/icons/userCircle.png"),
    },
    {
      title: t("GALLERY"),
      action: () => {
        chatController.onPressOpenGallery({
          toast,
          conversationId: selectedChatItem?.conversationId as string,
        });
      },
      subTitle: t("SHARE_PHOTOS_AND_VIDEOS"),
      imageSource: require("../../../../assets/icons/gallaryCircle.png"),
    },
    {
      title: t("LOCATION"),
      action: async () => {
        if (Platform.OS !== "web") {
          dispatch(setSendMessageLoader(true));

          const res = await chatController.getCurrentLocation(toast);

          await chatController.sendMessage({
            msgType: "LOCATION",
            text: encryptText(`${res?.latitude},${res.longitude}`),
            conversationId: selectedChatItem?.conversationId as string,
          });

          dispatch(setSendMessageLoader(false));
        }
      },
      subTitle: t("SHARE_YOUR_LOCATION"),
      imageSource: require("../../../../assets/icons/locationCircle.png"),
    },
  ];

  const msgReplyactionSheetItems: ActionSheetItem[] = [
    {
      title: t("REPLY"),
      action: () => {
        dispatch(setMessageActions("reply"));
      },
      imageSource: require("../../../../assets/icons/info-circle.png"),
    },
    {
      title: t("COPY"),
      action: () => {
        copyToClipboard(longPressSelectedMsg.current?.text as string);
      },
      imageSource: require("../../../../assets/icons/copy.png"),
    },
    {
      title: t("FORWARD"),
      action: () => {
        dispatch(setMessageActions("forward"));
        dispatch(setShowDeleteOption(true));
      },
      imageSource: require("../../../../assets/icons/downRightArrow.png"),
    },
    {
      title: t("DELETE"),
      action: () => {
        dispatch(setMessageActions("delete"));
        dispatch(setShowDeleteOption(true));
      },
      imageSource: require("../../../../assets/icons/deleteOutline.png"),
    },
  ];

  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === "active") {
        appStatus.current = true;
      } else if (nextAppState === "background") {
        appStatus.current = false;
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );
    return () => subscription.remove();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);

    await chatController.fetchData({
      selectedChatItem,
      appStatus: appStatus.current,
    });

    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    navigation.setOptions({
      title: selectedChatItem?.groupName || selectedChatItem?.otherUserName,
      isGroupName: !!selectedChatItem?.groupName,
      isCricClubsSupport: selectedChatItem?.isCricClubsSupport,
      imagePath:
        selectedChatItem?.groupImage || selectedChatItem?.otherUserImagePath,
    });
  }, [navigation]);

  const toggleActionSheet = useCallback(
    () => setShowActionSheet((prev) => !prev),
    []
  );

  const toggleMsgReplyActionSheet = useCallback(
    () => setShowMsgReplyActionSheet((prev) => !prev),
    []
  );

  const onClickHandleSendMessage = async () => {
    dispatch(setSendMessageLoader(true));

    let tempMessage = message;

    setMessage("");

    if (message?.length > 0) {
      const data: {
        msgType: MsgTypes;
        text: string;
        conversationId: string;
        receiver?: number;
        replyMessageId?: string;
      } = {
        msgType: "TEXT",
        text: encryptText(tempMessage),
        conversationId: selectedChatItem?.conversationId as string,
      };

      if (selectedChatItem?.otherUserName === "CricClubs Support") {
        data.receiver = selectedChatItem?.otherUserId;
      }

      if (!selectedChatItem?.conversationId && selectedChatItem?.otherUserId) {
        data.receiver = selectedChatItem?.otherUserId;
      }

      if (messageActions === "reply") {
        data.receiver = selectedChatItem?.groupName
          ? 0
          : selectedChatItem?.otherUserId;
        data.replyMessageId = longPressSelectedMsg.current?.messageId;
      }

      await chatController.sendMessage(data);

      setMessage("");
      longPressSelectedMsg.current = null;
      dispatch(setMessageActions(null));
    }

    dispatch(setSendMessageLoader(false));
  };

  useEffect(() => {
    return () => {
      dispatch(setShowDeleteOption(false));
      dispatch(setSelectedMsgsForDeletion([]));
      dispatch(dispatch(setAddNewMessage(undefined)));
    };
  }, []);

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 80 : undefined} // Adjust if your header is fixed
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <>
          <ChatMessagesList
            messages={messagesList}
            onLongPressCallback={(e) => {
              toggleMsgReplyActionSheet();
              longPressSelectedMsg.current = e;
            }}
            userId={loggedInUserDetails?.userId as number}
          />
          {/* </KeyboardAwareScrollView> */}

          {showDeleteOption || blockedUsers?.length > 0 ? (
            <MessageActionsBar />
          ) : (
            <MessageInputBar
              message={message}
              setMessage={setMessage}
              showActionSheet={showActionSheet}
              actionSheetItems={actionSheetItems}
              toggleActionSheet={toggleActionSheet}
              selectedMessage={longPressSelectedMsg.current}
              setIsOpenEmojiPicker={setIsOpenEmojiPicker}
              onClickSendMessage={onClickHandleSendMessage}
            />
          )}

          {isOpenEmojiPicker && Platform.OS !== "web" && (
            <EmojiPicker
              enableSearchBar
              enableRecentlyUsed
              defaultHeight="50%"
              allowMultipleSelections
              open={isOpenEmojiPicker}
              onEmojiSelected={(e) => setMessage((prev) => prev + e.emoji)}
              onClose={() => setIsOpenEmojiPicker(false)}
            />
          )}

          <MsgReplyActionSheetComponent
            handleClose={toggleMsgReplyActionSheet}
            showActionSheet={showmsgReplyActionSheet}
            actionSheetItems={msgReplyactionSheetItems}
          />

          {showMoreOptionsModal && (
            <ModalComponent
              showModal={showMoreOptionsModal}
              onClickCancel={() => {
                dispatch(setShowMoreOptionsModal(false));
                setSelectedAction(null);
              }}
              onClickOk={async () => {
                dispatch(setShowMoreOptionsModal(false));

                if (selectedAction === "block") {
                  dispatch(setShowBlockUserModal(true));
                } else if (selectedAction === "notification") {
                  if (selectedChatItem?.muteNotifications === 1) {
                    await chatController.muteUnMuteConversation({
                      muteTime: 0,
                      unMute: 1,
                    });
                  } else {
                    dispatch(setShowMuteNotificationsModal(true));
                  }
                } else if (selectedAction === "clear chat") {
                  await chatController.clearAllMessages();
                }

                setSelectedAction(null);
              }}
              onClose={() => {
                dispatch(setShowMoreOptionsModal(false));
                setSelectedAction(null);
              }}
            >
              <Radio
                label={
                  selectedChatItem?.muteNotifications === 1
                    ? t("UNMUTE_NOTIFICATION")
                    : t("MUTE_NOTIFICATION")
                }
                isActive={selectedAction === "notification"}
                handlePress={() => setSelectedAction("notification")}
                pressableStyle={{ marginTop: 30 }}
              />
              <Radio
                label={t("CLEAR_CHAT")}
                isActive={selectedAction === "clear chat"}
                handlePress={() => setSelectedAction("clear chat")}
              />
              {selectedChatItem?.otherUserName && (
                <Radio
                  label={
                    blockedUsers?.length > 0
                      ? t("UNBLOCK_USER")
                      : t("BLOCK_USER")
                  }
                  isActive={selectedAction === "block"}
                  handlePress={() => setSelectedAction("block")}
                />
              )}
            </ModalComponent>
          )}

          {showBlockUserModal && (
            <ModalComponent
              showModal={showBlockUserModal}
              headerTitle={t("BLOCK_USER")}
              onClickCancel={() => {
                dispatch(setShowBlockUserModal(false));
              }}
              onClickOk={async () => {
                if (blockedUsers?.length > 0) {
                  dispatch(setBlockedUsers([]));

                  await chatController.blockUser({
                    action: "UNBLOCK",
                    userId: selectedChatItem?.otherUserId as number,
                  });

                  navigation.goBack();
                } else {
                  dispatch(
                    setBlockedUsers([
                      ...blockedUsers,
                      selectedChatItem?.conversationId,
                    ])
                  );

                  await chatController.blockUser({
                    userId: selectedChatItem?.otherUserId as number,
                    action: "BLOCK",
                  });
                }
                dispatch(setShowBlockUserModal(false));
              }}
              onClose={() => {
                dispatch(setShowBlockUserModal(false));
              }}
            >
              <Text variant="mediumTextDotColor">
                {`Are you sure you want to ${
                  blockedUsers?.length > 0 ? "unBlock" : "block"
                } ${
                  selectedChatItem?.otherUserName || selectedChatItem?.groupName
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
                await chatController.muteUnMuteConversation({
                  muteTime: muteTime,
                });
                dispatch(setShowMuteNotificationsModal(false));
                setMuteTime("");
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
        </>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};
