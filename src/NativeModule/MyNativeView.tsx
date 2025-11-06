import React from "react";
import {
  ColorValue,
  NativeSyntheticEvent,
  Platform,
  requireNativeComponent,
  StyleProp,
  ViewProps,
  ViewStyle,
} from "react-native";
import { associationName, customClubId } from "../utils/customAppUtils";

export interface MyViewNativeEvent {
  dataFromNative: string;
}

type OnPressEvent = (data: NativeSyntheticEvent<MyViewNativeEvent>) => void;

interface MyViewProps extends ViewProps {
  color?: ColorValue;
  adUnitId?: string;
  onPressEvent?: OnPressEvent;
  style?: StyleProp<ViewStyle>;
  adType?: "banner" | "inlineAdaptive";
}

const isCustomApp = customClubId > 0 || associationName;

const MyNativeView =
  isCustomApp || Platform.OS === "web"
    ? () => <></>
    : React.memo(requireNativeComponent<MyViewProps>("MyView"));

export const InlineAdNativeView =
  isCustomApp || Platform.OS === "web"
    ? () => <></>
    : React.memo(requireNativeComponent<MyViewProps>("InLineBannerAd"));

export default MyNativeView;
