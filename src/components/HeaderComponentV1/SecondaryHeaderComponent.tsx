import { HStack, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { newDesignColors } from "../../styles/colors";

interface SecondaryHeaderComponentProps {
  title: string;
  onClick?: () => void;
  disabled?: boolean;
}

export const SecondaryHeaderComponent = ({
  title,
  onClick,
  disabled = false,
}: SecondaryHeaderComponentProps) => {
  const navigation = useNavigation();

  const { top: statusBarHeight } = useSafeAreaInsets();

  const handlePress = () => {
    if (onClick) {
      onClick();
    } else {
      navigation.goBack();
    }
  };

  return (
    <VStack bg={newDesignColors.primaryColor}>
      <HStack
        pl={13}
        alignItems="center"
        position="relative"
        h={statusBarHeight + 40}
        justifyContent="space-between"
      >
        <Text
          left={13}
          bottom={15}
          position="absolute"
          variant="textMediumSemiBoldWhite"
        >
          {title}
        </Text>
        <Pressable
          right={13}
          bottom={15}
          position="absolute"
          disabled={disabled}
          onPress={handlePress}
        >
          <Image
            style={{ width: 20, height: 20 }}
            source={require("../../../assets/icons/close.png")}
            alt=""
          />
        </Pressable>
      </HStack>
    </VStack>
  );
};
