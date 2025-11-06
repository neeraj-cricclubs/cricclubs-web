import { HStack, Pressable, Text, View } from "@gluestack-ui/themed";
import React from "react";

import { Platform } from "react-native";
import { Avatar } from "../../../../components/Avatar";
import { newDesignColors } from "../../../../styles/colors";
import { formColorHandler } from "./TeamForms.helpers";
import { TeamFormsProps } from "./TeamForms.interfaces";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const TeamForms = ({
  teamName,
  teamImage,
  forms,
  onPressTeam,
  showBottomBorder = false,
}: TeamFormsProps) => {
  return (
    <HStack
      alignItems="center"
      justifyContent="space-between"
      p={10}
      borderBottomWidth={showBottomBorder ? 1 : 0}
      borderColor={newDesignColors.borderColor}
      flex={1}
      gap={10}
    >
      <Pressable flex={1} onPress={onPressTeam}>
        <HStack alignItems="center" gap={7} flex={1}>
          {/* <FastImage
            source={{ uri: getProfileImageUrl(teamImage ?? "") }}
            style={{ height: 35, width: 35, borderRadius: 150 }}
          /> */}

          <Avatar
            logoFilePath={teamImage ?? ""}
            size={35}
            title={teamName}
            fontSize={13}
          />

          <Text
            variant="cardText1"
            flex={8}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {teamName}
          </Text>
        </HStack>
      </Pressable>
      <HStack gap={9} flex={1} justifyContent="flex-end">
        {forms.map((form, key) => (
          <View
            key={key}
            h={25}
            w={25}
            bg={formColorHandler(form)}
            justifyContent="center"
            alignItems="center"
            borderRadius={8}
          >
            <Text
              key={form}
              variant="cardText1"
              color={
                form === "L" ? newDesignColors.white : newDesignColors.black
              }
            >
              {form}
            </Text>
          </View>
        ))}
      </HStack>
    </HStack>
  );
};
