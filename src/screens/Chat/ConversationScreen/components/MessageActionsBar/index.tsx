import { HStack, Image, Pressable, Text, useToast } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useCallback, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../../../../components/ActionSheetComponent";
import { ChatController } from "../../../../../controllers/ChatController";
import { AppStackParamList } from "../../../../../routes/AppStack";
import {
  getBlockedUsers,
  getSelectedChatItem,
  getSelectedMsgsForDeletion,
} from "../../../../../store/selector";
import { setBlockedUsers } from "../../../../../store/slices/chatSlice";
import { dispatch, ReducerState } from "../../../../../store/store";
import { newDesignColors } from "../../../../../styles/colors";
import { ActionSheetItem } from "../ActionSheetComponent";

export const MessageActionsBar = () => {
  const chatController = new ChatController();
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const toast = useToast();

  const blockedUsers = useSelector(getBlockedUsers);
  const selectedChatItem = useSelector(getSelectedChatItem);
  const selectedMsgsForDeletion = useSelector(getSelectedMsgsForDeletion);
  const messageActions = useSelector(
    (state: ReducerState) => state.chat.messageActions
  );

  const [showActionSheet, setShowActionSheet] = useState<boolean>(false);

  const actionSheetRef = useRef<ActionSheetComponentRefProps>(null);

  const actionSheetItems: ActionSheetItem[] = [
    {
      title: `Delete ${selectedMsgsForDeletion?.length} For Me`,
      action: async () => {
        await chatController.deleteMessages({ deleteType: "me", toast });
      },
      imageSource: "",
    },
    {
      title: `Delete ${selectedMsgsForDeletion?.length} For Everyone`,
      action: async () => {
        await chatController.deleteMessages({ deleteType: "all", toast });
      },
      imageSource: "",
    },
  ];

  const toggleActionSheet = useCallback(() => {
    actionSheetRef.current?.open();
  }, []);

  const onPressForward = () => {
    navigation.navigate("ShareWithScreen", {
      selectedMessages: selectedMsgsForDeletion,
    });
  };

  const onPressUnBlock = async () => {
    await chatController.blockUser({
      action: "UNBLOCK",
      userId: selectedChatItem?.otherUserId as number,
    });

    dispatch(setBlockedUsers([]));

    navigation.goBack();
  };

  return (
    <>
      <HStack
        h={60}
        px={16}
        left={0}
        right={0}
        bottom={0}
        borderTopWidth={1}
        alignItems="center"
        position="absolute"
        bg={newDesignColors.white}
        justifyContent="space-between"
        borderColor={newDesignColors.borderColor}
      >
        {blockedUsers?.includes(selectedChatItem?.conversationId as string) ? (
          <HStack alignItems="center" justifyContent="space-between">
            <Text variant="mediumText12Primary">
              {t("YOU_BLOCKED_THIS_CONNECTION")}
            </Text>
            <Pressable onPress={onPressUnBlock}>
              <Text variant="semiBoldText13Primary">{t("TAP_TO_UNBLOCK")}</Text>
            </Pressable>
          </HStack>
        ) : messageActions === "delete" ? (
          <Pressable onPress={toggleActionSheet}>
            <Image
              w={24}
              h={24}
              alt=""
              source={require("../../../../../../assets/icons/deleteOutline.png")}
            />
          </Pressable>
        ) : (
          <Pressable onPress={onPressForward}>
            <Image
              w={24}
              h={24}
              alt=""
              source={require("../../../../../../assets/icons/share.png")}
            />
          </Pressable>
        )}

        {!blockedUsers?.includes(
          selectedChatItem?.conversationId as string
        ) && (
          <Text variant="mediumText12Black">{`${selectedMsgsForDeletion?.length} selected`}</Text>
        )}
      </HStack>

      <ActionSheetComponent
        ref={actionSheetRef}
        actionSheetItems={actionSheetItems}
      />
    </>
  );
};
