import { HStack, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { useSelector } from "react-redux";
import { AvatarWithIndicator } from "../../../components/Chat/AvatarWithIndicator";
import { AppStackParamList } from "../../../routes/AppStack";
import { getSelectedChatItem } from "../../../store/selector";
import { newDesignColors } from "../../../styles/colors";
import { iconMap } from "./GroupInformationScreen.helpers";

interface ActionButtonProps {
  icon: any;
  label: string;
  onPress?: () => void;
}

const ActionButton = ({ icon, label, onPress }: ActionButtonProps) => (
  <Pressable
    py={12}
    gap={8}
    flex={1}
    alignItems="center"
    borderWidth={1}
    borderRadius={8}
    borderColor={newDesignColors.borderColor}
    onPress={onPress}
  >
    <Image w={24} h={24} alt="" source={icon} />
    <Text>{label}</Text>
  </Pressable>
);

export const GroupInfo: React.FC<{
  displayName: string | undefined;
  displayImage: any;
  defaultImage: any;
  chatMemberCount: number;
}> = ({ displayName, displayImage, defaultImage, chatMemberCount }) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const selectedChatItem = useSelector(getSelectedChatItem);

  return (
    <VStack
      p={15}
      borderWidth={1}
      borderRadius={10}
      alignItems="center"
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
    >
      {displayName && (
        <AvatarWithIndicator
          isSelected={false}
          showStatus={false}
          imagePath={displayImage}
          defaultImage={defaultImage}
          imageStyle={{ width: 82, height: 82, borderRadius: 41 }}
        />
      )}

      <Text mt={12} variant="semiBoldText15Black">
        {displayName}
      </Text>

      {selectedChatItem?.groupName && (
        <HStack mt={4} gap={6} alignItems="center">
          <Text variant="regularText11DotColor">{t("GROUP")}</Text>
          <VStack w={3} h={3} rounded="$full" bg={newDesignColors.dotColor} />
          <Text variant="regularText11DotColor">
            {`${chatMemberCount} ${t("MEMBERS")}`}
          </Text>
        </HStack>
      )}

      {selectedChatItem?.groupName && (
        <HStack mt={12} gap={8} alignItems="center">
          <ActionButton
            icon={iconMap.addUser}
            label={t("ADD_MEMBERS")}
            onPress={() => {
              navigation.navigate("AddGroupMembersScreen", {
                type: "AddMember",
              });
            }}
          />
          <ActionButton
            icon={iconMap.groupFilled}
            label={t("VIEW_MEMBERS")}
            onPress={() => {
              navigation.navigate("ViewMembersScreen");
            }}
          />
        </HStack>
      )}
    </VStack>
  );
};
