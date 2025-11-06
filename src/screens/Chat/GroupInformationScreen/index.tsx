import { ScrollView } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { getConnectionsListThunk } from "../../../api/thunks/userProfileThunk";
import LoaderComponent from "../../../components/LoaderComponent";
import ModalComponent from "../../../components/ModalComponent";
import { Radio } from "../../../components/Radio";
import { ChatController } from "../../../controllers/ChatController";
import { getChatMembers, getSelectedChatItem } from "../../../store/selector";
import { setShowMuteNotificationsModal } from "../../../store/slices/chatSlice";
import { dispatch, ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { muteNotificationsData } from "../ChatScreen/ChatScreen.helpers";
import { GroupActionsComponent } from "./GroupActionsComponent";
import { GroupInfo } from "./GroupInfo";
import { iconMap } from "./GroupInformationScreen.helpers";

export const GroupInformationScreen: React.FC = () => {
  const chatController = new ChatController();

  const chatMembers = useSelector(getChatMembers);
  const selectedChatItem = useSelector(getSelectedChatItem);
  const showMuteNotificationModal = useSelector(
    (state: ReducerState) => state.chat.showMuteNotificationsModal
  );

  const [muteTime, setMuteTime] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { displayName, displayImage, defaultImage, chatMemberCount } =
    useMemo(() => {
      const isGroup = !!selectedChatItem?.groupName;
      return {
        displayName:
          selectedChatItem?.groupName || selectedChatItem?.otherUserName,
        displayImage: isGroup
          ? selectedChatItem?.groupImage
          : selectedChatItem?.otherUserImagePath,
        defaultImage: isGroup ? iconMap.defaultGroup : iconMap.defaultUser,
        chatMemberCount: chatMembers
          ? Object.keys(chatMembers)
              ?.map((key) => parseInt(key))
              ?.filter(
                (item) => !selectedChatItem?.chatDeletedMembers?.includes(item)
              )?.length
          : 0,
      };
    }, [selectedChatItem, chatMembers]);

  const getData = async () => {
    setIsLoading(true);

    await dispatch(getConnectionsListThunk({}));

    setIsLoading(false);
  };

  useEffect(() => {
    getData();
  }, []);

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <ScrollView
      px={13}
      pt={10}
      contentContainerStyle={{ gap: 15 }}
      keyboardShouldPersistTaps="handled"
      bg={newDesignColors.backgroundColor}
    >
      <GroupInfo
        displayName={displayName}
        displayImage={displayImage}
        defaultImage={defaultImage}
        chatMemberCount={chatMemberCount}
      />

      {/* <GroupDescription /> */}

      {/* <MediaLinksDocs /> */}

      <GroupActionsComponent setIsLoading={setIsLoading} />

      {showMuteNotificationModal && (
        <ModalComponent
          showModal={showMuteNotificationModal}
          headerTitle={t("MUTE_NOTIFICATIONS_CONFIRMATION")}
          onClickCancel={() => {
            dispatch(setShowMuteNotificationsModal(false));
          }}
          onClickOk={async () => {
            setIsLoading(true);

            dispatch(setShowMuteNotificationsModal(false));
            await chatController.muteUnMuteConversation({ muteTime: muteTime });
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
    </ScrollView>
  );
};
