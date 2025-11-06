import { HStack, Image, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { createConverstionThunk } from "../../../api/thunks/chatThunk";
import { FloatingInput } from "../../../components/FloatingInput";
import LoaderComponent from "../../../components/LoaderComponent";
import { StackParamsList } from "../../../interfaces/NavigationInterface";
import { Connection } from "../../../interfaces/UserProfileInterface";
import {
  getPlayerConnections,
  getSelectedConnections,
} from "../../../store/selector";
import { setSelectedConnections } from "../../../store/slices/chatSlice";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { RESOURCE_URL } from "../../../utils/constants";
import { getStoredValueForKey } from "../../../utils/LocalStorage";
import { CHAT_SCREEN, LOGIN_DETAILS } from "../../../utils/strings";

export const NewGroupScreen = ({
  navigation,
}: StackParamsList<"NewGroupScreen">) => {
  const connectionsList = useSelector(getPlayerConnections);
  const selectedConnections = useSelector(getSelectedConnections);

  const [groupName, setGroupName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const userIdRef = useRef(null);

  const selectedItems = useMemo(
    () =>
      connectionsList?.filter((connection) =>
        selectedConnections.includes(connection.userId)
      ),
    [connectionsList, selectedConnections]
  );

  const handleSelectConnection = useCallback(
    (userId: number) => {
      if (selectedConnections?.includes(userId)) {
        const updatedConversations = selectedConnections.filter(
          (id) => id !== userId
        );
        dispatch(setSelectedConnections(updatedConversations));
      }
    },
    [selectedConnections]
  );

  const createNewGroup = async () => {
    setIsLoading(true);

    const res = unwrapResult(
      await dispatch(
        createConverstionThunk({
          data: {
            groupAdmins: [userIdRef.current],
            groupName: groupName,
            members: [...selectedConnections, userIdRef.current],
            groupImage: "",
          },
        })
      )
    );

    setIsLoading(false);

    navigation.navigate("HOME_TABS", { screen: CHAT_SCREEN });
  };

  const getUserIdHandler = async () => {
    setIsLoading(true);
    const res = await getStoredValueForKey(LOGIN_DETAILS);

    userIdRef.current = res?.userId;

    setIsLoading(false);
  };

  const renderItem = useCallback(
    ({ item }: { item: Connection }) => (
      <VStack position="relative">
        <VStack gap={5}>
          <Image
            w={42}
            h={42}
            alt=""
            borderRadius={21}
            source={
              item?.profileImagePath
                ? {
                    uri: `${RESOURCE_URL}${item?.profileImagePath}`,
                  }
                : require("../../../../assets/default/user-cc.png")
            }
          />
          <Text
            w={42}
            numberOfLines={1}
            textAlign="center"
            variant="mediumText9"
          >
            {item?.firstName} {item?.lastName}
          </Text>
        </VStack>

        <Pressable
          w={18}
          h={18}
          top={-5}
          right={-9}
          borderRadius={9}
          position="absolute"
          alignItems="center"
          justifyContent="center"
          bg={newDesignColors.backgroundColor}
          onPress={() => handleSelectConnection(item.userId)}
        >
          <Image
            w={12}
            h={12}
            alt=""
            source={require("../../../../assets/icons/closeIcon.png")}
          />
        </Pressable>
      </VStack>
    ),
    [handleSelectConnection]
  );

  useEffect(() => {
    getUserIdHandler();
  }, []);

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <VStack flex={1} bg={newDesignColors.backgroundColor}>
      <VStack
        mx={13}
        mt={15}
        mb={10}
        px={10}
        py={15}
        borderWidth={1}
        borderRadius={10}
        bg={newDesignColors.white}
        borderColor={newDesignColors.borderColor}
      >
        <VStack
          w={72}
          h={72}
          mb={10}
          borderRadius={36}
          alignSelf="center"
          alignItems="center"
          justifyContent="center"
          bg={newDesignColors.backgroundColor}
        >
          <Image
            w={34}
            h={34}
            alt=""
            tintColor={newDesignColors.black}
            source={require("../../../../assets/icons/camera.png")}
          />
        </VStack>

        <FloatingInput
          value={groupName}
          label={t("GROUP_NAME")}
          onChange={setGroupName}
        />

        <Text mt={15} mb={10} variant="mediumText12Black">
          {t("MEMBERS")}
        </Text>

        <HStack gap={15} flexWrap="wrap">
          {selectedItems?.map((item) => (
            <React.Fragment key={item.userId}>
              {renderItem({ item })}
            </React.Fragment>
          ))}
        </HStack>
      </VStack>

      <Pressable
        h={55}
        w={55}
        right={13}
        bottom={20}
        borderRadius={27}
        position="absolute"
        alignItems="center"
        alignSelf="flex-end"
        justifyContent="center"
        disabled={selectedConnections?.length === 0 || groupName?.length === 0}
        bg={newDesignColors.primaryColor}
        onPress={createNewGroup}
      >
        <Image
          w={24}
          h={24}
          alt=""
          source={require("../../../../assets/icons/rightArrow.png")}
        />
      </Pressable>
    </VStack>
  );
};
