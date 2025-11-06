import { Post } from "../../HomeScreen.interface";

export interface PostHeaderProps {
  postData: Post;
  onSuccess: () => void;
}
