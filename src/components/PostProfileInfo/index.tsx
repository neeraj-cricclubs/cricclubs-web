import { HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import React, { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Animated, Dimensions, Platform } from "react-native";
import { useSelector } from "react-redux";
import ArrowDropDownFilled from "../../../assets/svgs/arrowDropDownFilled.svg";
import { getUserLoginDetails } from "../../store/selector";
import { newDesignColors } from "../../styles/colors";
import { Avatar } from "../Avatar";
import { CheckBox } from "../CheckBox";
import ModalComponent from "../ModalComponent";
import { options } from "./PostProfileInfo.helpers";
import {
  ButtonProps,
  Option,
  PostProfileInfoProps,
} from "./PostProfileInfo.interface";

const windowWidth = Dimensions.get("window").width;

const Button = ({ isSelected, value, title, onPress, id }: ButtonProps) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        px={13}
        py={10}
        borderWidth={1}
        borderRadius={10}
        borderColor={newDesignColors.borderColor}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress(id)}
      >
        <HStack alignItems="center" justifyContent="space-between">
          <VStack gap={7}>
            <Text variant="mediumText9Grey1">{title}</Text>
            <Text variant="semiBoldText12Black">{value}</Text>
          </VStack>
          <VStack
            w={12}
            h={12}
            borderWidth={1}
            borderRadius={6}
            alignItems="center"
            justifyContent="center"
            borderColor={
              isSelected
                ? newDesignColors.primaryColor
                : newDesignColors?.borderColor
            }
          >
            <VStack
              w={8}
              h={8}
              borderRadius={4}
              bg={
                isSelected
                  ? newDesignColors.primaryColor
                  : newDesignColors.white
              }
            ></VStack>
          </VStack>
        </HStack>
      </Pressable>
    </Animated.View>
  );
};

export const PostProfileInfo = ({
  getData,
  hidePoll,
  initialValue = "public",
}: PostProfileInfoProps) => {
  const { t } = useTranslation();

  const loggedInUserDetails = useSelector(getUserLoginDetails);
  const [selectedAudience, setSelectedAudience] = useState(initialValue);
  const [openModal, setOpenModal] = useState(false);
  const [audienceRef, setAudienceRef] = useState(selectedAudience);
  const [isChecked, setIsChecked] = useState(false);

  const onClickContinue = useCallback(() => {
    getData?.({ selectedAudience: audienceRef });
    setOpenModal(false);
    setSelectedAudience(audienceRef);
  }, [audienceRef]);

  const onClickClose = useCallback(() => {
    setOpenModal(false);
    setAudienceRef(selectedAudience);
  }, [selectedAudience]);

  return (
    <>
      <HStack ml={11} gap={10} alignItems="center">
        <Avatar
          logoFilePath={loggedInUserDetails?.profileImage ?? ""}
          size={40}
          title={`${loggedInUserDetails?.fName ?? ""} ${
            loggedInUserDetails?.lName ?? ""
          }`}
          fontSize={13}
        />
        <VStack gap={10}>
          <Text
            maxWidth={windowWidth - 100}
            variant="textSmallSemiBold"
          >{`${loggedInUserDetails?.fName} ${loggedInUserDetails?.lName}`}</Text>
          {!hidePoll && (
            <Pressable
              onPress={() => {
                setOpenModal(true);
              }}
            >
              <HStack
                borderWidth={1}
                alignItems="center"
                borderColor={newDesignColors.borderColor}
                w={"auto"}
                p={5}
                borderRadius={50}
                alignSelf="flex-start"
              >
                <Text variant="semiBoldText10DotColor">
                  {
                    options?.find((item) => item?.id === selectedAudience)
                      ?.value
                  }
                </Text>
                <ArrowDropDownFilled />
              </HStack>
            </Pressable>
          )}
        </VStack>
      </HStack>
      {openModal && (
        <ModalComponent
          disableCancelButton
          showModal={openModal}
          onClose={onClickClose}
          headerTitle={t("POST_AUDIENCE")}
          rightButtonTitle={t("CONTINUE")}
          onClickOk={onClickContinue}
        >
          <Text variant="mediumText14Grey1" lineHeight={27}>
            Who can see this post?
          </Text>
          <Text variant="mediumText14Grey1" lineHeight={27}>
            Your post may appear in Feed, on your profile in search results.
          </Text>
          <Text variant="mediumText14Grey1" lineHeight={27}>
            Your default audience is set to Public. You can change the audience
            of this specific post.
          </Text>

          <VStack
            mt={13}
            px={10}
            py={15}
            gap={10}
            borderWidth={1}
            borderRadius={10}
            borderColor={newDesignColors.borderColor}
          >
            <Text variant="semiBoldText13Black">{t("CHOOSE_AUDIENCE")}</Text>
            {options.map((item: Option) => (
              <Button
                title={item?.title}
                value={item?.value}
                onPress={setAudienceRef}
                isSelected={audienceRef === item?.id}
                id={item?.id}
              />
            ))}
            <CheckBox
              label={t("SET_AS_DEFAULT_AUDIENCE")}
              checked={isChecked}
              onPress={setIsChecked}
              style={{
                flex: 1,
                paddingBottom: 0,
                justifyContent: "flex-start",
              }}
              labelStyle={{ marginLeft: 10 }}
              labelVariant="mediumText12Grey1"
              checkBoxStyle={{
                width: 22,
                height: 22,
                marginTop: 3,
                borderRadius: 7,
              }}
            />
          </VStack>
        </ModalComponent>
      )}
    </>
  );
};
