import {
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useCallback, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  addRemoveMembersThunk,
  getChatMembersThunk,
} from "../../../api/thunks/chatThunk";
import LoaderComponent from "../../../components/LoaderComponent";
import { ShowToast } from "../../../components/ShowToast";
import { StackParamsList } from "../../../interfaces/NavigationInterface";
import { Connection } from "../../../interfaces/UserProfileInterface";
import {
  getChatMembers,
  getPlayerConnections,
  getSelectedChatItem,
  getSelectedConnections,
  getUserLoginDetails,
} from "../../../store/selector";
import { setSelectedchatItem } from "../../../store/slices/chatSlice";
import { dispatch } from "../../../store/store";
import { RESOURCE_URL } from "../../../utils/constants";
import { iconMap } from "../GroupInformationScreen/GroupInformationScreen.helpers";

export const ViewMembersScreen = ({
  navigation,
}: StackParamsList<"ViewMembersScreen">) => {
  const chatMembers = useSelector(getChatMembers);
  const connectionsList = useSelector(getPlayerConnections);
  const selectedChatItem = useSelector(getSelectedChatItem);
  const selectedConnections = useSelector(getSelectedConnections);
  const loginDetails = useSelector(getUserLoginDetails);

  const toast = useToast();

  const [isLoading, setIsLoading] = useState(false);

  const chatMemberKeys = useMemo(() => {
    return chatMembers
      ? Object.keys(chatMembers)
          .map((key) => parseInt(key))
          ?.filter(
            (item) => !selectedChatItem?.chatDeletedMembers?.includes(item)
          )
      : [];
  }, [chatMembers, selectedChatItem]);

  const filteredConnections = useMemo(() => {
    const connectionsMap = new Map(
      connectionsList?.map((connection) => [connection.userId, connection]) ||
        []
    );

    return chatMemberKeys.map((chatMemberKey) => {
      if (connectionsMap.has(chatMemberKey)) {
        return connectionsMap.get(chatMemberKey);
      } else {
        return {
          userId: chatMemberKey,
          firstName: chatMembers?.[chatMemberKey] || null,
          lastName: null,
          profileImagePath: null,
          status: null,
          isConnected: null,
          connectCount: null,
          isFollowing: null,
          isConnectRequested: null,
          isConnectRequestedBy: null,
          claimStatus: null,
        };
      }
    });
  }, [connectionsList, chatMemberKeys, chatMembers]);

  const onPressRemove = async ({
    selectedPersonID,
  }: {
    selectedPersonID: number;
  }) => {
    setIsLoading(true);
    const res = unwrapResult(
      await dispatch(
        addRemoveMembersThunk({
          action: "REMOVE",
          conversationId: selectedChatItem?.conversationId as string,
          data: [selectedPersonID],
        })
      )
    );

    if (res?.responseState) {
      const temp = { ...selectedChatItem };

      temp.chatDeletedMembers = [
        ...(temp.chatDeletedMembers ?? []),
        selectedPersonID,
      ];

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
  };

  const renderItem = useCallback(({ item }: { item: Connection }) => {
    return (
      <HStack
        py={8}
        px={16}
        gap={12}
        flex={1}
        alignItems="center"
        justifyContent="space-between"
      >
        <HStack gap={12} alignItems="center">
          <Image
            w={40}
            h={40}
            alt=""
            borderRadius={40}
            source={
              item?.profileImagePath
                ? {
                    uri: `${RESOURCE_URL}${item?.profileImagePath}`,
                  }
                : require("../../../../assets/default/user-cc.png")
            }
          />
          {loginDetails?.userId === item?.userId ? (
            <Text variant="mediumText16Black">You</Text>
          ) : (
            <Text variant="mediumText16Black">
              {item?.firstName} {item?.lastName}
            </Text>
          )}
        </HStack>
        {!selectedChatItem?.groupAdmins?.includes(item?.userId) &&
          selectedChatItem?.groupAdmins?.includes(loginDetails?.userId) && (
            <Pressable
              onPress={() => onPressRemove({ selectedPersonID: item?.userId })}
            >
              <Image w={20} h={20} alt="" source={iconMap.delete} />
            </Pressable>
          )}
      </HStack>
    );
  }, []);

  const listFooterComponent = useCallback(
    () => <VStack h={selectedConnections?.length > 0 ? 76 : 0} />,
    [selectedConnections]
  );

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <FlatList
      windowSize={10}
      removeClippedSubviews
      renderItem={renderItem}
      initialNumToRender={15}
      maxToRenderPerBatch={30}
      data={filteredConnections}
      keyboardShouldPersistTaps="handled"
      keyExtractor={(item, index) => index.toString()}
      getItemLayout={(data, index) => ({
        length: 60,
        offset: 60 * index,
        index,
      })}
      ListFooterComponent={listFooterComponent}
    />
  );
};
