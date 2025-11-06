import { Platform } from "react-native";

let storage: {
  set: (key: string, value: string) => void;
  get: (key: string) => string | null;
};

if (Platform.OS === "web") {
  // Use localStorage for web
  storage = {
    set: (key, value) => localStorage.setItem(key, value),
    get: (key) => localStorage.getItem(key),
  };
} else {
  // Use MMKV for native
  const { MMKV } = require("react-native-mmkv-storage");
  const MMKVInstance = new MMKV.Loader().initialize();

  storage = {
    set: (key, value) => MMKVInstance.setString(key, value),
    get: (key) => MMKVInstance.getString(key),
  };
}

// Save a value
export const storeValueForKey = (key: string, value?: string) => {
  if (value) {
    storage.set(key, value);
  } else {
    storage.set(key, "");
  }
};

// Retrieve a value
export const getStoredValueForKey = (key: string) => {
  const value = storage.get(key);
  if (value) {
    try {
      return JSON.parse(value);
    } catch (e) {
      return value;
    }
  }
  return null;
};

export const removeStoredValue = (key: string) => {
  storage?.removeItem(key);
};
