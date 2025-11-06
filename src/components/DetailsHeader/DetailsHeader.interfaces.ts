import { ReactNode } from "react";
import { ViewStyle } from "react-native";

export type UploadType = "logo" | "backGround";

export interface EditIconProps {
  onPress: () => void;
  style?: ViewStyle;
  height?: number;
  width?: number;
}

export interface DetailsHeaderProps {
  title?: string;
  type: "league" | "series" | "team" | "player";
  backGroundImagePath?: string;
  logoFilePath?: string;
  render?: ReactNode;
  isFollowing?: boolean;
  renderEditFlag?: boolean;
  seriesId?: number;
  teamId?: number;
  playerId?: number;
  userId?: number;
  getLoading?: (loading: boolean) => void;
  renderNextToFollowButton?: ReactNode;
}
export interface UploadImageHandlerProps {
  type: UploadType;
}
