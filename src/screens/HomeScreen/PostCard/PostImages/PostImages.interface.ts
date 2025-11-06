import { Post } from "../../HomeScreen.interface";

export interface PostImagesProps {
  postData?: Post;
  onPressComment?: () => void;
  onSuccess?: () => void;
}

export interface RenderPostImagesProps {
  item: string;
  index: number;
}
