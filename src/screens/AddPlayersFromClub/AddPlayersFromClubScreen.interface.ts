import { RouteProp } from "@react-navigation/native";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { AppStackParamList } from "../../routes/AppStack";

export interface AddPlayersFromClubScreenRouteProps {
  type?: "match creation" | "scoring";
}

export interface AddPlayersFromClubScreenProps<
  T extends keyof AppStackParamList
> extends StackParamsList<T> {
  route: RouteProp<{ params: AddPlayersFromClubScreenRouteProps }, "params">;
}
