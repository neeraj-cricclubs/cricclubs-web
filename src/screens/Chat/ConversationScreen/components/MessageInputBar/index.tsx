import {
  HStack,
  Image,
  Input,
  InputField,
  Pressable,
  Spinner,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React from "react";
import { Platform, StyleSheet } from "react-native";
import { useSelector } from "react-redux";
import SendIcon from "../../../../../../assets/svgs/send";
import { ChatMessages } from "../../../../../interfaces/ChatInterface";
import {
  getChatMembers,
  getUserLoginDetails,
} from "../../../../../store/selector";
import { setMessageActions } from "../../../../../store/slices/chatSlice";
import { dispatch, ReducerState } from "../../../../../store/store";
import { newDesignColors } from "../../../../../styles/colors";
import { ActionSheetComponent, ActionSheetItem } from "../ActionSheetComponent";

type MessageInputBarProps = {
  message: string;
  showActionSheet: boolean;
  toggleActionSheet: () => void;
  actionSheetItems: ActionSheetItem[];
  selectedMessage: ChatMessages | null;
  onClickSendMessage: (message: string) => void;
  setMessage: React.Dispatch<React.SetStateAction<string>>;
  setIsOpenEmojiPicker: React.Dispatch<React.SetStateAction<boolean>>;
};

export const MessageInputBar = ({
  message,
  setMessage,
  showActionSheet,
  selectedMessage,
  actionSheetItems,
  toggleActionSheet,
  onClickSendMessage,
  setIsOpenEmojiPicker,
}: MessageInputBarProps) => {
  const sendMessageLoader = useSelector(
    (state: ReducerState) => state.chat.sendMessageLoader
  );
  const messageActions = useSelector(
    (state: ReducerState) => state.chat.messageActions
  );
  const loggedInUserDetails = useSelector(getUserLoginDetails);
  const chatMembersList = useSelector(getChatMembers);

  return (
    <>
      {messageActions === "reply" && (
        <VStack
          p={4}
          mb={4}
          gap={4}
          borderLeftWidth={4}
          borderColor={newDesignColors.primaryColor}
          bg={newDesignColors.secondaryColor}
        >
          <HStack alignItems="center" justifyContent="space-between">
            <Text variant="semiBoldText12White">
              {loggedInUserDetails?.userId === selectedMessage?.sender
                ? `You`
                : chatMembersList?.[selectedMessage?.sender]}
            </Text>
            <Pressable
              onPress={() => {
                dispatch(setMessageActions(null));
              }}
            >
              <Image
                w={16}
                h={16}
                alt=""
                source={require("../../../../../../assets/icons/close.png")}
              />
            </Pressable>
          </HStack>
          {selectedMessage?.msgType === "TEXT" && (
            <Text variant="regularText12White">{selectedMessage?.text}</Text>
          )}
        </VStack>
      )}

      <VStack bg={newDesignColors.backgroundColor} w="100%" h={60} bottom={0}>
        <HStack
          h={60}
          py={13}
          px={16}
          gap={12}
          borderWidth={1}
          borderRadius={44}
          alignItems="center"
          bg={newDesignColors.white}
          borderColor={newDesignColors.borderColor}
        >
          <HStack alignItems="center">
            <Pressable p={8} onPress={toggleActionSheet}>
              <Image
                w={18}
                h={18}
                alt=""
                source={require("../../../../../../assets/icons/clip.png")}
              />
            </Pressable>
            <Pressable p={8} onPress={() => setIsOpenEmojiPicker(true)}>
              <Image
                w={18}
                h={18}
                alt=""
                resizeMode="contain"
                source={require("../../../../../../assets/icons/smiley.png")}
              />
            </Pressable>
          </HStack>

          <Input
            h={"100%"}
            alignItems="center"
            flex={1}
            borderWidth={0}
            pt={Platform.OS !== "web" ? 0 : 10}
          >
            <InputField
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={1}
              placeholder={t("MESSAGE")}
              style={[
                styles.inputField,
                Platform.OS === "web" ? styles.webInputField : {},
              ]}
            />
          </Input>

          {sendMessageLoader ? (
            <Spinner color={newDesignColors.primaryColor} />
          ) : (
            <Pressable
              disabled={message?.length === 0}
              onPress={() => onClickSendMessage(message)}
            >
              <SendIcon />
            </Pressable>
          )}

          <ActionSheetComponent
            handleClose={toggleActionSheet}
            showActionSheet={showActionSheet}
            actionSheetItems={actionSheetItems}
            title={t("SELECT_ATTACHMENT_SOURCE")}
          />
        </HStack>
      </VStack>
    </>
  );
};

const styles = StyleSheet.create({
  inputField: {
    flex: 1,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  webInputField: {
    resize: "none",
    minHeight: 30,
    maxHeight: 100,
    outlineStyle: "none",
    justifyContent: "center",
  },
});
