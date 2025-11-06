import { NativeModules, Platform } from "react-native";

let StreamNativeModule = {};
let UserDefaultsModule = {};

if (Platform.OS !== "web") {
  StreamNativeModule = NativeModules.StreamNativeModule;
  UserDefaultsModule = NativeModules.UserDefaultsModule;
} else {
  console.warn("Native modules not available on web");
}

const startStreaming = (
  key,
  streamURL,
  applicationName,
  overlayURL,
  resolution,
  youtubePublicUrl,
  localRecordingPath
) => {
  if (Platform.OS === "web") {
    console.warn("startStreaming is not supported on web.");
    return;
  }

  StreamNativeModule.startStreaming(
    key,
    streamURL,
    applicationName,
    overlayURL,
    resolution,
    youtubePublicUrl,
    localRecordingPath
  );
};

export const getAuthTokenFromIonic = async () => {
  if (Platform.OS === "web") {
    console.warn("getAuthTokenFromIonic is not supported on web.");
    return undefined;
  }

  try {
    const allValues = await UserDefaultsModule.getAllValues();

    return allValues["CapacitorStorage.X-Auth-Token"];
  } catch (error) {
    console.error("Error:", error);
    return undefined;
  }
};

export default {
  startStreaming,
};
