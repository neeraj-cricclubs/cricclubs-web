import { Box, Text, View } from "@gluestack-ui/themed";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import React, { useEffect } from "react";
import { TouchableOpacity } from "react-native";
import { AddRemoveTeamOnePlayersScreen } from "../screens/AddRemoveTeamOnePlayersScreen";
import { AddRemoveTeamTwoPlayersScreen } from "../screens/AddRemoveTeamTwoPlayersScreen";
import { PlayerSelectionTeamOneScreen } from "../screens/PlayerSelectionTeamOneScreen";
import { PlayerSelectionTeamTwoScreen } from "../screens/PlayerSelectionTeamTwoScreen";
import {
  setTeam1Captain,
  setTeam1NewPlayersList,
  setTeam1PlayingEleven,
  setTeam1WicketKeeper,
  setTeam2Captain,
  setTeam2NewPlayersList,
  setTeam2PlayingEleven,
  setTeam2WicketKeeper,
} from "../store/slices/createMatchSlice";
import { dispatch } from "../store/store";
import { newDesignColors } from "../styles/colors";

export type PlayerSelectionTabParamList = {
  TeamOne: undefined;
  TeamTwo: undefined;
};

interface PlayerSelectionTopTabProps {
  type?: string;
  teamOneName: string;
  teamTwoName: string;
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
}

const Tab = createMaterialTopTabNavigator<PlayerSelectionTabParamList>();

export const MyTabBar = ({
  state,
  descriptors,
  navigation,
  position,
  teamOneName,
  teamTwoName,
}) => {
  return (
    <View>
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
                <Text
                  variant={"mediumTextBlack"}
                  style={{ textAlign: "center" }}
                >
                  {label === "TeamOne" ? teamOneName : teamTwoName}
                </Text>
              </TouchableOpacity>
            </Box>
          );
        })}
      </View>
    </View>
  );
};

export const PlayerSelectionTopTabs = ({
  type,
  teamOneName,
  teamTwoName,
  isLoading,
  setIsLoading,
}: PlayerSelectionTopTabProps) => {
  useEffect(() => {
    return () => {
      dispatch(setTeam1Captain(null));
      dispatch(setTeam2Captain(null));
      dispatch(setTeam1PlayingEleven([]));
      dispatch(setTeam2PlayingEleven([]));
      dispatch(setTeam1NewPlayersList([]));
      dispatch(setTeam2NewPlayersList([]));
      dispatch(setTeam1WicketKeeper(null));
      dispatch(setTeam2WicketKeeper(null));
    };
  }, []);

  return (
    <Tab.Navigator
      tabBar={(props) => (
        <MyTabBar {...{ ...props, teamOneName, teamTwoName }} />
      )}
    >
      <Tab.Screen
        name={"TeamOne"}
        // component={
        //   type === "add/RemovePlayers"
        //     ? AddRemoveTeamOnePlayersScreen
        //     : PlayerSelectionTeamOneScreen
        // }
        options={{ lazy: true }}
      >
        {() =>
          type === "add/RemovePlayers" ? (
            <AddRemoveTeamOnePlayersScreen
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          ) : (
            <PlayerSelectionTeamOneScreen />
          )
        }
      </Tab.Screen>
      <Tab.Screen
        name={"TeamTwo"}
        // component={
        //   type === "add/RemovePlayers"
        //     ? AddRemoveTeamTwoPlayersScreen
        //     : PlayerSelectionTeamTwoScreen
        // }
        options={{ lazy: true }}
      >
        {() =>
          type === "add/RemovePlayers" ? (
            <AddRemoveTeamTwoPlayersScreen
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          ) : (
            <PlayerSelectionTeamTwoScreen />
          )
        }
      </Tab.Screen>
    </Tab.Navigator>
  );
};
