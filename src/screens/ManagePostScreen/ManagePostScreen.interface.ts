import { RouteProp } from "@react-navigation/native";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { AppStackParamList } from "../../routes/AppStack";

export interface ManagePostScreenRouteProps {
  post?: string;
  postId?: string;
  clubId?: string;
  matchId?: string;
  mode: "Add" | "Edit";
  onSuccess?: () => void;
  onSuccessCallBack?: (data: any) => void;
}

export interface ManagePostScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<{ params: ManagePostScreenRouteProps }, "params">;
}

export interface FormValues {
  content: string;
  imageUrl: string[];
  shareWith?: string;
}
