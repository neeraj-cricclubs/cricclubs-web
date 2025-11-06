import { ReactNode } from "react";
import { Post } from "../../HomeScreen.interface";

export interface PostActionBarProps {
  postData: Post;
  onPressComment?: () => void;
}

export interface ActionItemProps {
  text: string;
  icon: ReactNode;
  onPress: () => void;
  skipLogin?: boolean;
}
