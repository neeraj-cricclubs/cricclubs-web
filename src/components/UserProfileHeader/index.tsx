import { HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  connectDisConnectUserThunk,
  followUnFollowThunk,
  getConnectionsListThunk,
  getUserDetailsThunk,
  getUserSocialDataThunk,
} from "../../api/thunks/userProfileThunk";
import { connectionStatus } from "../../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/UserProfileTabs/UserProfileTabs.helpers";
import {
  getSelectedPlayerId,
  getUserDetails,
  getUserSocialDetails,
} from "../../store/selector";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { getStoredValueForKey } from "../../utils/LocalStorage";
import { FOLLOW, LOGIN_DETAILS, PENDING } from "../../utils/strings";
import { ConditionalRender } from "../ConditionalRender";
import CustomButton from "../CustomButton";
import { DetailsHeader } from "../DetailsHeader";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import LoaderComponent from "../LoaderComponent";
import ModalComponent from "../ModalComponent";

export const UserProfileHeader = () => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const userDetails = useSelector(getUserDetails);
  const userSocialDetails = useSelector(getUserSocialDetails);
  const userId = useRef();

  const isFocused = useIsFocused();
  const navigation = useNavigation();

  const [isLoading, setIsLoading] = useState(true);
  const [connectionRequestModal, setConnectionRequestModal] = useState(false);

  const getData = async () => {
    setIsLoading(true);

    const [response, _] = await Promise.all([
      await unwrapResult(
        await dispatch(
          getUserDetailsThunk({ playerId: Number(selectedPlayerId) })
        )
      ),

      await dispatch(
        getConnectionsListThunk({ playerId: Number(selectedPlayerId) })
      ),
    ]);

    if (response?.responseState) {
      await dispatch(
        getUserSocialDataThunk({
          playerId: Number(userDetails?.userId),
        })
      );
    }

    setIsLoading(false);
  };

  const getUserIdHandler = async () => {
    const res = await getStoredValueForKey(LOGIN_DETAILS);
    userId.current = res?.userId;
  };

  useEffect(() => {
    if (isFocused) {
      getData();
      getUserIdHandler();
    }
  }, [isFocused]);

  const onPressFollowUnFollow = useCallback(async () => {
    setIsLoading(true);

    if (userSocialDetails?.isFollowing === "1") {
      await dispatch(
        followUnFollowThunk({
          userId: Number(userDetails?.userId),
          follow: "UNFOLLOW",
        })
      );
    } else if (userSocialDetails?.isFollowing === "0") {
      await dispatch(
        followUnFollowThunk({
          userId: Number(userDetails?.userId),
          follow: FOLLOW,
        })
      );
    }

    await Promise.all([
      await dispatch(
        getUserDetailsThunk({ playerId: Number(selectedPlayerId) })
      ),
      await dispatch(
        getConnectionsListThunk({ playerId: Number(selectedPlayerId) })
      ),
      await dispatch(
        getUserSocialDataThunk({
          playerId: Number(userDetails?.userId),
        })
      ),
    ]);

    setIsLoading(false);
  }, [userDetails, selectedPlayerId, userSocialDetails]);

  const onPressConnection = useCallback(async () => {
    if (userSocialDetails?.isConnectRequested === "1") {
      setConnectionRequestModal(true);
    } else {
      setIsLoading(true);

      await dispatch(
        connectDisConnectUserThunk({
          userId: Number(userDetails?.userId),
          status: "Connect",
        })
      );
    }

    await Promise.all([
      await dispatch(
        getUserDetailsThunk({ playerId: Number(selectedPlayerId) })
      ),
      await dispatch(
        getConnectionsListThunk({ playerId: Number(selectedPlayerId) })
      ),
      await dispatch(
        getUserSocialDataThunk({
          playerId: Number(userDetails?.userId),
        })
      ),
    ]);

    setIsLoading(false);
  }, [userDetails, userSocialDetails]);

  return (
    <ConditionalRender
      condition={isLoading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <>
          <DetailsHeader
            type="player"
            renderEditFlag={
              userDetails?.userId === userId.current &&
              !userDetails?.playerProfileLocked
            }
            playerId={Number(selectedPlayerId)}
          />
          {userDetails && (
            <VStack mx={13}>
              <HtmlEntitiesText
                text={`${userDetails?.firstName ?? ""} ${
                  userDetails?.lastName ?? ""
                }`}
                variant="textLargeSemiBold"
                style={{ textAlign: "center" }}
              />

              <HStack
                mt={10}
                gap={25}
                alignItems="center"
                justifyContent="center"
              >
                <Pressable
                  onPress={() => {
                    navigation.navigate("ConnectionsScreen");
                  }}
                >
                  <HStack gap={4} alignItems="center">
                    <Text variant="semiBoldText12Primary">
                      {userSocialDetails?.connectedCount}
                    </Text>
                    <Text variant="semiBoldText10DotColor">
                      {t("CONNECTIONS")}
                    </Text>
                  </HStack>
                </Pressable>
                <VStack
                  h={15}
                  borderLeftWidth={1}
                  borderColor={newDesignColors.borderColor}
                />
                <Pressable
                  onPress={() => navigation.navigate("FollowersScreen")}
                >
                  <HStack gap={4} alignItems="center">
                    <Text variant="semiBoldText12Primary">
                      {userSocialDetails?.followedByCount}
                    </Text>
                    <Text variant="semiBoldText10DotColor">
                      {t("FOLLOWERS")}
                    </Text>
                  </HStack>
                </Pressable>
              </HStack>

              <HStack mt={15} mb={20} gap={10} alignItems="center">
                <CustomButton
                  title={
                    Number(userSocialDetails?.isFollowing) === 1
                      ? t("FOLLOWING")
                      : t("FOLLOW")
                  }
                  onPress={onPressFollowUnFollow}
                  textVariant={
                    Number(userSocialDetails?.isFollowing) === 1
                      ? "semiBoldText11Primary"
                      : "semiBoldText11White"
                  }
                  pressableStyle={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor:
                      Number(userSocialDetails?.isFollowing) === 1
                        ? newDesignColors.primaryColor
                        : newDesignColors.borderColor,
                    backgroundColor:
                      Number(userSocialDetails?.isFollowing) === 1
                        ? newDesignColors.white
                        : newDesignColors.primaryColor,
                  }}
                />

                <CustomButton
                  title={connectionStatus(userSocialDetails)}
                  onPress={onPressConnection}
                  textVariant={
                    Number(userSocialDetails?.isConnected) === 1
                      ? "semiBoldText11Primary"
                      : "semiBoldText11White"
                  }
                  pressableStyle={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor: newDesignColors.borderColor,
                    backgroundColor:
                      Number(userSocialDetails?.isConnected) === 1
                        ? newDesignColors.white
                        : newDesignColors.primaryColor,
                  }}
                />
              </HStack>

              {connectionRequestModal && (
                <ModalComponent
                  headerTitle={t("CONNECTION_REQUEST")}
                  showModal={connectionRequestModal}
                  onClose={() => {
                    setConnectionRequestModal(false);
                  }}
                  onClickCancel={() => {
                    setConnectionRequestModal(false);
                  }}
                  onClickOk={async () => {
                    setIsLoading(true);

                    await Promise.all([
                      await dispatch(
                        connectDisConnectUserThunk({
                          userId: Number(userDetails?.userId),
                          status: PENDING,
                        })
                      ),

                      await dispatch(
                        getUserDetailsThunk({
                          playerId: Number(selectedPlayerId),
                        })
                      ),
                      await dispatch(
                        getConnectionsListThunk({
                          playerId: Number(selectedPlayerId),
                        })
                      ),
                      await dispatch(
                        getUserSocialDataThunk({
                          playerId: Number(userDetails?.userId),
                        })
                      ),
                    ]);

                    setConnectionRequestModal(false);
                    setIsLoading(false);
                  }}
                  contentStyle={{ width: "76%" }}
                >
                  <Text variant="mediumText14DotColor">
                    {t("WITHDRAW_PENDING_CONNECTION_REQUEST")}
                  </Text>
                </ModalComponent>
              )}
            </VStack>
          )}
        </>
      }
    />
  );
};
