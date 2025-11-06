import {
  FlatList,
  HStack,
  Image,
  Pressable,
  ScrollView,
  Text,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  addRemoveMembersThunk,
  getChatMembersThunk,
} from "../../../api/thunks/chatThunk";
import { ChatConnectionCard } from "../../../components/Chat/ChatConnectionCard";
import LoaderComponent from "../../../components/LoaderComponent";
import { SearchComponent } from "../../../components/SearchComponent";
import { ShowToast } from "../../../components/ShowToast";
import { StackParamsList } from "../../../interfaces/NavigationInterface";
import { Connection } from "../../../interfaces/UserProfileInterface";
import {
  getChatMembers,
  getPlayerConnections,
  getSelectedChatItem,
  getSelectedConnections,
} from "../../../store/selector";
import {
  setSelectedchatItem,
  setSelectedConnections,
} from "../../../store/slices/chatSlice";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";

export const AddGroupMembersScreen = ({
  navigation,
  route,
}: StackParamsList<"ConversationScreen">) => {
  const { type = "" } = route.params;

  const chatMembers = useSelector(getChatMembers);
  const connectionsList = useSelector(getPlayerConnections);
  const selectedChatItem = useSelector(getSelectedChatItem);
  const selectedConnections = useSelector(getSelectedConnections);

  const toast = useToast();

  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const chatMemberKeys = useMemo(() => {
    return chatMembers
      ? Object.keys(chatMembers)
          ?.map((key) => parseInt(key))
          ?.filter(
            (item) => !selectedChatItem?.chatDeletedMembers?.includes(item)
          )
      : [];
  }, [chatMembers, selectedChatItem]);

  const filteredConnections = useMemo(() => {
    if (type === "createGroup") {
      return connectionsList?.filter(
        (connection) =>
          connection?.firstName
            ?.toLowerCase()
            ?.includes(searchText.toLowerCase()) ||
          connection?.lastName
            ?.toLowerCase()
            ?.includes(searchText.toLowerCase())
      );
    } else {
      return connectionsList?.filter(
        (connection) => !chatMemberKeys?.includes(connection.userId)
      );
    }
  }, [connectionsList, searchText, chatMemberKeys]);

  useEffect(() => {
    return () => {
      dispatch(setSelectedConnections([]));
    };
  }, []);

  const handleSelectConnection = useCallback(
    (userId: number) => {
      if (selectedConnections?.includes(userId)) {
        const updatedConversations = selectedConnections?.filter(
          (id) => id !== userId
        );
        dispatch(setSelectedConnections(updatedConversations));
      } else {
        dispatch(setSelectedConnections([...selectedConnections, userId]));
      }
    },
    [selectedConnections]
  );

  const renderItem = useCallback(
    ({ item }: { item: Connection }) => {
      const isSelected = selectedConnections?.includes(item?.userId);

      return (
        <ChatConnectionCard
          item={item}
          showCheckBox
          isConnectionSelected={isSelected}
          onPressCallback={(item) => handleSelectConnection(item?.userId)}
        />
      );
    },
    [selectedConnections]
  );

  const listFooterComponent = useCallback(
    () => <VStack h={selectedConnections?.length > 0 ? 76 : 0} />,
    [selectedConnections]
  );

  const onPressNext = async () => {
    if (type === "createGroup") {
      navigation.navigate("NewGroupScreen");
    } else {
      setIsLoading(true);
      const res = unwrapResult(
        await dispatch(
          addRemoveMembersThunk({
            action: "ADD",
            conversationId: selectedChatItem?.conversationId as string,
            data: selectedConnections,
          })
        )
      );

      if (res?.responseState) {
        const temp = { ...selectedChatItem };

        const updatedChatDeletedMembers = temp?.chatDeletedMembers?.filter(
          (memberId) => !selectedConnections.includes(memberId)
        );

        temp.chatDeletedMembers = updatedChatDeletedMembers;

        dispatch(setSelectedchatItem(temp));

        await dispatch(
          getChatMembersThunk({
            conversationId: selectedChatItem?.conversationId as string,
          })
        );

        navigation.goBack();

        ShowToast({ title: res?.data, variant: "Success", toast });
      } else {
        ShowToast({ title: res?.errorMessage, variant: "Error", toast });
      }

      setIsLoading(false);
    }
  };

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <VStack flex={1} bg={newDesignColors.backgroundColor}>
      <ScrollView flex={1} stickyHeaderIndices={[0]}>
        <VStack
          borderBottomWidth={2}
          bg={newDesignColors.backgroundColor}
          borderColor={newDesignColors.borderColor}
        >
          <SearchComponent
            placeholder={t("SEARCH")}
            showCloseIcon={true}
            searchQuery={searchText}
            setSearchQuery={setSearchText}
            style={{
              marginTop: 11,
              marginBottom: 9,
              marginHorizontal: 14,
            }}
          />
        </VStack>

        <FlatList
          windowSize={10}
          removeClippedSubviews
          renderItem={renderItem}
          initialNumToRender={15}
          maxToRenderPerBatch={30}
          data={filteredConnections}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(item) => item?.userId}
          getItemLayout={(data, index) => ({
            length: 60,
            offset: 60 * index,
            index,
          })}
          ListFooterComponent={listFooterComponent}
        />
      </ScrollView>

      {selectedConnections?.length > 0 && (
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
          onPress={onPressNext}
        >
          <HStack gap={10} alignItems="center">
            <Text variant="mediumText14White">{`Add ${
              selectedConnections?.length
            } ${
              selectedConnections?.length === 1 ? "Member" : "Members"
            }`}</Text>
            <Image
              w={24}
              h={24}
              alt=""
              source={require("../../../../assets/icons/rightArrow.png")}
            />
          </HStack>
        </Pressable>
      )}
    </VStack>
  );
};
