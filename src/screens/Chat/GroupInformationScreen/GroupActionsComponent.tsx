import { HStack, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { TextVariants } from "../../../../config/variants";
import ModalComponent from "../../../components/ModalComponent";
import { ChatController } from "../../../controllers/ChatController";
import { AppStackParamList } from "../../../routes/AppStack";
import {
  getConversationList,
  getSelectedChatItem,
  getUserLoginDetails,
} from "../../../store/selector";
import { setShowMuteNotificationsModal } from "../../../store/slices/chatSlice";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { iconMap } from "./GroupInformationScreen.helpers";

type MenuItemProps = {
  icon: any;
  label: string;
  onPress?: () => void;
  labelVariant?: TextVariants;
};

const MenuItem = ({
  icon,
  label,
  onPress,
  labelVariant = "semiBoldText12Grey1",
}: MenuItemProps) => (
  <Pressable py={2.5} onPress={onPress}>
    <HStack gap={12} alignItems="center">
      <Image w={20} h={20} alt="" source={icon} />
      <Text variant={labelVariant}>{label}</Text>
    </HStack>
  </Pressable>
);

export const GroupActionsComponent = ({
  setIsLoading,
}: {
  setIsLoading: (value: boolean) => void;
}) => {
  const chatController = new ChatController();

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const loginDetails = useSelector(getUserLoginDetails);
  const conversationList = useSelector(getConversationList);
  const selectedChatItem = useSelector(getSelectedChatItem);

  const [showOffenseModal, setShowOffenseModal] = useState(false);

  const onPressNotification = async () => {
    if (
      conversationList?.find(
        (item) => item?.conversationId === selectedChatItem?.conversationId
      )?.muteNotifications === 1
    ) {
      setIsLoading(true);
      dispatch(setShowMuteNotificationsModal(false));
      await chatController.muteUnMuteConversation({
        muteTime: 0,
        unMute: 1,
      });
      setIsLoading(false);
    } else {
      dispatch(setShowMuteNotificationsModal(true));
    }
  };

  const onClickReportOffense = async () => {
    setIsLoading(true);

    await chatController.reportOffense({
      userId: selectedChatItem?.otherUserId as number,
    });
    setShowOffenseModal(false);

    setIsLoading(false);
  };

  const menuItems = [
    {
      icon:
        conversationList?.find(
          (item) => item?.conversationId === selectedChatItem?.conversationId
        )?.muteNotifications === 1
          ? iconMap.unMuteNotification
          : iconMap.notification,
      label: t("NOTIFICATION"),
      labelVariant: "semiBoldText12Grey1" as TextVariants,
      onPress: () => {
        onPressNotification();
      },
    },
    // {
    //   icon: iconMap.image,
    //   label: MEDIA_VISIBILITY,
    //   labelVariant: "semiBoldText12Grey1" as TextVariants,
    //   onPress: () => {
    //     navigation.navigate("MediaLinkDocsScreen");
    //   },
    // },
    ...(selectedChatItem?.groupAdmins?.indexOf(
      loginDetails?.userId as number
    ) == -1
      ? [
          {
            icon: iconMap.block,
            label: t("EXIT_GROUP"),
            labelVariant: "semiBoldText12Red" as TextVariants,
            onPress: () => {},
          },
        ]
      : []),
    ...(!selectedChatItem?.groupName
      ? [
          {
            icon: iconMap.delete,
            label: t("REPORT_GROUP"),
            labelVariant: "semiBoldText12Red" as TextVariants,
            onPress: () => {
              setShowOffenseModal(true);
            },
          },
        ]
      : []),
  ];

  return (
    <VStack
      mb={20}
      px={10}
      py={15}
      gap={18}
      borderWidth={1}
      borderRadius={10}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
    >
      {menuItems.map((item, index) => (
        <MenuItem
          key={index}
          icon={item.icon}
          label={item.label}
          labelVariant={item.labelVariant}
          onPress={item.onPress}
        />
      ))}

      {showOffenseModal && (
        <ModalComponent
          showModal={showOffenseModal}
          headerTitle={t("CONFIRM")}
          rightButtonTitle={t("YES")}
          leftButtonTitle={t("NO")}
          onClickCancel={() => {
            setShowOffenseModal(false);
          }}
          onClickOk={onClickReportOffense}
          onClose={() => {
            setShowOffenseModal(false);
          }}
        >
          <Text variant="mediumTextDotColor">
            {t("USER_MESSAGES_VERIFICATION")}
          </Text>
        </ModalComponent>
      )}
    </VStack>
  );
};
