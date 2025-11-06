import { StackNavigationProp } from "@react-navigation/stack";
import { AppStackParamList } from "../routes/AppStack";
import { PlayerSelectionTabParamList } from "../routes/PlayerSelectionTopTabs";
import { MaterialTopTabNavigationProp } from "@react-navigation/material-top-tabs";
import { MyGamesTabParamList } from "../screens/MyGamesScreen";

export interface StackParamsList<T extends keyof AppStackParamList> {
  navigation: StackNavigationProp<AppStackParamList, T>;
}

export interface PlayerSelectionTopTabsParamsList<
  T extends keyof PlayerSelectionTabParamList
> {
  // navigation: MaterialTopTabNavigationProp<PlayerSelectionTabParamList, T>;
}

export interface LeaguesTabParamsList<T extends keyof MyGamesTabParamList> {
  navigation?: MaterialTopTabNavigationProp<MyGamesTabParamList, T>;
}
