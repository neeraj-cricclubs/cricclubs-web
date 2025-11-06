import {
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";
import { ChatController } from "../../../controllers/ChatController";
import { AppStackParamList } from "../../../routes/AppStack";
import { checkifBaseURLIsAlreadyInString } from "../../../screens/Chat/ChatScreen/ChatScreen.helpers";
import {
  getConversationList,
  getSelectedConversations,
  shouldShowDeleteOption,
} from "../../../store/selector";
import {
  setSelectedConversation,
  setSelectedMsgsForDeletion,
  setShowBlockUserModal,
  setShowDeleteModal,
  setShowDeleteOption,
  setShowMoreOptionsModal,
  setShowMuteNotificationsModal,
} from "../../../store/slices/chatSlice";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { RESOURCE_URL } from "../../../utils/constants";

interface ChatHeaderProps {}

export const ChatHeader = ({}: ChatHeaderProps) => {
  const chatController = new ChatController();

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const conversationList = useSelector(getConversationList);
  const selectedConversations = useSelector(getSelectedConversations);

  const { top: statusBarHeight } = useSafeAreaInsets();

  return (
    <VStack bg={newDesignColors.primaryColor}>
      <View
        position="relative"
        h={statusBarHeight + 50}
        alignItems="center"
        justifyContent="center"
      >
        <Pressable
          left={13}
          bottom={13}
          zIndex={9999}
          position="absolute"
          onPress={() => navigation.goBack()}
        >
          <Image
            w={24}
            h={24}
            alt=""
            source={require("../../../../assets/icons/backIcon.png")}
          />
        </Pressable>

        <Text
          variant="headerText"
          position={Platform.OS === "android" ? "absolute" : undefined}
          left={71}
          bottom={Platform.OS === "android" ? 14 : 0}
        >
          {selectedConversations?.length}
        </Text>

        <HStack gap={20} right={13} bottom={14} position="absolute">
          <Pressable
            onPress={async () => {
              if (selectedConversations?.length === 1) {
                dispatch(setShowBlockUserModal(true));
              }
            }}
          >
            <Image
              w={20}
              h={20}
              alt=""
              tintColor={newDesignColors.white}
              source={require("../../../../assets/icons/blockGrey.png")}
            />
          </Pressable>

          <Pressable
            onPress={async () => {
              if (selectedConversations?.length === 1) {
                if (
                  conversationList?.find(
                    (item) => item?.conversationId === selectedConversations[0]
                  )?.muteNotifications === 1
                ) {
                  await chatController.muteUnMuteConversation({
                    muteTime: 0,
                    unMute: 1,
                  });
                  dispatch(setSelectedConversation([]));
                  dispatch(setShowMuteNotificationsModal(false));
                } else {
                  dispatch(setShowMuteNotificationsModal(true));
                }
              }
            }}
          >
            <Image
              w={20}
              h={20}
              alt=""
              source={
                selectedConversations?.length === 1 &&
                conversationList?.find(
                  (item) => item?.conversationId === selectedConversations[0]
                )?.muteNotifications === 1
                  ? require("../../../../assets/icons/muteNotification.png")
                  : require("../../../../assets/icons/notification.png")
              }
            />
          </Pressable>

          <Pressable
            onPress={async () => {
              if (selectedConversations?.length === 1) {
                dispatch(setShowDeleteModal(true));
              }
            }}
          >
            <Image
              w={20}
              h={20}
              alt=""
              source={require("../../../../assets/icons/deleteWhite.png")}
            />
          </Pressable>
        </HStack>
      </View>
    </VStack>
  );
};

interface ChatConversationHeaderProps {
  isGroupName: boolean;
  imagePath?: string | null;
  conversationTitle: string;
  isCricClubsSupport: boolean;
}

export const ChatConversationHeader = ({
  imagePath,
  isGroupName = false,
  isCricClubsSupport = false,
  conversationTitle,
}: ChatConversationHeaderProps) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const { t } = useTranslation();

  const { top: statusBarHeight } = useSafeAreaInsets();

  const showDeleteOption = useSelector(shouldShowDeleteOption);

  const defaultImage = isCricClubsSupport
    ? require("../../../../assets/icons/logo-CC.png")
    : isGroupName
    ? require("../../../../assets/default/group.png")
    : require("../../../../assets/default/user-cc.png");

  const imageSource =
    imagePath && imagePath !== null
      ? { uri: checkifBaseURLIsAlreadyInString(RESOURCE_URL, imagePath) }
      : defaultImage;

  return (
    <VStack bg={newDesignColors.primaryColor}>
      <View
        position="relative"
        h={statusBarHeight + 50}
        alignItems="center"
        justifyContent="center"
      >
        <Pressable
          left={13}
          bottom={13}
          zIndex={9999}
          position="absolute"
          onPress={() => navigation.goBack()}
        >
          <Image
            w={24}
            h={24}
            alt=""
            source={require("../../../../assets/icons/backIcon.png")}
          />
        </Pressable>

        <Pressable
          left={47}
          bottom={10}
          position={"absolute"}
          onPress={() => navigation.navigate("GroupInformationScreen")}
        >
          <HStack gap={9} alignItems="center">
            <Image
              w={31}
              h={31}
              alt=""
              borderRadius={16}
              source={imageSource}
            />
            <Text variant="headerText">{conversationTitle}</Text>
          </HStack>
        </Pressable>

        <HStack gap={20} right={13} bottom={14} position="absolute">
          <Pressable
            onPress={async () => {
              if (showDeleteOption) {
                dispatch(setShowDeleteOption(false));
                dispatch(setSelectedMsgsForDeletion([]));
              } else {
                dispatch(setShowMoreOptionsModal(true));
              }
            }}
          >
            {showDeleteOption ? (
              <Text p={5} variant="mediumText12White">
                {t("CANCEL")}
              </Text>
            ) : (
              <Image
                w={20}
                h={20}
                alt=""
                source={require("../../../../assets/icons/moreWhite.png")}
              />
            )}
          </Pressable>
        </HStack>
      </View>
    </VStack>
  );
};
