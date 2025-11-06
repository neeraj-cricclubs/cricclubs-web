import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetItem,
  HStack,
  Image,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { t } from "i18next";
import React, { useEffect, useMemo, useState } from "react";
import { Dimensions, Platform, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSelector } from "react-redux";
import { colors } from "../../config/tokens";
import { getChatConversationsListThunk } from "../api/thunks/chatThunk";
import NavigationIcons from "../components/NavigationIcons";
import { ConversationList } from "../interfaces/ChatInterface";
import { getConversationList, getSkipLogin } from "../store/selector";
import { setSelectedTabInMyGamesScreen } from "../store/slices/deeplinkingSlice";
import { setSelectedLeague } from "../store/slices/leaguesSlice";
import { setSessionExpired } from "../store/slices/LoginSlice";
import { dispatch } from "../store/store";
import { newDesignColors } from "../styles/colors";
import { customEvent } from "../utils/analytics/analytics";
import {
  initLiveScoring,
  initLiveStreaming,
} from "../utils/analytics/analyticsEvents";
import { redirectToCricclubsApp } from "../utils/common";
import {
  associationName,
  customClubId,
  hideChat,
  hideInternational,
  hideSocial,
  hideStreaming,
  redirectToCricclubs,
  showLeagueDetailsInHome,
} from "../utils/customAppUtils";
import { getStoredValueForKey } from "../utils/LocalStorage";
import {
  HOME_SCREEN,
  LEAGUES,
  LOGIN_DETAILS,
  MATCHES,
  MORE_SCREEN,
  MY_GAMES_SCREEN,
  SCHEDULE,
  SCORE,
  STREAM,
  TEAMS,
} from "../utils/strings";

const deviceWidth = Dimensions.get("window").width;

const unReadChatCount = (data: ConversationList[]) => {
  let totalUnReadCount = data?.reduce((acc, conversation) => {
    if (conversation?.unReadCount > 0) {
      return acc + 1;
    }
    // Otherwise, return the accumulator unchanged
    return acc;
  }, 0);
  return totalUnReadCount;
};

const CustomTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const tabWidth = useMemo(() => deviceWidth / state.routes.length, [state]);

  const skipLogin = useSelector(getSkipLogin);
  const conversationList = useSelector(getConversationList) ?? [];

  const [showActionsheet, setShowActionsheet] = useState(false);

  const handleClose = () => setShowActionsheet(!showActionsheet);

  const isCustomApp = useMemo(
    () => customClubId > 0 || associationName,
    [customClubId, associationName]
  );

  const data = [
    !hideSocial && {
      id: 1,
      title: t("POST"),
      icon: require("../../assets/icons/userEdit.png"),
      onPress: () => {
        handleClose();
        if (skipLogin) {
          dispatch(setSessionExpired(true));
        } else {
          navigation.navigate("ManagePostScreen", { mode: "Add" });
        }
      },
    },
    !hideInternational && {
      id: 2,
      title: t("SCORE"),
      icon: require("../../assets/icons/editOutline.png"),
      onPress: () => {
        customEvent({
          event: "init_live_scoring",
          payload: { ...initLiveScoring },
        });
        handleClose();

        if (skipLogin) {
          dispatch(setSessionExpired(true));
        } else {
          navigation.navigate("liveScoringScreen", {
            type: "scoring",
          });
        }
      },
    },
    !hideChat &&
      !hideStreaming && {
        id: 3,
        title: t("STREAM"),
        icon: require("../../assets/icons/video.png"),
        onPress: () => {
          customEvent({
            event: "init_live_streaming",
            payload: { ...initLiveStreaming },
          });
          handleClose();
          // navigation.navigate('leagueSelectionsScreen', {
          //   type: 'streaming',
          // });

          if (redirectToCricclubs && isCustomApp) {
            redirectToCricclubsApp();
          } else if (skipLogin) {
            dispatch(setSessionExpired(true));
          } else {
            navigation.navigate("liveScoringScreen", {
              type: "streaming",
            });
          }
        },
      },
  ].filter(Boolean);

  const actionSheetItems = [
    {
      id: 1,
      title: t("MY_LEAGUES"),
      onPress: () => {
        handleClose();
        dispatch(setSelectedTabInMyGamesScreen(LEAGUES));
        navigation.navigate(MY_GAMES_SCREEN, { screen: LEAGUES });
      },
    },
    {
      id: 2,
      title: t("MY_MATCHES"),
      onPress: () => {
        handleClose();
        dispatch(setSelectedTabInMyGamesScreen(MATCHES));
        navigation.navigate(MY_GAMES_SCREEN, { screen: MATCHES });
      },
    },
    {
      id: 3,
      title: t("My_SCHEDULES"),
      onPress: () => {
        handleClose();
        dispatch(setSelectedTabInMyGamesScreen(SCHEDULE));
        navigation.navigate(MY_GAMES_SCREEN, { screen: SCHEDULE });
      },
    },
    {
      id: 4,
      title: t("MY_Teams"),
      onPress: () => {
        handleClose();
        dispatch(setSelectedTabInMyGamesScreen(TEAMS));
        navigation.navigate(MY_GAMES_SCREEN, { screen: TEAMS });
      },
    },
    // {
    //   id: 5,
    //   title: t("STRIVE8"),
    //   onPress: () => {
    //     handleClose();
    //     navigation.navigate("Strive8Screen");
    //   },
    // },
    // {
    //   id: 6,
    //   title: NINJA_CASTER,
    //   onPress: () => {
    //     handleClose();
    //     navigation.navigate("NinjaCasterContactScreen");
    //   },
    // },
  ];

  useEffect(() => {
    const loggedInUserDetails = getStoredValueForKey(LOGIN_DETAILS);
    loggedInUserDetails && dispatch(getChatConversationsListThunk());
  }, []);

  return (
    <VStack>
      {/* {showAd && (
        <VStack
          left={0}
          right={0}
          bottom={66}
          position="absolute"
          bg={newDesignColors.white}
        >
          <AdScreen
            adUnitId={stickyFooterAdUnitId[0]?.id}
            sizes={stickyFooterAdUnitId[0].sizes}
            style={{ flex: 0 }}
          />
        </VStack>
      )} */}
      <HStack style={styles.mainContainer} w={deviceWidth} bg="$green100">
        {state.routes.map((route, index) => {
          if (route.name == MORE_SCREEN) {
            return (
              <React.Fragment key={index}>
                <VStack flex={1} justifyContent="center" alignItems="center">
                  <Animated.View style={styles.btnCircleUp}>
                    <Pressable
                      w={55}
                      h={55}
                      rounded={"$full"}
                      alignItems="center"
                      justifyContent="center"
                      bg={newDesignColors.primaryColor}
                      onPress={handleClose}
                    >
                      <Image
                        w={24}
                        h={24}
                        alt=""
                        source={require("../../assets/icons/arrowUp.png")}
                      />
                    </Pressable>
                  </Animated.View>
                </VStack>
              </React.Fragment>
            );
          }

          const { options } = descriptors[route.key];

          const label =
            typeof options.tabBarLabel === "string"
              ? options.tabBarLabel
              : typeof options.title === "string"
              ? options.title
              : route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (showLeagueDetailsInHome && route.name === HOME_SCREEN) {
              dispatch(setSelectedLeague({ clubId: customClubId } as any));
              navigation.navigate(route.name, { from: "bottomBar" });
            } else if (route.name === STREAM) {
              if (redirectToCricclubs && isCustomApp) {
                redirectToCricclubsApp();
              } else if (skipLogin) {
                dispatch(setSessionExpired(true));
              } else {
                navigation.navigate("liveScoringScreen", {
                  type: "streaming",
                });
              }
            } else if (skipLogin && route.name === SCORE) {
              dispatch(setSessionExpired(true));
            } else if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              flex={1}
              key={index}
              w={tabWidth}
              borderRadius={0}
              onPress={onPress}
            >
              <VStack alignItems="center" justifyContent="center" flex={1}>
                <NavigationIcons label={label} isFocused={isFocused} />

                <Text
                  mt={5}
                  variant={
                    isFocused ? "mediumText10Primary" : "mediumText10DotColor"
                  }
                  flexWrap="wrap"
                >
                  {label}
                </Text>
                {isFocused ? (
                  <VStack
                    height={3}
                    width={50}
                    backgroundColor={newDesignColors.primaryColor}
                    borderTopLeftRadius={150}
                    borderTopRightRadius={150}
                    top={3}
                  />
                ) : null}
              </VStack>
              {label === "Chat" &&
                unReadChatCount(conversationList) > 0 &&
                !skipLogin && (
                  <VStack
                    px={4}
                    top={5}
                    right={20}
                    rounded={"$full"}
                    position="absolute"
                    bg={newDesignColors.red}
                  >
                    <Text variant="regularText10White">
                      {unReadChatCount(conversationList)}
                    </Text>
                  </VStack>
                )}
            </Pressable>
          );
        })}
      </HStack>

      <Actionsheet
        flex={Platform.OS === "web" ? undefined : 1}
        isOpen={showActionsheet}
        onClose={handleClose}
        zIndex={999}
      >
        <ActionsheetBackdrop />
        <ActionsheetContent
          alignItems={Platform.OS === "web" ? undefined : "flex-start"}
          py={0}
          px={0}
          zIndex={999}
          flex={Platform.OS === "web" ? undefined : 1}
          h={Platform.OS === "web" ? 650 : undefined}
        >
          <HStack px={13} mt={20} mb={29} gap={10} w={"100%"}>
            {data?.map((item) => {
              const scale = useSharedValue(1);

              const animatedStyle = useAnimatedStyle(() => ({
                transform: [{ scale: scale.value }],
              }));

              return (
                <Animated.View
                  key={item?.id}
                  style={[
                    animatedStyle,
                    {
                      flex: 1,
                      borderWidth: 1,
                      borderRadius: 15,
                      paddingVertical: 13,
                      borderColor: newDesignColors.borderColor,
                    },
                  ]}
                >
                  <Pressable
                    gap={5}
                    flex={1}
                    // TODO apply shadow
                    // borderWidth={1}
                    // borderRadius={15}
                    alignItems="center"
                    justifyContent="center"
                    onPress={item?.onPress}
                    onPressIn={() =>
                      (scale.value = withSpring(0.95, { damping: 10 }))
                    }
                    onPressOut={() =>
                      (scale.value = withSpring(1, { damping: 10 }))
                    }
                  >
                    <Image w={25} h={25} alt="" source={item?.icon} />
                    <Text variant="mediumText12DotColor">{item?.title}</Text>
                  </Pressable>
                </Animated.View>
              );
            })}
          </HStack>

          <HStack mx={14} my={17} gap={9} alignItems="center">
            {[
              {
                key: "strive8",
                source: require("../../assets/icons/Strive8.png"),
                width: 134,
                height: 15,
                onPress: () => {
                  handleClose();
                  navigation.navigate("Strive8Screen");
                },
              },
              {
                key: "ninjacaster",
                source: require("../../assets/icons/ninja-caster.png"),
                width: 154,
                height: 27,
                onPress: () => {
                  handleClose();
                  navigation.navigate("NinjaCasterContactScreen");
                },
              },
            ].map((item, index) => (
              <Pressable
                flex={1}
                key={item.key}
                borderWidth={1}
                alignItems="center"
                justifyContent="center"
                py={index === 0 ? 17.5 : 11.5}
                borderColor={newDesignColors.borderColor}
                style={{
                  backgroundColor: "#fff",
                  shadowColor: "rgba(0, 0, 0, 0.1)",
                  shadowOffset: {
                    width: 0,
                    height: 4,
                  },
                  shadowOpacity: 1,
                  shadowRadius: 10,
                  elevation: 4,
                }}
                onPress={item?.onPress}
              >
                <Image
                  w={item.width}
                  h={item.height}
                  alt=""
                  resizeMode="contain"
                  source={item.source}
                />
              </Pressable>
            ))}
          </HStack>

          <Text px={13} variant="semiBoldText17Black">
            {t("QUICK_LINKS")}
          </Text>
          {actionSheetItems.map((item, index) => (
            <ActionsheetItem
              py={14}
              px={13}
              key={item.id}
              borderBottomColor={newDesignColors.borderColor}
              borderBottomWidth={index === actionSheetItems?.length - 1 ? 0 : 1}
              alignSelf="stretch"
              onPress={item?.onPress}
            >
              <Text variant="textSemiBold13DotColor">{item?.title}</Text>
            </ActionsheetItem>
          ))}

          <Pressable
            h={55}
            w={55}
            mb={30}
            borderRadius={28}
            alignSelf="center"
            alignItems="center"
            justifyContent="center"
            bg={newDesignColors.primaryColor}
            onPress={handleClose}
          >
            <Image
              w={23}
              h={23}
              alt=""
              source={require("../../assets/icons/closeCircleWhite.png")}
            />
          </Pressable>
        </ActionsheetContent>
      </Actionsheet>
    </VStack>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.white,
    position: "absolute",
    bottom: 0,
    height: 66,
    width: "100%",
  },
  btnCircleUp: {
    shadowColor: "#286DAD80",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 1,
  },
});

export default CustomTabBar;
