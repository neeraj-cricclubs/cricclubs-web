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
import { Platform } from "react-native";
import { newDesignColors } from "../../../../../styles/colors";

export type ActionSheetItem = {
  title: string;
  action: () => void;
  imageSource: any;
  subTitle?: string;
};

type ActionSheetComponentProps = {
  showActionSheet: boolean;
  handleClose: () => void;
  actionSheetItems: ActionSheetItem[];
  title?: string;
};

export const ActionSheetComponent: React.FC<ActionSheetComponentProps> = ({
  showActionSheet,
  handleClose,
  actionSheetItems,
  title,
}) => (
  <Actionsheet isOpen={showActionSheet} onClose={handleClose} zIndex={999}>
    <ActionsheetBackdrop />
    <ActionsheetContent h={Platform.OS !== "web" ? "$72" : 400} zIndex={999}>
      <ActionsheetDragIndicatorWrapper>
        <ActionsheetDragIndicator />
      </ActionsheetDragIndicatorWrapper>
      {title && (
        <Text my={20} variant="boldText14Black" lineHeight={17}>
          {title}
        </Text>
      )}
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
          <VStack flex={1}>
            <HStack py={20} alignItems="center">
              <Image
                h={44}
                w={44}
                alt=""
                ml={24}
                mr={15}
                source={item.imageSource}
              />
              <VStack gap={6} flex={1} justifyContent="center">
                <Text variant="textSmallSemiBold" lineHeight={14}>
                  {item.title}
                </Text>
                {item.subTitle && (
                  <Text variant="regularText12DotColor" lineHeight={12}>
                    {item.subTitle}
                  </Text>
                )}
              </VStack>
            </HStack>
            <VStack h={1} ml={85} bg={newDesignColors.grey4} />
          </VStack>
        </ActionsheetItem>
      ))}
    </ActionsheetContent>
  </Actionsheet>
);
