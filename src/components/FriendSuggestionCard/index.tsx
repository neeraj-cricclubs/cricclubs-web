import { Pressable, Text, useToast, VStack } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React from "react";
import { newDesignColors } from "../../styles/colors";
import { userProfileNavigationHandler } from "../../utils/common";
import { Avatar } from "../Avatar";
import CustomButton from "../CustomButton";
import { HtmlEntitiesText } from "../HtmlEntitiesText";

interface FriendSuggestionCardProps {
  userId: number;
  lastName: string;
  firstName: string;
  profilePicPath: string;
  followersCount: string;
  onPressFollow: (userId: number) => void;
}

export const FriendSuggestionCard = ({
  userId,
  lastName,
  firstName,
  onPressFollow,
  profilePicPath,
  followersCount,
}: FriendSuggestionCardProps) => {
  const navigation = useNavigation();
  const toast = useToast();
  return (
    <Pressable
      p={12}
      mx={5}
      w={122}
      alignItems="center"
      borderWidth={1}
      borderRadius={10}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
      onPress={async () => {
        await userProfileNavigationHandler({
          id: String(userId),
          navigation,
          toast,
        });

        // setBgLoading(true);

        // setBgLoading(false);
      }}
    >
      {/* <Image
        w={40}
        h={40}
        alt=""
        borderRadius={1500}
        borderWidth={2}
        borderColor={newDesignColors.borderColor}
        source={{
          uri: getProfileImageUrl(profilePicPath ?? ""),
        }}
      /> */}
      <Avatar
        logoFilePath={profilePicPath}
        size={50}
        title={`${firstName}${lastName}`}
        fontSize={13}
      />
      <VStack mt={10} mb={12}>
        <HtmlEntitiesText
          text={`${firstName} ${lastName}`}
          variant="semiBoldMediumText10Black"
          style={{ flexWrap: "wrap", textAlign: "center" }}
        />

        <Text
          textAlign="center"
          variant="regularText10Grey1"
        >{`${followersCount} ${t("FOLLOWERS")}`}</Text>
      </VStack>

      <CustomButton
        title={t("FOLLOW")}
        onPress={() => onPressFollow(userId)}
        pressableStyle={{
          borderRadius: 10,
          paddingVertical: 6,
          backgroundColor: newDesignColors.white,
        }}
        textVariant="semiBoldText9Primary"
      />
    </Pressable>
  );
};
