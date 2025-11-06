import {
  HStack,
  Image,
  Pressable,
  Text,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import { useIsFocused, useNavigation } from "@react-navigation/native";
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
import { getleaguesDetailsThunk } from "../api/thunks/leaguesThunk";
import {
  deleteUserAccountThunk,
  updateUserStatusThunk,
} from "../api/thunks/loginThunk";
import {
  claimYourProfileThunk,
  connectDisConnectUserThunk,
  followUnFollowThunk,
  getMyClubsThunk,
  getStatsThunk,
  getUserDetailsThunk,
  getUserSocialDataThunk,
  sendConnectionRequestThunk,
} from "../api/thunks/userProfileThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../components/ActionSheetComponent";
import { BgLoader } from "../components/BgLoader";
import { ChangePasswordComponent } from "../components/ChangePasswordComponent";
import { ConditionalRender } from "../components/ConditionalRender";
import { ConfirmationModal } from "../components/ConfirmationModal";
import CustomButton from "../components/CustomButton";
import { DetailsHeader } from "../components/DetailsHeader";
import { HtmlEntitiesText } from "../components/HtmlEntitiesText";
import LoaderComponent from "../components/LoaderComponent";
import ModalComponent from "../components/ModalComponent";
import { ShowToast } from "../components/ShowToast";
import { SwiperTabs } from "../components/SwiperTabs";
import { NotificationController } from "../controllers/NotificationController";
import { AboutScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/UserProfileTabs/AboutScreen";
import { AnalyticsScreeen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/UserProfileTabs/AnalyticsScreeen";
import { GalleryScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/UserProfileTabs/GalleryScreen";
import { MatchesScreen } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/UserProfileTabs/MatchesScreen";
import { connectionStatus } from "../screens/MyGamesScreen/LeaguesScreen/Tabs/TeamsScreen/Tabs/PlayersScreen/UserProfileTabs/UserProfileTabs.helpers";
import {
  getSelectedLeague,
  getSelectedPlayerId,
  getShowShareActionSheetForUserProfile,
  getSkipLogin,
  getUserDetails,
  getUserLoginDetails,
  getUserSocialDetails,
} from "../store/selector";
import {
  setLoginDetails,
  setSkipLoginInStore,
  setUserInStore,
} from "../store/slices/LoginSlice";
import { setShowShareActionSheetForUserProfile } from "../store/slices/userProfileSlice";
import { dispatch, ReducerState } from "../store/store";
import { newDesignColors } from "../styles/colors";
import { getStoredValueForKey, storeValueForKey } from "../utils/LocalStorage";
import { getShareActionSheetItems } from "../utils/shareActionSheetItems";
import {
  AUTH,
  FOLLOW,
  LOGIN_DETAILS,
  PENDING,
  USER_PROFILE_ABOUT,
  USER_PROFILE_ANALYTICS,
  USER_PROFILE_GALLERY,
  USER_PROFILE_MATCHES,
  USER_PROFILE_STATISTICE,
} from "../utils/strings";
import { PlayerStatisticsTopTabs } from "./PlayerStatisticsTopTabs";

export type UserProfileTopTabsParamList = {
  [USER_PROFILE_ABOUT]: undefined;
  [USER_PROFILE_MATCHES]: undefined;
  [USER_PROFILE_STATISTICE]: undefined;
  [USER_PROFILE_ANALYTICS]: undefined;
  [USER_PROFILE_GALLERY]: undefined;
};

export const UserProfileTopTabs = ({
  makeUserDetailsApiCall = true,
  initialTab = 0,
  fromDeepLink = false,
}: {
  makeUserDetailsApiCall: boolean;
  initialTab?: number;
  fromDeepLink?: boolean;
}) => {
  const notificationController = new NotificationController();

  const toast = useToast();

  const skipLogin = useSelector(getSkipLogin);
  const userDetails = useSelector(getUserDetails);
  const selectedLeague = useSelector(getSelectedLeague);
  const loginDetails = useSelector(getUserLoginDetails);
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const userSocialDetails = useSelector(getUserSocialDetails);
  const selectedUserId = useSelector(
    (state: ReducerState) => state?.userProfile?.selectedUserId
  );
  const showShareActionSheetForUserProfile = useSelector(
    getShowShareActionSheetForUserProfile
  );

  const isFocused = useIsFocused();
  const navigation = useNavigation();

  const userId = useRef();
  const initialRender = useRef(false);
  const aboutScreenRef = useRef(null);
  const matchesScreenRef = useRef(null);
  const galleryScreenRef = useRef(null);
  const analyticsScreenRef = useRef(null);
  const playerStatsScreenRef = useRef(null);

  const [isLoading, setIsLoading] = useState(true);
  const [bgLoading, setBgLoading] = useState(false);
  const [connectionRequestModal, setConnectionRequestModal] = useState(false);
  const [showDisConnectModal, setShowDisConnectModal] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [activeTabIndex, setActiveTabIndex] = useState(
    fromDeepLink ? initialTab : 0
  );

  const actionSheetRef = useRef<ActionSheetComponentRefProps>(null);
  const ConnectionsActionSheetRef = useRef<ActionSheetComponentRefProps>(null);
  const shareActionSheetRef = useRef<ActionSheetComponentRefProps>(null);

  const getData = async () => {
    initialRender.current && setIsLoading(true);

    if (makeUserDetailsApiCall) {
      const response = await unwrapResult(
        await dispatch(
          getUserDetailsThunk({
            userId: Number(selectedUserId),
            playerId: selectedPlayerId,
          })
        )
      );

      if (response?.responseState) {
        await dispatch(
          getUserSocialDataThunk({
            playerId: response?.data?.userId,
          })
        );
      }
    } else {
      if (selectedUserId) {
        await dispatch(
          getUserSocialDataThunk({
            playerId: selectedUserId,
          })
        );
      }
    }

    // dispatch(
    //   getConnectionsListThunk({
    //     userId: Number(selectedUserId),
    //     playerId: selectedPlayerId,
    //   })
    // );

    setIsLoading(false);
    initialRender.current = false;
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

  useEffect(() => {
    if (showShareActionSheetForUserProfile) {
      shareActionSheetRef?.current?.open();
    } else {
      shareActionSheetRef?.current?.close();
    }
  }, [showShareActionSheetForUserProfile, activeTabIndex]);

  const onPressFollowUnFollow = async () => {
    setBgLoading(true);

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
      dispatch(
        getUserDetailsThunk({
          userId: Number(selectedUserId),
          playerId: selectedPlayerId,
        })
      ),
      // dispatch(
      //   getConnectionsListThunk({
      //     userId: Number(selectedUserId),
      //     playerId: selectedPlayerId,
      //   })
      // ),
      dispatch(
        getUserSocialDataThunk({
          playerId: Number(userDetails?.userId),
        })
      ),
    ]);

    setBgLoading(false);
  };

  const onConfirmToDisConnect = async () => {
    closeConfirmToDisConnectModal();
    setBgLoading(true);
    await dispatch(
      connectDisConnectUserThunk({
        userId: userDetails?.userId,
        status: "DISCONNECT",
      })
    );
    await Promise.all([
      dispatch(
        getUserDetailsThunk({
          userId: Number(selectedUserId),
          playerId: selectedPlayerId,
        })
      ),
      // dispatch(
      //   getConnectionsListThunk({
      //     userId: Number(selectedUserId),
      //     playerId: selectedPlayerId,
      //   })
      // ),
      dispatch(
        getUserSocialDataThunk({
          playerId: Number(userDetails?.userId),
        })
      ),
    ]);

    setBgLoading(false);
  };

  const closeConfirmToDisConnectModal = useCallback(
    () => setShowDisConnectModal(false),
    []
  );

  const onPressConnection = async () => {
    if (userSocialDetails?.isConnectRequestedBy === "1") {
      ConnectionsActionSheetRef.current?.open();
    } else if (userSocialDetails?.isConnectRequested === "1") {
      setConnectionRequestModal(true);
    } else if (userSocialDetails?.isConnected === "1") {
      setShowDisConnectModal(true);
    } else {
      setBgLoading(true);
      await dispatch(
        sendConnectionRequestThunk({
          userId: Number(userDetails?.userId),
          status: "Connect",
        })
      );
      await Promise.all([
        dispatch(
          getUserDetailsThunk({
            userId: Number(selectedUserId),
            playerId: selectedPlayerId,
          })
        ),
        // dispatch(
        //   getConnectionsListThunk({
        //     userId: Number(selectedUserId),
        //     playerId: selectedPlayerId,
        //   })
        // ),
        dispatch(
          getUserSocialDataThunk({
            playerId: Number(userDetails?.userId),
          })
        ),
      ]);
    }

    setBgLoading(false);
  };

  const onClickClaimProfile = async () => {
    // setBgLoading(true);

    const response = await unwrapResult(
      await dispatch(
        claimYourProfileThunk({
          playerId: Number(userDetails?.userId),
        })
      )
    );

    if (response?.responseState) {
      await Promise.all([
        dispatch(
          getleaguesDetailsThunk({ clubId: Number(selectedLeague?.clubId) })
        ),
        dispatch(
          getUserDetailsThunk({
            userId: Number(selectedUserId),
            playerId: selectedPlayerId,
          })
        ),
        dispatch(
          getStatsThunk({
            playerId: Number(selectedPlayerId),
          })
        ),
        dispatch(
          getMyClubsThunk({
            playerId: Number(selectedPlayerId),
          })
        ),
        dispatch(
          getUserSocialDataThunk({
            playerId: Number(userDetails?.userId),
          })
        ),
      ]);
    }
    setBgLoading(false);
  };

  const Header = () => {
    return (
      <>
        <DetailsHeader
          type="player"
          renderEditFlag={
            userDetails?.userId === userId.current &&
            !userDetails?.playerProfileLocked
          }
          playerId={selectedPlayerId}
          userId={Number(selectedUserId)}
          logoFilePath={userDetails?.profileImagePath}
          getLoading={setBgLoading}
          backGroundImagePath={userDetails?.backGroundImagePath}
          title={`${userDetails?.firstName ?? ""} ${
            userDetails?.lastName ?? ""
          }`}
        />
        <VStack px={13} bg={newDesignColors.backgroundColor}>
          {userDetails?.playerProfileLocked && (
            <HStack
              justifyContent="center"
              alignItems="center"
              flex={1}
              flexWrap="wrap"
              pb={10}
            >
              <Text variant="semiBoldText11Primary" textAlign="center">{`${t(
                "PROFILE_LOCKED1"
              )} `}</Text>
              <Text variant="semiBoldText11Red" textAlign="center">
                {userDetails?.seriesLocked}
              </Text>
              <Text variant="semiBoldText11Primary" textAlign="center">
                {t("PROFILE_LOCKED2")}
              </Text>
            </HStack>
          )}
          <HStack gap={8} alignItems="center" justifyContent="center">
            <HtmlEntitiesText
              text={`${userDetails?.firstName ?? ""} ${
                userDetails?.lastName ?? ""
              }`}
              variant="textLargeSemiBold"
              style={{ textAlign: "center" }}
            />

            {userDetails?.userId == loginDetails?.userId && (
              <Pressable onPress={() => actionSheetRef.current?.open()}>
                <Image
                  w={16}
                  h={16}
                  alt=""
                  source={require("../../assets/icons/profile_setting.png")}
                  tintColor={newDesignColors.primaryColor}
                />
              </Pressable>
            )}
          </HStack>

          {userDetails?.claimStatus === "Verified" && (
            <VStack>
              <HStack
                mt={10}
                gap={25}
                alignItems="center"
                justifyContent="center"
                paddingRight={12}
              >
                <Pressable
                  onPress={() => {
                    // !userDetails?.playerProfileLocked &&
                    navigation.navigate("ConnectionsScreen");
                  }}
                  disabled={!!skipLogin}
                >
                  <HStack gap={4} alignItems="center">
                    <Text
                      variant={
                        // userDetails?.playerProfileLocked
                        //   ? "semiBoldText12Grey1"
                        //   :
                        "semiBoldText12Primary"
                      }
                    >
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
                  onPress={() =>
                    // !userDetails?.playerProfileLocked &&
                    navigation.navigate("FollowersScreen")
                  }
                  disabled={!!skipLogin}
                >
                  <HStack gap={4} alignItems="center">
                    <Text
                      variant={
                        // userDetails?.playerProfileLocked
                        //   ? "semiBoldText12Grey1"
                        //   :
                        "semiBoldText12Primary"
                      }
                    >
                      {userSocialDetails?.followedByCount}
                    </Text>
                    <Text variant="semiBoldText10DotColor">
                      {t("FOLLOWERS")}
                    </Text>
                  </HStack>
                </Pressable>
              </HStack>

              {loginDetails?.userId !== userDetails?.userId && !skipLogin && (
                <HStack mt={15} mb={20} gap={10} alignItems="center">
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
                </HStack>
              )}
            </VStack>
          )}

          {userDetails?.claimStatus === "unClaimedProfile" && !skipLogin && (
            <HStack gap={4} alignItems="center" justifyContent="center">
              <Text variant="mediumText12Black">{`${t("IS_THIS_YOU")} ?`}</Text>
              <Pressable onPress={onClickClaimProfile}>
                <Text variant="mediumText12Primary">{t("CLAIM_PROFILE")}</Text>
              </Pressable>
            </HStack>
          )}

          {userDetails?.claimStatus === "pendingClaim" && !skipLogin && (
            <Text textAlign="center" variant="mediumText12Primary">
              {t("PROFILE_CLAIM_APPROVAL")}
            </Text>
          )}
        </VStack>
      </>
    );
  };

  const tabs = [
    {
      label: t("USER_PROFILE_ABOUT"),
      component: <AboutScreen ref={aboutScreenRef} />,
      ref: aboutScreenRef,
    },
    {
      label: t("USER_PROFILE_MATCHES"),
      component: <MatchesScreen ref={matchesScreenRef} />,
      ref: matchesScreenRef,
    },
    {
      label: t("USER_PROFILE_STATISTICE"),
      component: <PlayerStatisticsTopTabs />,
    },
    { label: t("USER_PROFILE_ANALYTICS"), component: <AnalyticsScreeen /> },
    { label: t("USER_PROFILE_GALLERY"), component: <GalleryScreen /> },
  ];

  const actionSheetItems = [
    {
      title: t("EDIT_PROFILE"),
      action: () => {
        navigation?.navigate("EditProfileScreen");
      },
      imageSource: "",
    },
    {
      title: t("CHANGE_PASSWORD"),
      action: () => {
        setOpenModal(true);
      },
      imageSource: "",
    },
    {
      title: t("DELETE_ACCOUNT"),
      action: () => {
        setShowDeleteModal(true);
      },
      type: "logout",
      imageSource: "",
    },
  ];

  const ConnectionsActionSheetItems = [
    {
      title: t("CONFIRM_REQUEST"),
      action: async () => {
        setBgLoading(true);

        await dispatch(
          connectDisConnectUserThunk({
            userId: userDetails?.userId,
            status: "CONNECT",
          })
        );

        await Promise.all([
          dispatch(
            getUserDetailsThunk({
              userId: Number(selectedUserId),
              playerId: selectedPlayerId,
            })
          ),
          // dispatch(
          //   getConnectionsListThunk({
          //     userId: Number(selectedUserId),
          //     playerId: selectedPlayerId,
          //   })
          // ),
          dispatch(
            getUserSocialDataThunk({
              playerId: Number(userDetails?.userId),
            })
          ),
        ]);

        setBgLoading(false);
      },
      imageSource: "",
    },
    {
      title: t("DELETE_REQUEST"),
      action: async () => {
        setBgLoading(true);
        await dispatch(
          connectDisConnectUserThunk({
            userId: userDetails?.userId,
            status: "DENY",
          })
        );

        await Promise.all([
          dispatch(
            getUserDetailsThunk({
              userId: Number(selectedUserId),
              playerId: selectedPlayerId,
            })
          ),
          // dispatch(
          //   getConnectionsListThunk({
          //     userId: Number(selectedUserId),
          //     playerId: selectedPlayerId,
          //   })
          // ),
          dispatch(
            getUserSocialDataThunk({
              playerId: Number(userDetails?.userId),
            })
          ),
        ]);

        setBgLoading(false);
      },
      imageSource: "",
    },
  ];

  const toggleShareActionSheet = () => {
    dispatch(
      setShowShareActionSheetForUserProfile(!showShareActionSheetForUserProfile)
    );
  };

  const getShareContentForTab = (index: number) => {
    const fullName = `${userDetails?.firstName ?? ""} ${
      userDetails?.lastName ?? ""
    }`.trim();
    const defaultMsg = `Hey, check out this profile on CricClubs:`;

    switch (index) {
      case 0: // About
        return {
          message: `Learn about ${fullName} — their role, skills, and cricketing story on CricClubs:`,
        };
      case 1: // Matches
        return {
          message: `See all matches played by ${fullName} and follow their career progress on CricClubs: `,
        };
      case 2: // Stats
        return {
          message: `Explore ${fullName}’s career stats and key performance numbers on CricClubs: `,
        };
      case 3: // Analytics
        return {
          message: `Dive into detailed performance insights and analytics for ${fullName} on CricClubs: `,
        };
      case 4: // Gallery
        return {
          message: `Explore exclusive photos and memorable moments of ${fullName} on CricClubs: `,
        };
      default:
        return {
          message: defaultMsg,
        };
    }
  };

  const shareActionSheetItems = useMemo(() => {
    if (!userDetails || !userDetails?.firstName) return [];
    const { message } = getShareContentForTab(activeTabIndex);
    return getShareActionSheetItems({
      navigation,
      clubId: selectedLeague?.clubId,
      playerId: selectedPlayerId,
      t,
      type: "userProfile",
      onPressAction: () => {
        toggleShareActionSheet();
      },
      customMessage: message,
      tab: activeTabIndex,
    });
  }, [
    navigation,
    selectedLeague?.clubId,
    selectedUserId,
    t,
    activeTabIndex,
    userDetails,
  ]);

  return (
    <ConditionalRender
      condition={isLoading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack flex={1}>
          {bgLoading && <BgLoader />}
          <SwiperTabs
            tabs={selectedPlayerId === 0 ? [] : tabs}
            Header={<Header />}
            initialTab={activeTabIndex}
            onRefreshCallback={getData}
            // onChangeTab={(index: number) => setActiveTabIndex(index)}
            onChangeTab={(index: number) => {
              setActiveTabIndex(index);
            }}
          />
          {/* <CollapsableTabView
            data={tabs}
            Header={Header}
            initialTab={MATCHES}
            onRefreshCallback={getData}
          /> */}

          <ActionSheetComponent
            // showActionSheet={showActionSheet}
            ref={actionSheetRef}
            actionSheetItems={actionSheetItems}
          />
          <ActionSheetComponent
            // showActionSheet={showActionSheet}
            ref={ConnectionsActionSheetRef}
            actionSheetItems={ConnectionsActionSheetItems}
          />
          <ActionSheetComponent
            title={t("SELECT_SHARE_OPTION")}
            ref={shareActionSheetRef}
            handleClose={toggleShareActionSheet}
            actionSheetItems={shareActionSheetItems}
          />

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
                setConnectionRequestModal(false);
                dispatch(
                  connectDisConnectUserThunk({
                    userId: Number(userDetails?.userId),
                    status: PENDING,
                  })
                );
                await Promise.all([
                  dispatch(
                    getUserDetailsThunk({
                      userId: Number(selectedUserId),
                      playerId: selectedPlayerId,
                    })
                  ),
                  // dispatch(
                  //   getConnectionsListThunk({
                  //     userId: Number(selectedUserId),
                  //     playerId: selectedPlayerId,
                  //   })
                  // ),
                  dispatch(
                    getUserSocialDataThunk({
                      playerId: Number(userDetails?.userId),
                    })
                  ),
                ]);

                setIsLoading(false);
              }}
              contentStyle={{ width: "76%" }}
              rightButtonTitle={t("YES")}
            >
              <Text variant="mediumText14DotColor">
                {t("WITHDRAW_PENDING_CONNECTION_REQUEST")}
              </Text>
            </ModalComponent>
          )}

          {showDeleteModal && (
            <ModalComponent
              leftButtonTitle={t("NO")}
              rightButtonTitle={t("YES")}
              showModal={showDeleteModal}
              headerTitle={t("DELETE_ACCOUNT")}
              onClose={() => setShowDeleteModal(false)}
              onClickOk={async () => {
                setShowDeleteModal(false);

                const deleteResult = await unwrapResult(
                  await dispatch(deleteUserAccountThunk())
                );

                if (deleteResult?.responseState) {
                  dispatch(setLoginDetails(undefined));
                  storeValueForKey(LOGIN_DETAILS);
                  storeValueForKey(AUTH);
                  storeValueForKey("skipLogin", "");
                  dispatch(setUserInStore(""));
                  dispatch(setSkipLoginInStore(false));
                  await dispatch(updateUserStatusThunk());
                } else {
                  ShowToast({
                    title: deleteResult?.errorMessage,
                    toast,
                    variant: "Error",
                  });
                }
              }}
              onClickCancel={() => setShowDeleteModal(false)}
              contentStyle={{ width: "80%" }}
            >
              <Text variant="mediumText15DotColor" lineHeight={27}>
                {t("DELETE_USER_MESSAGE")}
              </Text>
            </ModalComponent>
          )}

          <ChangePasswordComponent
            openModal={openModal}
            setOpenModal={setOpenModal}
          />

          {showDisConnectModal && (
            <ConfirmationModal
              showModal={showDisConnectModal}
              description={t("DISCONNECT_CONFIRMATION")}
              headerTitle={t("DISCONNECT_FRIEND")}
              rightButtonTitle={t("DISCONNECT")}
              onClickCancel={closeConfirmToDisConnectModal}
              onClose={closeConfirmToDisConnectModal}
              onClickOk={onConfirmToDisConnect}
            />
          )}
        </VStack>
      }
    />
  );
};
