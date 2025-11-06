import { TCarouselProps } from "react-native-reanimated-carousel";

export interface ReAnimatedCarouselProps extends TCarouselProps {
  type: "animated" | "default";
}
