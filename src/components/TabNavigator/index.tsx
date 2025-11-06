import { Box, Text, View } from "@gluestack-ui/themed";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import React from "react";
import { StyleSheet, TouchableOpacity } from "react-native";
import { newDesignColors } from "../../styles/colors";
import {
  MyTabBarComponentProps,
  TabNavigatorProps,
} from "./TabNavigator.interfaces";

export const Tab = createMaterialTopTabNavigator();

export const TabNavigator = ({
  children,
  tabBarItemStyle = {},
  initialRouteName,
  teamOneName,
  teamTwoName,
}: TabNavigatorProps) => {
  return (
    <Tab.Navigator
      tabBar={(props) => (
        <MyTabBar
          render={undefined}
          teamOneName={teamOneName}
          teamTwoName={teamTwoName}
          {...props}
        />
      )}
      screenOptions={{ lazy: true }}
      // screenOptions={{
      //   tabBarScrollEnabled: true, // Enable scrolling for many tabs
      //   tabBarPressOpacity: 2, // Adjust tap feedback
      //   tabBarStyle: {
      //     backgroundColor: newDesignColors.red, // Set tab bar background
      //     elevation: 4, // Add shadow for Android
      //     shadowOpacity: 0.1, // iOS shadow
      //     borderBottomWidth: 1,
      //     borderBottomColor: newDesignColors.borderColor, // Border color
      //     height: 50, // Adjust tab bar height
      //   },
      //   tabBarLabelStyle: {
      //     fontSize: 14, // Adjust font size
      //     fontWeight: "bold", // Bold text
      //     textTransform: "capitalize", // Keep text capitalized
      //   },
      //   tabBarActiveTintColor: newDesignColors.activeTextColor, // Color for active tab
      //   tabBarInactiveTintColor: newDesignColors.inactiveTextColor, // Color for inactive tab
      //   tabBarIndicatorStyle: {
      //     backgroundColor: newDesignColors.primaryColor, // Change indicator color
      //     height: 4, // Adjust thickness
      //     borderRadius: 2, // Make it rounded
      //   },
      // }}
      initialRouteName={initialRouteName}
      removeClippedSubviews={true}
    >
      {children}
    </Tab.Navigator>
  );
};
export const MyTabBar = ({
  state,
  descriptors,
  navigation,
  position,
  render,
  teamOneName,
  teamTwoName,
}: MyTabBarComponentProps) => {
  return (
    <View
      style={{
        // marginTop: 19,
        flexDirection: "row",
        backgroundColor: newDesignColors.white,
        // height: 40,
      }}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            // The `merge: true` option makes sure that the params inside the tab screen are preserved
            navigation.navigate({ name: route.name, merge: true });
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: "tabLongPress",
            target: route.key,
          });
        };

        return (
          <Box
            key={index}
            flex={1}
            // variant={isFocused ? "gradientCard1" : null}
            // paddingY={"9px"}
            // alignItems={"center"}
            // justifyContent={"center"}
            borderBottomWidth={isFocused ? 2 : 0}
            borderColor={newDesignColors.primaryColor}
            py={10}
          >
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
            >
              <Text variant={"mediumTextBlack"} style={{ textAlign: "center" }}>
                {label === "TeamOne" ? teamOneName : teamTwoName}
              </Text>
            </TouchableOpacity>
          </Box>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 12, justifyContent: "center", flexDirection: "row" },
});
