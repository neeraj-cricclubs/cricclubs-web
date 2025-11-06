import { RouteProp } from "@react-navigation/native";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { AppStackParamList } from "../../routes/AppStack";

export interface ManagePollScreenRouteProps {
  mode: "Add" | "Edit";
  pollId?: number;
  onSuccess?: () => void;
  onSuccessCallBack?: () => void;
}

export interface ManagePollScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<{ params: ManagePollScreenRouteProps }, "params">;
}

export interface FormValues {
  title: string;
  pollDesc: string;
  imageUrls: string[];
  options: string[];
}
