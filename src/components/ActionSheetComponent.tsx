import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  ActionsheetItem,
  Image,
  ScrollView,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import React, { forwardRef, useImperativeHandle } from "react";
import { Platform } from "react-native";
import { TextVariants } from "../../config/variants";
import { newDesignColors } from "../styles/colors";
import { VoidFunction } from "./ModalWithRadioButton";

interface ActionSheetItemsProps {
  title: string;
  action: VoidFunction;
  imageSource?: any;
  subTitle?: string;
}

export interface ActionSheetComponentRefProps {
  open: () => void;
  close: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
  // setActionItems?: (data: ActionSheetItemsProps[]) => void;
}

interface ActionSheetComponentProps {
  onClose?: VoidFunction;
  handleClose?: VoidFunction;
  actionSheetItems?: ActionSheetItemsProps[];
  title?: string;
  titleVariant?: TextVariants;
}

export const ActionSheetComponent = forwardRef(
  (
    {
      actionSheetItems,
      title,
      onClose,
      handleClose,
      titleVariant = "semiBoldText12Black",
    }: ActionSheetComponentProps,
    ref
  ) => {
    const [isOpen, setIsOpen] = React.useState(false);

    useImperativeHandle(
      ref,
      () => ({
        open: () => setIsOpen(true),
        close: () => setIsOpen(false),
      }),
      []
    );

    return (
      <Actionsheet
        isOpen={isOpen}
        onClose={() => {
          onClose?.();
          handleClose?.();
          setIsOpen(false);
        }}
        zIndex={999}
      >
        <ActionsheetBackdrop />
        <ActionsheetContent
          zIndex={999}
          h={Platform.OS !== "web" ? "$72" : "$96"}
        >
          <ActionsheetDragIndicatorWrapper>
            <ActionsheetDragIndicator />
          </ActionsheetDragIndicatorWrapper>

          {title && (
            <Text alignSelf="flex-start" my={5} variant={titleVariant}>
              {title}
            </Text>
          )}

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={{ flex: 1, width: "100%" }}
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            {actionSheetItems?.map((item, index) => (
              <ActionsheetItem
                py={13}
                px={0}
                key={index}
                mt={index === 0 ? 17 : 0}
                borderBottomColor={newDesignColors.borderColor}
                borderBottomWidth={
                  index === actionSheetItems?.length - 1 ? 0 : 1
                }
                onPress={() => {
                  setIsOpen(false);
                  handleClose?.();
                  setTimeout(() => {
                    try {
                      item?.action();
                    } catch (err) {
                      console.log(err);
                    }
                  }, 100);
                }}
              >
                {item?.imageSource && (
                  <View mr={15}>
                    <Image
                      source={item?.imageSource}
                      height={15}
                      width={20}
                      alt=""
                      objectFit="contain"
                    />
                  </View>
                )}
                <VStack gap={6}>
                  <Text variant="mediumTextDotColor">{item?.title}</Text>
                  {item?.subTitle && (
                    <Text variant="regularText12DotColor">
                      {item?.subTitle}
                    </Text>
                  )}
                </VStack>
              </ActionsheetItem>
            ))}
          </ScrollView>
        </ActionsheetContent>
      </Actionsheet>
    );
  }
);
