import {
  FlatList,
  HStack,
  Image,
  Pressable,
  ScrollView,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { getConnectionsListThunk } from "../../../api/thunks/userProfileThunk";
import { ChatConnectionCard } from "../../../components/Chat/ChatConnectionCard";
import LoaderComponent from "../../../components/LoaderComponent";
import { SearchComponent } from "../../../components/SearchComponent";
import { StackParamsList } from "../../../interfaces/NavigationInterface";
import { Connection } from "../../../interfaces/UserProfileInterface";
import { getPlayerConnections } from "../../../store/selector";
import { setSelectedchatItem } from "../../../store/slices/chatSlice";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";

export const NewChatScreen = ({
  navigation,
}: StackParamsList<"NewChatScreen">) => {
  const connectionsList = useSelector(getPlayerConnections);

  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const filteredConnections = useMemo(
    () =>
      connectionsList?.filter(
        (connection) =>
          connection?.firstName
            ?.toLowerCase()
            ?.includes(searchText.toLowerCase()) ||
          connection?.lastName
            ?.toLowerCase()
            ?.includes(searchText.toLowerCase())
      ),
    [connectionsList, searchText]
  );

  const getData = async () => {
    setIsLoading(true);

    await dispatch(getConnectionsListThunk({}));

    setIsLoading(false);
  };

  useEffect(() => {
    getData();
  }, []);

  const renderItem = useCallback(({ item }: { item: Connection }) => {
    return (
      <ChatConnectionCard
        item={item}
        showCheckBox={false}
        onPressCallback={(item) => {
          dispatch(
            setSelectedchatItem({
              conversationId: undefined,
              groupName: null,
              groupImage: null,
              members: [],
              groupAdmins: null,
              lastMsg: null,
              lastMsgType: null,
              lastMsgUserId: null,
              lastMsgTimeStamp: null,
              createdDateTime: null,
              otherUserId: item?.userId,
              otherUserName: `${item?.firstName} ${item?.lastName}`,
              otherUserImagePath: item?.profileImagePath,
              isCricClubsSupport: false,
              status: null,
              unReadCount: null,
              memberIdNameMap: null,
              chatDeletedMembers: null,
              chatBlockedMembers: null,
              lastMessageDeletedMembers: [],
              muteNotifications: 0,
            })
          );
          navigation.navigate("ConversationScreen");
        }}
      />
    );
  }, []);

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

        <Pressable
          px={13}
          py={12}
          onPress={() =>
            navigation.navigate("AddGroupMembersScreen", {
              type: "createGroup",
            })
          }
        >
          <HStack gap={14} alignItems="center">
            <VStack
              w={42}
              h={42}
              borderRadius={21}
              alignItems="center"
              justifyContent="center"
              bg={newDesignColors.primaryColor}
            >
              <Image
                w={24}
                h={24}
                alt=""
                source={require("../../../../assets/icons/profile-add.png")}
              />
            </VStack>
            <Text variant="semiBoldText12Black">{t("CREATE_NEW_GROUP")}</Text>
          </HStack>
        </Pressable>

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
          ListFooterComponent={<VStack h={76} />}
        />
      </ScrollView>
    </VStack>
  );
};
