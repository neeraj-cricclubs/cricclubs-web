import { HStack, Pressable, Text, View } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import React, { ReactNode } from "react";
import { useSelector } from "react-redux";
import Close from "../../assets/svgs/close.svg";
import LeftIcon from "../../assets/svgs/leftIcon.svg";
import { getNetInfoSlice } from "../store/selector";
import { colors } from "../styles/colors";

interface HeaderComponentProps {
  title?: string;
  onClick?: () => void;
  showBackIcon?: boolean;
  showCloseIcon?: boolean;
  render?: ReactNode;
  showNetwork?: boolean;
  titleComponent?: ReactNode;
}

export const HeaderComponent = ({
  title,
  render,
  onClick,
  showNetwork = false,
  showBackIcon = false,
  showCloseIcon = true,
  titleComponent,
}: HeaderComponentProps) => {
  const navigation = useNavigation();
  const netInfo = useSelector(getNetInfoSlice);

  const handlePress = () => {
    if (onClick) {
      onClick();
    } else {
      navigation.goBack();
    }
  };

  return (
    <HStack
      px={20}
      py={16}
      bg={colors.primaryColor1}
      alignItems="center"
      w={"100%"}
      justifyContent="space-between"
    >
      <HStack alignItems="center" gap={14}>
        {showBackIcon && (
          <Pressable onPress={() => navigation.goBack()}>
            <LeftIcon />
          </Pressable>
        )}
        {titleComponent ? (
          titleComponent
        ) : (
          <Text variant="textMediumSemiBoldWhite">{title}</Text>
        )}
      </HStack>
      <HStack alignItems="center" gap={12}>
        {showNetwork && (
          <View
            w={10}
            h={10}
            borderRadius={5}
            bg={netInfo ? colors.networkConnected : colors.error}
          />
        )}
        {showCloseIcon && (
          <Pressable onPress={handlePress}>
            <Close />
          </Pressable>
        )}
      </HStack>
      {render}
    </HStack>
  );
};
