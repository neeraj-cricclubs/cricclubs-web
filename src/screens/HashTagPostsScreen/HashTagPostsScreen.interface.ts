import { RouteProp } from "@react-navigation/native";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { AppStackParamList } from "../../routes/AppStack";

export interface HashTagPostsScreenRouteProps {
  hashTag: string;
}

export interface HashTagPostsScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<{ params: HashTagPostsScreenRouteProps }, "params">;
}
