import { View } from "@gluestack-ui/themed";
import React, { useEffect, useMemo, useState } from "react";
import {
  DeviceEventEmitter,
  InteractionManager,
  Platform,
  StyleProp,
  ViewStyle,
} from "react-native";
import MyNativeView, {
  InlineAdNativeView,
} from "../../NativeModule/MyNativeView";
import { associationName, customClubId } from "../../utils/customAppUtils";

interface AdBannerProps {
  adUnitId: string;
  style?: StyleProp<ViewStyle>;
  type?: "banner" | "inlineAdaptive";
}

export const AdBanner: React.FC<AdBannerProps> = ({
  adUnitId,
  style,
  type = "banner",
}) => {
  const [showAdView, setShowAdView] = useState(true);
  const [isInteractionComplete, setIsInteractionComplete] = useState(false);

  useEffect(() => {
    // Wait for interactions to complete before loading ad
    const interactionPromise = InteractionManager.runAfterInteractions(() => {
      setIsInteractionComplete(true);
    });

    const eventListener = DeviceEventEmitter.addListener(
      "myCustomEvent",
      (data) => {
        console.log("myCustomEvent Received custom event with data:", data);
        console.log("myCustomEventVal", data.adShowStatus);
        setShowAdView(data.adShowStatus);
      }
    );

    return () => {
      interactionPromise.cancel();
      eventListener.remove();
      console.log("eventListener removed");
    };
  }, []);

  // Don't render the native ad view until interactions are complete
  if (!isInteractionComplete) {
    return (
      <View
        style={[
          {
            minHeight: 50,
            display: showAdView ? "flex" : "none",
          },
          style,
        ]}
      />
    );
  }

  return (
    <View>
      <MyNativeView
        style={[
          {
            minHeight: 50,
            display: showAdView ? "flex" : "none",
          },
          style,
        ]}
        adUnitId={adUnitId}
        adType={type}
      />
    </View>
  );
};

export const InlineAdBanner: React.FC<AdBannerProps> = ({
  adUnitId,
  style,
}) => {
  const [showAdView, setShowAdView] = useState(true);
  const [isInteractionComplete, setIsInteractionComplete] = useState(false);

  const isCustomApp = useMemo(() => customClubId > 0 || associationName, []);

  useEffect(() => {
    const interactionPromise = InteractionManager.runAfterInteractions(() => {
      setIsInteractionComplete(true);
    });

    const eventListener = DeviceEventEmitter.addListener(
      "myCustomEvent",
      (data) => {
        console.log("myCustomEvent Received custom event with data:", data);
        console.log("myCustomEventVal", data.adShowStatus);
        setShowAdView(data.adShowStatus);
      }
    );

    return () => {
      interactionPromise.cancel();
      eventListener.remove();
      console.log("eventListener removed");
    };
  }, []);

  const adHeight = isCustomApp ? 0 : 320;

  // Show placeholder until interactions complete
  if (!isInteractionComplete) {
    return <View height={adHeight} />;
  }

  return (
    <View height={isCustomApp || Platform.OS === "web" ? 0 : 320}>
      <InlineAdNativeView
        style={[
          {
            height: isCustomApp || Platform.OS === "web" ? 0 : 320,
            // minHeight: 300,
            display: showAdView ? "flex" : "none",
          },
          style,
        ]}
        adUnitId={adUnitId}
      />
    </View>
  );
};
