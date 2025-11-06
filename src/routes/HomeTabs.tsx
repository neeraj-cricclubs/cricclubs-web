import { View } from "@gluestack-ui/themed";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useIsFocused } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  DeviceEventEmitter,
  InteractionManager,
  StyleSheet,
} from "react-native";
import { useSelector } from "react-redux";
import SocketApis from "../api/socketApi";
import {
  getChatConversationsListThunk,
  setConversationsListValue,
} from "../api/thunks/chatThunk";
import { BottomTabbarHeader } from "../components/HeaderComponentV1/BottomTabbarHeader";
import { ChatHeader } from "../components/HeaderComponentV1/ChatHeader";
import { ChatController } from "../controllers/ChatController";
import MyNativeView from "../NativeModule/MyNativeView";
import { ChatScreen } from "../screens/Chat/ChatScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { InternationalScreen } from "../screens/InternationalScreen";
import { LiveScoringScreen } from "../screens/LiveScoringScreen";
import { MyGamesScreen } from "../screens/MyGamesScreen";
import { getSelectedConversations, getSkipLogin } from "../store/selector";
import { dispatch, ReducerState } from "../store/store";
import { newDesignColors } from "../styles/colors";
import { stickyFooterAdUnitId } from "../utils/constants";
import {
  hideChat,
  hideInternational,
  showLeagueDetailsInHome,
} from "../utils/customAppUtils";
import { getStoredValueForKey } from "../utils/LocalStorage";
import {
  CHAT_SCREEN,
  HOME_SCREEN,
  INTERNATIONAL_SCREEN,
  LOGIN_DETAILS,
  MORE_SCREEN,
  MY_GAMES_SCREEN,
  SCORE,
  STREAM,
} from "../utils/strings";
import CustomTabBar from "./CustomTabBar";
import { LeagueTabs } from "./LeagueTabs";

export type HomeTabParamList = {
  Home: undefined;
  "My Games": undefined;
  More: undefined;
  International: undefined;
  Chat: undefined;
  [SCORE]: undefined;
  [STREAM]: undefined;
};

const Tab = createBottomTabNavigator<HomeTabParamList>();

const HomeTabs = ({
  initialRouteName,
  mygamesInitialScreen,
}: {
  initialRouteName?: string;
  mygamesInitialScreen?: string;
}) => {
  const skipLogin = useSelector(getSkipLogin);
  const selectedConversations = useSelector(getSelectedConversations);
  const selectedTab = useSelector(
    (state: ReducerState) => state?.deeplink?.selectedTab
  );

  const chatController = new ChatController();

  const { t } = useTranslation();

  const isFocused = useIsFocused();

  useFocusEffect(
    useCallback(() => {
      let socketApi: SocketApis | null = null;

      const setupSocket = async () => {
        socketApi = await SocketApis.getInstance();

        const loggedInUserDetails = getStoredValueForKey(LOGIN_DETAILS);

        if (loggedInUserDetails) {
          const res = await unwrapResult(
            await dispatch(getChatConversationsListThunk())
          );

          if (res?.data && !res.errorCode) {
            setConversationsListValue(res?.data);
          }
        }

        await chatController.socketMessageStatusChanged();

        // return () => {
        //   console.log("Unsubscribing from getMessage");
        //   subscription.unsubscribe();
        // };
      };

      if (isFocused) {
        setTimeout(() => {
          setupSocket();
        }, 1000);
      }

      // return () => {
      //   console.log("Cleanup on unmount, conversation screen");
      //   socketApi?.unSubscribe();
      // };
    }, [isFocused])
  );

  const renderTabBar = useCallback((props) => {
    const index = props.state.index;
    const screenName = props.state.routes[index]?.name;

    return (
      <>
        <StickyAdWrapper index={index} screenName={screenName} />
        <CustomTabBar {...props} />
      </>
    );
  }, []);

  const memoizedMygamesScreen = useMemo(
    () => () =>
      (
        <MyGamesScreen
          route={{
            params: { screen: mygamesInitialScreen ?? selectedTab },
          }}
        />
      ),
    [mygamesInitialScreen, selectedTab]
  );

  return (
    <Tab.Navigator
      initialRouteName={
        initialRouteName
          ? initialRouteName
          : skipLogin
          ? hideInternational
            ? MY_GAMES_SCREEN
            : INTERNATIONAL_SCREEN
          : MY_GAMES_SCREEN
      }
      tabBar={renderTabBar}
    >
      {!showLeagueDetailsInHome && (
        <Tab.Screen
          name={HOME_SCREEN}
          component={HomeScreen}
          options={() => ({
            header: ({}) => {
              return <BottomTabbarHeader />;
            },
            tabBarLabel: t("HOME"),
          })}
        />
      )}

      {showLeagueDetailsInHome && (
        <Tab.Screen
          name={HOME_SCREEN}
          component={LeagueTabs}
          options={() => ({
            header: ({}) => {
              return <BottomTabbarHeader />;
            },
            tabBarLabel: t("HOME"),
          })}
        />
      )}

      <Tab.Screen
        name={MY_GAMES_SCREEN}
        component={memoizedMygamesScreen}
        options={({ route }) => ({
          header: ({}) => {
            return <BottomTabbarHeader />;
          },
          tabBarLabel: t("MY_GAMES"),
        })}
      />
      <Tab.Screen
        name={MORE_SCREEN}
        component={HomeScreen}
        options={() => ({
          header: ({}) => {
            return <BottomTabbarHeader />;
          },
        })}
      />

      {!hideInternational && (
        <Tab.Screen
          name={INTERNATIONAL_SCREEN}
          component={InternationalScreen}
          options={() => ({
            header: ({}) => {
              return <BottomTabbarHeader />;
            },
            tabBarLabel: t("INTERNATIONAL"),
          })}
        />
      )}

      {hideInternational && (
        <Tab.Screen
          name={SCORE}
          component={({ navigation }) => (
            <LiveScoringScreen
              navigation={navigation}
              route={{ params: { type: "scoring" } }}
            />
          )}
          options={() => ({
            header: ({}) => {
              return <BottomTabbarHeader />;
            },
            tabBarLabel: t("LIVE_SCORING"),
          })}
        />
      )}

      {hideChat && (
        <Tab.Screen
          name={STREAM}
          component={({ navigation }) => (
            <LiveScoringScreen
              navigation={navigation}
              route={{ params: { type: "streaming" } }}
            />
          )}
          options={() => ({
            header: ({}) => {
              return <BottomTabbarHeader />;
            },
            tabBarLabel: t("LIVE_STREAMING"),
          })}
        />
      )}

      {!hideChat && (
        <Tab.Screen
          name={CHAT_SCREEN}
          component={ChatScreen}
          options={() => ({
            header: ({}) => {
              return selectedConversations?.length > 0 ? (
                <ChatHeader />
              ) : (
                <BottomTabbarHeader
                  showLanguage={false}
                  showSearch={false}
                  showNotification={false}
                />
              );
            },
            tabBarLabel: t("CHAT"),
          })}
        />
      )}
    </Tab.Navigator>
  );
};

export default React.memo(HomeTabs);

export const styles = StyleSheet.create({
  btnCircleUp: {
    bottom: 18,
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
interface StickyAdWrapperProps {
  index: number;
  screenName: string;
}

export const StickyAdWrapper: React.FC<StickyAdWrapperProps> = ({
  index,
  screenName,
}) => {
  const [showAdView, setShowAdView] = useState(true);
  const [isInteractionComplete, setIsInteractionComplete] = useState(false);

  useEffect(() => {
    // Wait for interactions to complete before loading ad
    const interactionPromise = InteractionManager.runAfterInteractions(() => {
      setIsInteractionComplete(true);
    });

    const eventListener = DeviceEventEmitter.addListener(
      "myCustomEvent",
      (data) => {
        console.log("StickyAdWrapper event received:", data);
        setShowAdView(data.adShowStatus);
      }
    );

    return () => {
      interactionPromise.cancel();
      eventListener.remove();
      console.log("StickyAdWrapper eventListener removed");
    };
  }, []);

  // Don't render native ad until interactions are complete
  if (!isInteractionComplete) {
    return (
      <View
        style={{
          height: 50,
          left: 0,
          right: 0,
          bottom: 66,
          position: "absolute",
          backgroundColor: newDesignColors.backgroundColor,
          display: showAdView ? "flex" : "none",
        }}
      />
    );
  }

  return (
    <View
      style={{
        left: 0,
        right: 0,
        bottom: 66,
        position: "absolute",
        backgroundColor: newDesignColors.backgroundColor,
      }}
    >
      <MyNativeView
        style={{
          height: 50,
          display: showAdView ? "flex" : "none",
        }}
        adUnitId={stickyFooterAdUnitId[0].id}
      />
    </View>
  );
};
