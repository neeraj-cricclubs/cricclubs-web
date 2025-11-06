import { FlashListProps } from "@shopify/flash-list";
import { ReactNode } from "react";
import { ViewStyle } from "react-native";

export interface FixtureCardAnimatedScrollViewProps {
  children?: ReactNode;
  scrollViewStyle?: ViewStyle;
  onRefreshHandler?: () => void;
  renderType?: "scrollView" | "flashList";
  flashListProps?: FlashListProps<{}>;
}
