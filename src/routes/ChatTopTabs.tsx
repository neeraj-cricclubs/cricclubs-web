import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import React from "react";
import { DocsScreen } from "../screens/Chat/MediaLinkDocsScreen/Tabs/DocsScreen";
import { LinksScreen } from "../screens/Chat/MediaLinkDocsScreen/Tabs/LinksScreen";
import { MediaScreen } from "../screens/Chat/MediaLinkDocsScreen/Tabs/MediaScreen";
import { newDesignColors } from "../styles/colors";

export type ChatTopTabsParamList = {
  Media: undefined;
  Links: undefined;
  Docs: undefined;
};

const Tab = createMaterialTopTabNavigator<ChatTopTabsParamList>();

export const ChatTopTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarIndicatorStyle: {
          backgroundColor: newDesignColors.primaryColor,
        },
      }}
      // tabBar={props => <MyTabBar {...props} />}
    >
      <Tab.Screen name={"Media"} component={MediaScreen} />
      <Tab.Screen name={"Docs"} component={DocsScreen} />
      <Tab.Screen name={"Links"} component={LinksScreen} />
    </Tab.Navigator>
  );
};
