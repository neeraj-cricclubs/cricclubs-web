import React from "react";
import { HomeScreen } from "../HomeScreen";
import { HashTagPostsScreenProps } from "./HashTagPostsScreen.interface";

export const HashTagPostsScreen = ({
  navigation,
  route,
}: HashTagPostsScreenProps<"HashTagPostsScreen">) => {
  return <HomeScreen navigation={navigation} route={route} />;
};
