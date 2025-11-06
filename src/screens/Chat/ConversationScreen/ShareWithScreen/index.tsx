import {
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  getChatConversationsListThunk,
  getRecentlyActiveListThunk,
} from "../../../../api/thunks/chatThunk";
import { ChatConversationCard } from "../../../../components/Chat/ChatConversationCard";
import LoaderComponent from "../../../../components/LoaderComponent";
import { ShowToast } from "../../../../components/ShowToast";
import { SkipLoginComponent } from "../../../../components/SkipLoginComponent";
import { ChatController } from "../../../../controllers/ChatController";
import { ConversationList } from "../../../../interfaces/ChatInterface";
import { StackParamsList } from "../../../../interfaces/NavigationInterface";
import {
  getChatMessages,
  getConversationList,
  getSkipLogin,
} from "../../../../store/selector";
import {
  setSelectedMsgsForDeletion,
  setShowDeleteOption,
} from "../../../../store/slices/chatSlice";
import { dispatch } from "../../../../store/store";
import { newDesignColors } from "../../../../styles/colors";
import { CCSupportUser } from "../../../../utils/constants";
import { CHAT_SCREEN } from "../../../../utils/strings";
import { encryptText } from "../../ChatScreen/ChatScreen.helpers";

export const ShareWithScreen = ({
  route,
  navigation,
}: StackParamsList<"ShareWithScreen">) => {
  const { selectedMessages = [], shareExternally = false } = route.params;

  const chatController = new ChatController();
  const toast = useToast();

  const skipLogin = useSelector(getSkipLogin);
  const chatMessages = useSelector(getChatMessages);
  const conversationList = useSelector(getConversationList);

  const [isLoading, setIsLoading] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const filteredConversations = useMemo(() => {
    if (!conversationList) return [];

    let updatedList = [...conversationList];

    // Find index of CCSupportUser in the list
    const indexFound = updatedList.findIndex(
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

    return updatedList;
  }, [conversationList]);

  const getData = async () => {
    setIsLoading(true);

    await Promise.all([
      dispatch(getChatConversationsListThunk()),
      dispatch(getRecentlyActiveListThunk()),
    ]);

    setIsLoading(false);
  };

  useEffect(() => {
    getData();
  }, []);

  if (skipLogin) {
    return <SkipLoginComponent />;
  }

  const onPressHandleSend = async () => {
    setIsLoading(true);

    if (!selectedMembers || !selectedMessages) {
      setIsLoading(false);
      return;
    }

    const sendPromises: Promise<void>[] = [];

    selectedMembers?.forEach((memberId) => {
      const selectedConversation = filteredConversations?.find(
        (eachConversation) => eachConversation?.conversationId === memberId
      );

      const receiver = selectedConversation?.otherUserId ?? 0;

      if (shareExternally) {
        selectedMessages?.forEach((message: any) => {
          if (
            message?.msgType === "TEXT" &&
            typeof message?.text === "string"
          ) {
            sendPromises.push(
              chatController.sendMessage({
                msgType: "TEXT",
                receiver,
                text: encryptText(message.text),
                conversationId: memberId,
              })
            );
          } else if (message?.msgType === "VIDEO") {
            sendPromises.push(
              chatController.sendMessage({
                msgType: "VIDEO",
                receiver,
                text: encryptText(message?.text),
                conversationId: memberId,
              })
            );
          } else if (message?.msgType === "IMAGE") {
            sendPromises.push(
              chatController.sendMessage({
                msgType: "IMAGE",
                receiver,
                text: encryptText(message?.text),
                conversationId: memberId,
              })
            );
          }
        });
      } else {
        const messagesToSend = chatMessages?.filter((message) =>
          selectedMessages.includes(message?.messageId)
        );

        if (!messagesToSend || messagesToSend.length === 0) {
          setIsLoading(false);
          return;
        }

        messagesToSend?.forEach((message) => {
          if (
            message?.msgType === "TEXT" &&
            typeof message?.text === "string"
          ) {
            sendPromises.push(
              chatController.sendMessage({
                msgType: "TEXT",
                receiver,
                text: encryptText(message.text),
                conversationId: memberId,
              })
            );
          } else if (message?.msgType === "VIDEO") {
            sendPromises.push(
              chatController.sendMessage({
                msgType: "VIDEO",
                receiver,
                text: encryptText(message?.text),
                conversationId: memberId,
              })
            );
          } else if (message?.msgType === "IMAGE") {
            sendPromises.push(
              chatController.sendMessage({
                msgType: "IMAGE",
                receiver,
                text: encryptText(message?.text),
                conversationId: memberId,
              })
            );
          }
        });
      }
    });

    try {
      await Promise.all(sendPromises);
      if (shareExternally) {
        navigation.goBack();
      } else {
        navigation.navigate("HOME_TABS", { screen: CHAT_SCREEN });
      }

      dispatch(setShowDeleteOption(false));
      dispatch(setSelectedMsgsForDeletion([]));

      ShowToast({ title: "Shared", variant: "Success", toast });
    } catch (error) {
      console.error("Failed to send messages:", error);
    }

    setIsLoading(false);
  };

  const handledSelection = useCallback(
    (userId: string) => {
      if (selectedMembers?.includes(userId)) {
        const updatedList = selectedMembers?.filter((e) => e !== userId);

        setSelectedMembers(updatedList);
      } else {
        setSelectedMembers((prev) => [...prev, userId]);
      }
    },
    [selectedMembers]
  );

  const renderItem = useCallback(
    ({ item }: { item: ConversationList }) => {
      const isSelected = selectedMembers?.includes(item?.conversationId);

      return (
        // <ChatConnectionCard
        //   item={item}
        //   key={item?.userId}
        //   onPressCallback={() => {
        //     handledSelection(item?.userId);
        //   }}
        //   isConnectionSelected={isSelected}
        //   showCheckBox
        // />

        <ChatConversationCard
          item={item}
          key={item?.conversationId}
          onPressCallback={() => {
            handledSelection(item?.conversationId);
          }}
          onLongPressCallback={() => {}}
          isConversationSelected={isSelected}
        />
      );
    },
    [selectedMembers]
  );

  const listFooterComponent = useCallback(
    () => <VStack h={selectedMembers?.length > 0 ? 76 : 0} />,
    [selectedMembers]
  );

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <VStack flex={1} bg={newDesignColors.backgroundColor}>
      <FlatList
        windowSize={10}
        removeClippedSubviews
        renderItem={renderItem}
        initialNumToRender={15}
        maxToRenderPerBatch={30}
        data={filteredConversations}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(item, index) => index.toString()}
        getItemLayout={(data, index) => ({
          length: 60,
          offset: 60 * index,
          index,
        })}
        ListFooterComponent={listFooterComponent}
      />

      {selectedMembers?.length > 0 && (
        <Pressable
          px={15}
          py={13}
          right={13}
          bottom={26}
          borderRadius={150}
          alignItems="center"
          position="absolute"
          justifyContent="center"
          bg={newDesignColors.blue}
          onPress={onPressHandleSend}
        >
          <HStack gap={10} alignItems="center">
            <Text variant="mediumText14White">{`Send (${selectedMembers?.length})`}</Text>
            <Image
              w={24}
              h={24}
              alt=""
              source={require("../../../../../assets/icons/rightArrow.png")}
            />
          </HStack>
        </Pressable>
      )}
    </VStack>
  );
};
