import { View } from "@gluestack-ui/themed";
import html2canvas from "html2canvas"; // used only on web
import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Alert, Linking, Platform } from "react-native";
import { check, PERMISSIONS, request, RESULTS } from "react-native-permissions";
import Share from "react-native-share";
import ViewShot from "react-native-view-shot";
import { newDesignColors } from "../../styles/colors";
import { ViewShotComponentProps } from "./ViewShotComponent.interface";

export const ViewShotComponent = forwardRef(
  ({ title, message, children, style }: ViewShotComponentProps, ref) => {
    const viewShotRef = useRef<any>();
    const webRef = useRef<HTMLDivElement>(null); // web-only ref
    const [isLoading, setIsLoading] = useState(false);

    const requestStoragePermission = async () => {
      if (Platform.OS === "web") return true;

      setIsLoading(true);

      let permission =
        Platform.OS === "android" && Platform.Version >= 30
          ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
          : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;

      if (Platform.OS === "ios") {
        permission = PERMISSIONS.IOS.PHOTO_LIBRARY;
      }

      const status = await check(permission);

      if (status === RESULTS.GRANTED) {
        setIsLoading(false);
        return true;
      }

      if (status === RESULTS.DENIED) {
        const newStatus = await request(permission);
        setIsLoading(false);
        return newStatus === RESULTS.GRANTED;
      }

      if (status === RESULTS.BLOCKED) {
        setIsLoading(false);
        Alert.alert(
          "Permission Required",
          "Storage access has been blocked. Please enable it in settings.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ]
        );
        return false;
      }

      setIsLoading(false);
      return true;
    };

    useImperativeHandle(
      ref,
      () => ({
        captureHandler: async () => {
          const hasPermission = await requestStoragePermission();
          if (!hasPermission) return;

          if (Platform.OS === "web") {
            if (!webRef.current) return;
            html2canvas(webRef.current).then((canvas) => {
              const dataUrl = canvas.toDataURL("image/png");
              const link = document.createElement("a");
              link.href = dataUrl;
              link.download = `${title || "image"}.png`;
              link.click();
            });
          } else {
            viewShotRef.current
              ?.capture()
              .then((uri: string) => {
                Share.open({
                  url: Platform.OS === "android" ? `file://${uri}` : uri,
                  title: "Share Image",
                  message,
                  type: "image/jpeg",
                })
                  .then((res) => console.log("Share response:", res))
                  .catch((err) => console.log("Share error:", err));
              })
              .catch((err: string) => console.log("Capture error:", err));
          }
        },
      }),
      []
    );

    return Platform.OS === "web" ? (
      <View
        ref={webRef}
        style={{ backgroundColor: newDesignColors.white, ...style }}
      >
        {children}
      </View>
    ) : (
      <ViewShot
        ref={viewShotRef}
        options={{
          fileName: title,
          format: "png",
          quality: 0.9,
        }}
        style={{ backgroundColor: newDesignColors.white, ...style }}
      >
        {children}
      </ViewShot>
    );
  }
);
