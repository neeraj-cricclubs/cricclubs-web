import {
  Divider,
  FlatList,
  HStack,
  Image,
  Pressable,
  ScrollView,
  Text,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import { useDrawerStatus } from "@react-navigation/drawer";
import {
  DrawerActions,
  NavigationProp,
  useNavigation,
} from "@react-navigation/native";
import { default as React, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Platform, Share } from "react-native";
import { useSelector } from "react-redux";
import { AppStackParamList } from "../../routes/AppStack";
import { getSkipLogin } from "../../store/selector";
import { setSelectedTabInMyGamesScreen } from "../../store/slices/deeplinkingSlice";
import {
  setSessionExpired,
  setSkipLoginInStore,
  setUserInStore,
} from "../../store/slices/LoginSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  redirectToCricclubsApp,
  userProfileNavigationHandler,
} from "../../utils/common";
import {
  associationName,
  customClubId,
  hideInternational,
  hideStreaming,
  redirectToCricclubs,
} from "../../utils/customAppUtils";
import { storeValueForKey } from "../../utils/LocalStorage";
import {
  APPSTORE_TEXT,
  AUTH,
  CRICCLUBS,
  HOME_SCREEN,
  INTERNATIONAL_SCREEN,
  LEAGUES,
  MATCHES,
  MY_GAMES_SCREEN,
  PLAYSTORE_TEXT,
  SCHEDULE,
  SHARE_TEXT,
  STRIVE8,
  THANKS,
} from "../../utils/strings";
import { Avatar } from "../Avatar";
import { BgLoader } from "../BgLoader";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { DrawerItem } from "./DrawerContent.interface";

export const DrawerContent = (props) => {
  const { t } = useTranslation();
  const toast = useToast();

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const drawerStatus = useDrawerStatus();

  const skipLogin = useSelector(getSkipLogin);
  const loginDetails = useSelector(
    (state: ReducerState) => state.login.loginDetails
  );

  const [bgLoading, setBgLoading] = useState(false);

  const isCustomApp = useMemo(
    () => customClubId > 0 || associationName,
    [customClubId, associationName]
  );

  const shareApp = async () => {
    let tempMessage = "Hey, " + SHARE_TEXT;

    tempMessage += " \n \n" + PLAYSTORE_TEXT + "\n ";
    tempMessage +=
      " " +
      JSON.stringify(
        "https://play.google.com/store/apps/details?id=com.cricclubs"
      );
    tempMessage += " \n \n" + APPSTORE_TEXT + "\n ";
    tempMessage +=
      " " +
      JSON.stringify(
        "https://itunes.apple.com/us/app/cricclubs/id978682715?mt=8"
      );
    tempMessage += " \n" + " \n " + THANKS + " \n " + CRICCLUBS;

    await Share.share({ message: tempMessage });
  };

  const data: DrawerItem[] = [
    {
      id: 1,
      icon: require("../../../assets/icons/homeOutlineFilled.png"),
      title: t("HOME"),
      onPress: () => {
        navigation.navigate("myDrawer", {
          screen: "AppStack",
          params: { screen: HOME_SCREEN },
        });
      },
    },
    !hideInternational && {
      id: 2,
      icon: require("../../../assets/icons/flashOutlineFilled.png"),
      title: t("INTERNATIONAL"),
      onPress: () => {
        navigation.navigate("myDrawer", {
          screen: "AppStack",
          params: { screen: INTERNATIONAL_SCREEN },
        });
      },
    },
    {
      id: 3,
      icon: require("../../../assets/icons/searchFilled.png"),
      title: t("SEARCH"),
      onPress: () => {
        navigation.navigate("SearchScreen");
      },
    },
    {
      id: 4,
      icon: require("../../../assets/icons/trophyOutlineFilled.png"),
      title: t("MY_LEAGUES"),
      onPress: () => {
        dispatch(setSelectedTabInMyGamesScreen(LEAGUES));
        navigation.navigate("myDrawer", {
          screen: "AppStack",
          params: {
            screen: MY_GAMES_SCREEN,
          },
        });
      },
    },
    {
      id: 5,
      icon: require("../../../assets/icons/myMatches.png"),
      title: t("MY_MATCHES"),
      onPress: () => {
        dispatch(setSelectedTabInMyGamesScreen(MATCHES));
        navigation.navigate("myDrawer", {
          screen: "AppStack",
          params: {
            screen: MY_GAMES_SCREEN,
          },
        });
      },
    },
    {
      id: 6,
      icon: require("../../../assets/icons/calendarFilled.png"),
      title: t("My_SCHEDULES"),
      onPress: () => {
        dispatch(setSelectedTabInMyGamesScreen(SCHEDULE));
        navigation.navigate("myDrawer", {
          screen: "AppStack",
          params: {
            screen: MY_GAMES_SCREEN,
          },
        });
      },
    },
    {
      id: 7,
      icon: require("../../../assets/icons/edit-white.png"),
      title: t("LIVE_SCORING"),
      onPress: () => {
        if (skipLogin) {
          dispatch(setSessionExpired(true));
        } else {
          navigation.navigate("liveScoringScreen", {
            type: "scoring",
          });
        }
      },
    },
    !hideStreaming && {
      id: 8,
      icon: require("../../../assets/icons/videoFilled.png"),
      title: t("LIVE_STREAMING"),
      onPress: () => {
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
    !skipLogin && {
      id: 9,
      icon: require("../../../assets/icons/briefcase.png"),
      title: t("LOCAL_STORAGE"),
      onPress: () => {
        navigation.navigate("LocalStorageScreen");
      },
    },
    !skipLogin && {
      id: 10,
      icon: require("../../../assets/icons/book.png"),
      title: t("ASSESSMENTS"),
      onPress: () => navigation.navigate("RecommendedAssessmentsScreen"),
    },
    {
      id: 11,
      icon: require("../../../assets/icons/user-add.png"),
      title: t("REGISTER_LEAGUE"),
      onPress: () => {
        if (skipLogin) {
          dispatch(setSessionExpired(true));
        } else {
          navigation.navigate("CreateLeagueScreen");
        }
      },
    },
    // {
    //   id: 12,
    //   icon: require("../../../assets/icons/info-circle-outlined.png"),
    //   title: WHATS_NEW,
    //   onPress: () => {
    //     navigation.navigate("WhatsNewScreen");
    //   },
    // },
    {
      id: 13,
      icon: require("../../../assets/icons/settings.png"),
      title: t("SETTINGS"),
      onPress: () => {
        navigation.navigate("SettingsScreen");
      },
    },
    !isCustomApp && {
      id: 14,
      icon: require("../../../assets/icons/shareFilled.png"),
      title: t("SHARE_THE_APP"),
      onPress: () => shareApp(),
    },
    !isCustomApp && {
      id: 15,
      icon: require("../../../assets/icons/star-filled.png"),
      title: t("RATE_THE_APP"),
      onPress: () => {
        let url;

        if (Platform.OS === "android") {
          url =
            "https://play.google.com/store/apps/details?id=com.cricclubs&reviewId=0";
        } else if (Platform.OS === "ios") {
          url =
            "https://itunes.apple.com/us/app/cricclubs/id978682715?action=write-review";
        }

        if (url) {
          Linking.openURL(url).catch((err) => {
            console.error("Failed to open store link:", err);
          });
        }
      },
    },
    !skipLogin && {
      id: 16,
      icon: require("../../../assets/icons/new-app.png"),
      title: t("OLD_APP"),
      onPress: () => {
        if (Platform.OS !== "web") {
          navigation.navigate("WebViewScreen", {
            link: "https://app.cricclubs.com/",
          });
        } else if (typeof window !== "undefined") {
          window?.open("https://app.cricclubs.com/", "_blank");
        }
      },
    },
    {
      id: 17,
      icon: require("../../../assets/icons/strive8-logo.jpeg"),
      title: t("STRIVE8"),
      onPress: () => {
        navigation.navigate("Strive8Screen");
      },
    },
    {
      id: 18,
      icon: require("../../../assets/icons/ninja-caster-logo.png"),
      title: t("NINJA_CASTER"),
      onPress: () => {
        navigation.navigate("NinjaCasterContactScreen");
      },
    },
  ].filter(Boolean);

  const closeDrawer = useCallback(
    () => navigation.dispatch(DrawerActions.closeDrawer()),
    [navigation]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: DrawerItem; index: number }) => (
      <>
        <Pressable
          py={16}
          key={item?.id}
          onPress={() => {
            item?.onPress();
            closeDrawer();
          }}
        >
          <HStack alignItems="center" justifyContent="space-between">
            <HStack gap={15} alignItems="center">
              <Image
                w={24}
                h={24}
                alt=""
                source={item?.icon}
                tintColor={
                  item?.title === STRIVE8 || item?.title === t("NINJA_CASTER")
                    ? undefined
                    : newDesignColors.primaryColor
                }
                resizeMode="contain"
              />

              <Text variant="mediumText13Grey1">{item?.title}</Text>
            </HStack>

            <Image
              w={16}
              h={16}
              alt=""
              tintColor={newDesignColors.black}
              source={require("../../../assets/icons/arrowRight.png")}
            />
          </HStack>
        </Pressable>
        {data?.length - 1 !== index && (
          <Divider h={1} bg={newDesignColors.borderColor} />
        )}
      </>
    ),
    []
  );

  return (
    <VStack flex={1} bg={newDesignColors.white}>
      {bgLoading && <BgLoader />}
      <HStack
        px={14}
        pt={30}
        mb={15}
        alignItems="center"
        justifyContent="space-between"
      >
        <HStack gap={15} alignItems="center">
          <Avatar
            logoFilePath={loginDetails?.profileImage ?? ""}
            size={30}
            title={
              loginDetails
                ? `${loginDetails?.fName ?? ""} ${loginDetails?.lName ?? ""}`
                : t("GUEST")
            }
            fontSize={13}
          />

          <Pressable
            gap={3}
            onPress={async () => {
              if (loginDetails) {
                setBgLoading(true);
                await userProfileNavigationHandler({
                  id: loginDetails?.userId,
                  navigation,
                  includeUserId: false,
                  toast,
                });
                setBgLoading(false);
                // dispatch(setSelectedPlayerId(loginDetails?.playerId));
                // navigation.navigate("UserProfileTabs");
                closeDrawer();
              } else {
                dispatch(setUserInStore(""));
                storeValueForKey(AUTH);
                dispatch(setSessionExpired(false));
                dispatch(setSkipLoginInStore(false));
                storeValueForKey("skipLogin", "");
              }
            }}
            maxWidth={"75%"}
          >
            <HtmlEntitiesText
              text={
                loginDetails
                  ? `${loginDetails?.fName} ${loginDetails?.lName}`
                  : t("GUEST")
              }
              variant="semiBoldText15Black"
            />
            <Text variant="semiBoldText9Primary">
              {loginDetails ? t("VIEW_PROFILE") : t("LOGIN")}
            </Text>
          </Pressable>
        </HStack>

        <Pressable onPress={closeDrawer}>
          <Image
            w={20}
            h={20}
            alt=""
            tintColor={newDesignColors.black}
            source={require("../../../assets/icons/close.png")}
          />
        </Pressable>
      </HStack>
      <ScrollView px={14} showsVerticalScrollIndicator={false}>
        <Divider h={1} bg={newDesignColors.borderColor} />

        <FlatList pb={12} data={data} renderItem={renderItem} />

        {/* <AdScreen
          adUnitId={stickyFooterAdUnitId[0]?.id}
          sizes={stickyFooterAdUnitId[0]?.sizes}
          style={{ marginVertical: 10 }}
        /> */}
      </ScrollView>
    </VStack>
  );
};
