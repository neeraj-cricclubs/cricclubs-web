import { GluestackUIProvider, View } from "@gluestack-ui/themed";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import {
  NavigationContainer,
  useNavigationContainerRef,
} from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import * as Sentry from "@sentry/react-native";
import moment from "moment";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { I18nextProvider, useTranslation } from "react-i18next";
import {
  AppState,
  LogBox,
  NativeModules,
  Platform,
  SafeAreaView,
  useWindowDimensions,
} from "react-native";
import { adapty } from "react-native-adapty";
import { AutocompleteDropdownContextProvider } from "react-native-autocomplete-dropdown";
import DeviceInfo from "react-native-device-info";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import RNOneSignal from "react-native-onesignal";
import { SafeAreaProvider } from "react-native-safe-area-context";
import SimCardsManagerModule from "react-native-sim-cards-manager";
import SplashScreen from "react-native-splash-screen";
import { useDispatch, useSelector } from "react-redux";
import "stream-browserify";
import { config } from "./config/gluestack-ui.config";
import { deeplinkingConfig } from "./deeplinkingSchema";
import { getChatConversationsListThunk } from "./src/api/thunks/chatThunk";
import {
  getNotificationsCountThunk,
  sendPushNotificationInfoThunk,
} from "./src/api/thunks/notificationThunk";
import { getUserDetailsThunk } from "./src/api/thunks/userProfileThunk";
import { BgLoader } from "./src/components/BgLoader";
import { ErrorComponent } from "./src/components/ErrorComponent";
import { ForceUpdateModal } from "./src/components/ForceUpdateModal";
import { InfoModal } from "./src/components/InfoModal";
import { LanguageModal } from "./src/components/LanguageModal";
import LoaderComponent from "./src/components/LoaderComponent";
import { MultiSportSupport } from "./src/components/MultiSportSupport";
import { SessionExpirationComponent } from "./src/components/SessionExpirationComponent";
import { StatusbarComponent } from "./src/components/StatusBarComponent";
import useAppState from "./src/hooks/useAppState";
import { getAuthTokenFromIonic } from "./src/NativeModule/NativeModuleIntegration";
import AppStack from "./src/routes/AppStack";
import AuthStack from "./src/routes/AuthStack";
import {
  getActionsData,
  getNoInternetInfo,
  getSkipLogin,
} from "./src/store/selector";
import {
  setAppEnteringBackgroundMillis,
  setAppEnteringForegroundMillis,
  setLoginDetails,
  setSessionExpired,
  setSkipLoginInStore,
  setUserInStore,
} from "./src/store/slices/LoginSlice";
import { setNetInfo } from "./src/store/slices/netInfoSlice";
import {
  noInternetInitialValues,
  setNoInternetInfo,
} from "./src/store/slices/noInternetSlice";
import { ReducerState } from "./src/store/store";
import { addActionsBeforeBallSave } from "./src/utils/actionsBeforeBallUtils";
import { platform } from "./src/utils/common";
import {
  ADAPTY_KEY,
  ONE_SIGNAL_APP_ID,
  SHARED_PREFS_FETCH_FLAG,
} from "./src/utils/constants";
import i18n from "./src/utils/i18n";
import {
  getStoredValueForKey,
  storeValueForKey,
} from "./src/utils/LocalStorage";
import { transformToLoginDetails } from "./src/utils/loginUtils";
import { screenNames } from "./src/utils/screenNames";
import { AUTH, LOGIN_DETAILS } from "./src/utils/strings";
import { SkipLoginOverlay } from "./skipLoginOverlay";

const { SharedPreferencesModule } = NativeModules;
if (typeof global.Buffer === "undefined") {
  global.Buffer = require("buffer").Buffer;
}

if (typeof global.process === "undefined") {
  global.process = require("process/browser"); // ✅ Correct: initialize process
}

// ✅ Only set browser flag if process is defined
if (global.process && typeof global.process.browser === "undefined") {
  global.process.browser = true;
}

if (Platform.OS !== "web") {
  adapty.activate(ADAPTY_KEY);
}

let analyticsInstance: any;
let logScreenView: any;

if (Platform.OS !== "web") {
  // const {
  //   getAnalytics,
  //   logScreenView: rnLogScreenView,
  // } = require("@react-native-firebase/analytics");
  // const { getApp } = require("@react-native-firebase/app");
  // analyticsInstance = getAnalytics(getApp());
  // logScreenView = rnLogScreenView;
} else {
  analyticsInstance = null;
  logScreenView = async () => {}; // no-op on web
}

function App() {
  const dispatch = useDispatch();
  useAppState();

  const navigationRef = useNavigationContainerRef();
  const routeNameRef = React.useRef();

  const { t } = useTranslation();

  const { width, height } = useWindowDimensions();

  const localSkipLogin = useSelector(getSkipLogin);
  const noInternetInfo = useSelector(getNoInternetInfo);
  const localUser = useSelector((state: ReducerState) => state.login?.user);
  const appLoader = useSelector((state: ReducerState) => state.loader.loading);
  const showAd = useSelector((state: ReducerState) => state.home.showAd);
  const actionsData = useSelector(getActionsData);

  const [isLoading, setIsLoading] = useState(true);

  const isLoggedIn = useMemo(
    () => !!localUser || !!localSkipLogin,
    [localUser, localSkipLogin]
  );

  const handleConnectivityChange = (state: NetInfoState) => {
    // console.log(`Network Info - ${JSON.stringify(state)}`);
    addActionsBeforeBallSave(`Network Info - ${JSON.stringify(state)}`);
    dispatch(setNetInfo(state.isInternetReachable));
  };

  const infoModalCloseHandler = useCallback(() => {
    dispatch(setNoInternetInfo(noInternetInitialValues));
  }, []);

  // if (__DEV__) {
  //   require("./ReactotronConfig");
  //   require("react-native-devsettings");
  //   // NativeModules.DevSettings.setIsDebuggingRemotely(true);
  // }

  // useEffect(() => {
  //   // mobileAds()
  //   //   .initialize()
  //   //   .then((adapterStatuses) => {
  //   //     console.log("AdMob Initialization successful!!");
  //   //     // Initialization complete!
  //   //   });

  //   Sentry.init({
  //     dsn: "https://eea3c8a9ff8d86e2bac68dae0155c2d3@o4508884825341952.ingest.us.sentry.io/4508884840284160",
  //     // Set tracesSampleRate to 1.0 to capture 100% of transactions for tracing.
  //     // We recommend adjusting this value in production.
  //     enableNative: true, // Ensures native crash handling
  //     enableNativeCrashHandling: true, // Captures native crashes (like Android/iOS)
  //     tracesSampleRate: 1.0,
  //     enableAutoPerformanceTracing: true,
  //     enableUserInteractionTracing: true,
  //     // profilesSampleRate is relative to tracesSampleRate.
  //     // Here, we'll capture profiles for 100% of transactions.
  //     profilesSampleRate: 1.0,
  //     replaysSessionSampleRate: 0.1,
  //     replaysOnErrorSampleRate: 1.0,
  //     integrations: [
  //       Sentry.mobileReplayIntegration(),
  //       Sentry.hermesProfilingIntegration({
  //         platformProfilers: false,
  //       }),
  //     ],
  //     debug: true,
  //   });

  //   Sentry.captureMessage("Sentry successfully integrated!");

  //   // throw new Error("My first Sentry error!");

  //   LogBox.ignoreLogs(["VirtualizedLists should never be nested"]);
  // }, []);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(handleConnectivityChange);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = getStoredValueForKey("user-language");
        if (res?.id) {
          await i18n.changeLanguage(res.id);
        } else {
          await i18n.changeLanguage("en");
        }
      } catch (err) {
        console.log("Failed to load language:", err);
      }
    })();
  }, []);

  useEffect(() => {
    const checkAndFetchData = async () => {
      try {
        const hasFetched = getStoredValueForKey(SHARED_PREFS_FETCH_FLAG);
        const storedUser = getStoredValueForKey(AUTH);

        if (hasFetched || storedUser) {
          console.log(
            "SharedPreferences already fetched. Calling fetchStoredValues()"
          );
          fetchStoredValues();
          return;
        }

        console.log("Fetching from SharedPreferences for the first time.");
        const value =
          Platform.OS === "android"
            ? await SharedPreferencesModule.getValue("X-Auth-Token")
            : await getAuthTokenFromIonic();

        if (value) {
          console.log("Stored value found:", value);
          // Set flag in AsyncStorage to prevent future SharedPreferences calls
          storeValueForKey(SHARED_PREFS_FETCH_FLAG, "true");

          dispatch(setUserInStore(value));
          storeValueForKey(AUTH, value);

          const res = await unwrapResult(
            await dispatch(getUserDetailsThunk({}))
          );

          const data = transformToLoginDetails(res?.data);

          storeValueForKey(LOGIN_DETAILS, JSON.stringify(data));

          dispatch(setLoginDetails(data));
        } else {
          console.log("Stored value not found, fetching other stored values.");
          fetchStoredValues();
        }
      } catch (error) {
        console.log("Initial fetch failed:", error);
        fetchStoredValues();
      }
      setIsLoading(false);
    };

    checkAndFetchData();
  }, []);

  const fetchStoredValues = async () => {
    try {
      const [skipLogin, storedUser, loggedInUserDetails] = await Promise.all([
        getStoredValueForKey("skipLogin"),
        getStoredValueForKey(AUTH),
        getStoredValueForKey(LOGIN_DETAILS),
      ]);

      await Promise.all(
        [
          dispatch(setSkipLoginInStore(skipLogin)),
          dispatch(setLoginDetails(loggedInUserDetails)),
          dispatch(setUserInStore(storedUser)),
          dispatch(setSessionExpired(false)),
          loggedInUserDetails && dispatch(getNotificationsCountThunk()),
          loggedInUserDetails && dispatch(getChatConversationsListThunk()),
        ].filter(Boolean)
      );
    } catch (error) {
      console.log("Error fetching stored values:", error);
    }
    setIsLoading(false);
  };

  const sendPushNotificationInfo = async (
    pushToken: string,
    previousToken: any,
    tokenType: string
  ) => {
    storeValueForKey("pushToken", JSON.stringify(pushToken));

    const loginDetails = getStoredValueForKey(LOGIN_DETAILS);
    const userId = loginDetails?.userId;
    const userName = loginDetails?.userName;

    const data = {
      token: pushToken,
      previousToken: previousToken,
      deviceModel: DeviceInfo.getModel(),
      deviceName: await DeviceInfo.getManufacturer(),
      deviceSerial: await DeviceInfo.getSerialNumber(),
      isVirtual: await DeviceInfo.isEmulator(),
      deviceType: "Mobile",
      osVersion: platform() + "/" + DeviceInfo.getVersion(),
      UUID: await DeviceInfo.getUniqueId(),
      userID: userId ? userId : 0,
      userName: userName ? userName : null,
      createdBy: "New",
      lastUpdatedBy: tokenType,
    };

    const res = await unwrapResult(
      await dispatch(sendPushNotificationInfoThunk({ data }))
    );
  };

  // Deferred SDK initializations
  useEffect(() => {
    // if (__DEV__) {
    //   require("./ReactotronConfig");
    //   require("react-native-devsettings");
    // }

    // TODO glRedux remove this
    LogBox.ignoreAllLogs(true);
    LogBox.ignoreLogs(["VirtualizedLists should never be nested"]);

    if (Platform.OS !== "web") {
      setTimeout(() => {
        // Sentry Init
        Sentry.init({
          dsn: "https://eea3c8a9ff8d86e2bac68dae0155c2d3@o4508884825341952.ingest.us.sentry.io/4508884840284160",
          enableNative: true,
          enableNativeCrashHandling: true,
          tracesSampleRate: 1.0,
          enableAutoPerformanceTracing: true,
          enableUserInteractionTracing: true,
          profilesSampleRate: 1.0,
          replaysSessionSampleRate: 0.1,
          replaysOnErrorSampleRate: 1.0,
          integrations: [
            Sentry.mobileReplayIntegration(),
            Sentry.hermesProfilingIntegration({ platformProfilers: false }),
          ],
          beforeSend(event) {
            if (event.message?.includes("Non-critical")) return null;
            return event;
          },
          debug: false,
        });

        // Allow phone access

        SimCardsManagerModule.getSimCards({
          title: "App Permission",
          message: "Custom message",
          buttonNeutral: "Not now",
          buttonNegative: "Not OK",
          buttonPositive: "OK",
        })
          .then(() => {
            //
          })
          .catch(() => {
            //
          });

        // OneSignal Init

        RNOneSignal.setAppId(ONE_SIGNAL_APP_ID);

        RNOneSignal.promptForPushNotificationsWithUserResponse((accepted) => {
          console.log("User accepted notifications: " + accepted);
          if (accepted) {
            RNOneSignal.getDeviceState().then((stateChanges) => {
              console.log(
                "OneSignal getDeviceState: " + JSON.stringify(stateChanges)
              );
              console.log(
                "OneSignal getDeviceState: " + JSON.stringify(stateChanges)
              );
              if (stateChanges && stateChanges.hasNotificationPermission) {
                console.log("Player ID: " + stateChanges.userId);
                if (stateChanges.userId) {
                  console.log("oneSignal res", stateChanges.userId);
                  const localToken = getStoredValueForKey("pushToken");
                  if (!localToken) {
                    console.log(
                      "oneSignal !localToken stateChanges.userId",
                      stateChanges.userId
                    );
                    storeValueForKey("pushToken", stateChanges.userId);
                    sendPushNotificationInfo(stateChanges.userId, null, "New");
                  } else if (localToken && localToken != stateChanges.userId) {
                    console.log(
                      "oneSignal localToken stateChanges.userId",
                      stateChanges.userId
                    );
                    storeValueForKey("pushToken", stateChanges.userId);
                    sendPushNotificationInfo(
                      stateChanges.userId,
                      localToken,
                      "Refresh"
                    );
                  }
                }
              } else {
                console.log("Push notifications are disabled");
              }
            });
          } else {
            // if (!getStoredValueForKey('askForNotification')) {
            //   this.ccUtil.messageAlert('If you like to receive Notifications',
            //     `Open your device settings and allow Notification for ${this.ccUtil.customClubName? this.ccUtil.customClubName : 'CricClubs'} app.`)
            //   storeValueForKey('askForNotification', 'true')
            // }
          }
        });
      }, 500); // Delay init so app can load
    }
  }, []);

  useEffect(() => {
    const handleAppStateChange = async (nextAppState: string) => {
      const currentMillis = moment().valueOf();
      if (nextAppState === "active") {
        dispatch(setAppEnteringForegroundMillis(currentMillis));
      } else if (nextAppState === "background") {
        dispatch(setAppEnteringBackgroundMillis(currentMillis));
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );

    return () => {
      subscription.remove();
    };
  }, []);

  const AutocompleteDropdownContextProviderWrapper =
    Platform.OS !== "web" ? AutocompleteDropdownContextProvider : View;

  const I18nextProviderWrapper = Platform.OS !== "web" ? I18nextProvider : View;

  useEffect(() => {
    Platform.OS !== "web" && SplashScreen.hide(); // Hides the splash screen after JS loads
  }, []);

  useEffect(() => {
    const handleResize = () => {
      window?.location?.reload();
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <GluestackUIProvider config={config}>
          <StatusbarComponent />
          <I18nextProviderWrapper i18n={i18n} flex={1}>
            <NavigationContainer
              linking={Platform.OS !== "web" ? deeplinkingConfig : undefined}
              ref={navigationRef}
              onReady={async () => {
                const currentRouteName =
                  navigationRef.current?.getCurrentRoute()?.name;
                const initialRouteName =
                  screenNames?.[currentRouteName as any] ?? currentRouteName;

                routeNameRef.current = initialRouteName;

                if (initialRouteName) {
                  await logScreenView(analyticsInstance, {
                    screen_name: initialRouteName,
                    screen_class: initialRouteName,
                  });
                }
              }}
              onStateChange={async () => {
                const route = navigationRef.current?.getCurrentRoute()?.name;
                const currentRouteName = screenNames?.[route as any] ?? route;

                if (
                  currentRouteName &&
                  routeNameRef.current !== currentRouteName
                ) {
                  await logScreenView(analyticsInstance, {
                    screen_name: currentRouteName,
                    screen_class: currentRouteName,
                  });
                  routeNameRef.current = currentRouteName;
                }
              }}
            >
              <SafeAreaView
                style={{ flex: 1 }}
                edges={["left", "right", "bottom"]}
              >
                <AutocompleteDropdownContextProviderWrapper flex={1}>
                  <ErrorComponent />
                  {isLoading && <LoaderComponent />}
                  {appLoader && <BgLoader />}
                  {!isLoggedIn && !isLoading && <AuthStack />}
                  {isLoggedIn && !isLoading && <AppStack />}
                  {/* {isLoggedIn && !isLoading && <MyDrawer />} */}
                  {noInternetInfo?.show && (
                    <InfoModal
                      showModal={noInternetInfo.show}
                      headerTitle={noInternetInfo.title}
                      description={noInternetInfo?.message}
                      onClose={infoModalCloseHandler}
                      onClickOk={infoModalCloseHandler}
                      rightButtonTitle={t("OK")}
                    />
                  )}
                  <SkipLoginOverlay />
                  {Platform.OS !== "web" && <ForceUpdateModal />}
                  <SessionExpirationComponent />
                  <MultiSportSupport />
                  <LanguageModal />
                </AutocompleteDropdownContextProviderWrapper>
              </SafeAreaView>
            </NavigationContainer>
          </I18nextProviderWrapper>
        </GluestackUIProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default Sentry.wrap(App);
