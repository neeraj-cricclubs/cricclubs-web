import { PollOption, Post } from "../../HomeScreen.interface";

export interface PollContentProps {
  postData: Post;
  showVoting: boolean;
  onPressPollOption?: () => void;
}

export interface RenderPollOptionsProps {
  item: PollOption;
  index: number;
}
