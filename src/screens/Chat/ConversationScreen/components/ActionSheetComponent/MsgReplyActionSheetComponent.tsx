import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  ActionsheetItem,
  HStack,
  Image,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import React from "react";

export type ActionSheetItem = {
  title: string;
  action: () => void;
  imageSource: any;
  subTitle?: string;
};

type MsgReplyActionSheetComponentProps = {
  showActionSheet: boolean;
  handleClose: () => void;
  actionSheetItems: ActionSheetItem[];
  title?: string;
};

export const MsgReplyActionSheetComponent = ({
  showActionSheet,
  handleClose,
  actionSheetItems,
  title,
}: MsgReplyActionSheetComponentProps) => (
  <Actionsheet isOpen={showActionSheet} onClose={handleClose} zIndex={999}>
    <ActionsheetBackdrop />
    <ActionsheetContent h="$72" zIndex={999}>
      <ActionsheetDragIndicatorWrapper>
        <ActionsheetDragIndicator />
      </ActionsheetDragIndicatorWrapper>

      {actionSheetItems.map((item, index) => (
        <ActionsheetItem
          px={0}
          py={0}
          key={index}
          onPress={() => {
            handleClose();
            setTimeout(item.action, 300);
          }}
        >
          <HStack py={12} alignItems="center">
            <Image
              h={24}
              w={24}
              alt=""
              ml={20}
              mr={8}
              source={item.imageSource}
            />
            <VStack flex={1} justifyContent="center">
              <Text variant="regularText14Black" lineHeight={16}>
                {item.title}
              </Text>
            </VStack>
          </HStack>
        </ActionsheetItem>
      ))}
    </ActionsheetContent>
  </Actionsheet>
);
