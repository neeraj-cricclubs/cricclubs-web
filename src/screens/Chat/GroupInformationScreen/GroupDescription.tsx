import {
  HStack,
  Image,
  Pressable,
  Text,
  Textarea,
  TextareaInput,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import { default as React, useState } from "react";
import { newDesignColors } from "../../../styles/colors";
import { iconMap } from "./GroupInformationScreen.helpers";

export const GroupDescription = () => {
  const [edit, setEdit] = useState(false);
  const [description, setDescription] = useState(
    "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to"
  );

  const toggleEdit = () => setEdit((prev) => !prev);

  const renderEditButton = () => (
    <Pressable onPress={toggleEdit}>
      {edit ? (
        <VStack
          w={24}
          h={24}
          borderRadius={12}
          alignItems="center"
          justifyContent="center"
          bg={newDesignColors.primaryColor}
        >
          <Image
            w={10}
            h={10}
            alt="edit/save icon"
            source={iconMap.save}
            tintColor={newDesignColors.white}
          />
        </VStack>
      ) : (
        <Image w={24} h={24} alt="" source={iconMap.edit} />
      )}
    </Pressable>
  );

  return (
    <VStack
      px={10}
      py={15}
      gap={10}
      borderWidth={1}
      borderRadius={10}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
    >
      <HStack alignItems="center" justifyContent="space-between">
        <Text variant="semiBoldText12Black">{t("GROUP_DESCRIPTION")}</Text>
        {renderEditButton()}
      </HStack>

      {edit ? (
        <Textarea borderColor={newDesignColors.borderColor}>
          <TextareaInput
            p={6}
            fontSize={12}
            value={description}
            fontWeight={"$normal"}
            color={newDesignColors.grey1}
            onChangeText={setDescription}
            placeholder={t("ADD_GROUP_DESCRIPTION")}
          />
        </Textarea>
      ) : (
        <VStack gap={10}>
          <Text variant="regularText11DotColor">{description}</Text>
          <Text variant="semiBoldText9Grey1">{`${t("CREATED_BY")} `}</Text>
        </VStack>
      )}
    </VStack>
  );
};
