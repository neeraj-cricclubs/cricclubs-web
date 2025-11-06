import { ScoreCardSummaryProps } from "../../../interfaces/ScoreCardInterface";
import { Post } from "../HomeScreen.interface";

export interface PostCardProps {
  postData: Post;
  onSuccess: () => void;
  onPressComment?: () => void;
  matchSummary: any;
  onPressPollOption?: () => void;
}

export interface RenderPostImagesProps {
  item: string;
  index: number;
}
