import { VStack } from "@gluestack-ui/themed";
import React, { useCallback } from "react";
import { useSelector } from "react-redux";
import { ChatController } from "../../../../controllers/ChatController";
import { ChatMessages } from "../../../../interfaces/ChatInterface";
import {
  getSelectedMsgsForDeletion,
  shouldShowDeleteOption,
} from "../../../../store/selector";
import { dispatch } from "../../../../store/store";
import { CheckBox } from "../../../CheckBox";

export const ChatMessageCheckBox = ({ message }: { message: ChatMessages }) => {
  const chatController = new ChatController();

  const showDeleteOption = useSelector(shouldShowDeleteOption);
  const selectedMsgsForDeletion = useSelector(getSelectedMsgsForDeletion);

  const handleCheckBoxPress = useCallback(
    (checked: boolean) => {
      chatController.updateSelectedMessages({
        isChecked: checked,
        messageId: message?.messageId,
        selectedMsgsForDeletion,
      });
    },
    [dispatch, selectedMsgsForDeletion]
  );

  return showDeleteOption ? (
    <CheckBox
      checked={selectedMsgsForDeletion?.includes(message?.messageId)}
      onPress={handleCheckBoxPress}
      style={{
        marginRight: 12,
        paddingBottom: 0,
        justifyContent: "flex-start",
      }}
      checkBoxStyle={{ width: 24, height: 24, borderRadius: 2 }}
    />
  ) : (
    <VStack />
  );
};
