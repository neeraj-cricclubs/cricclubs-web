import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import { getActionsData } from "../store/selector";
import { setBluetoothError } from "../store/slices/blutoothErrorSlice";
import { dispatch } from "../store/store";
import { clearBluetoothData, setBluetoothData } from "../utils/common";
import { getStoredValueForKey } from "../utils/LocalStorage";

let BluetoothClassic: any = null;

if (Platform.OS === "android") {
  try {
    BluetoothClassic = require("react-native-bluetooth-classic").default;
  } catch (error) {
    console.warn("Bluetooth Classic not available:", error);
  }
}

interface ReconnectConfig {
  maxRetries?: number;
  retryDelay?: number;
  enabled?: boolean;
}

export const useBluetoothReconnect = (config: ReconnectConfig = {}) => {
  const { maxRetries = 5, retryDelay = 3000, enabled = true } = config;
  const actionsData = useSelector(getActionsData);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isReconnectingRef = useRef(false);
  const lastMatchIdRef = useRef<string | number | null>(null);

  const attemptReconnect = async () => {
    if (isReconnectingRef.current) return;

    const storedAddress = getStoredValueForKey("blutoothAddress");
    const matchId = actionsData?.matchId;

    if (!storedAddress || !matchId) {
      console.log("No stored Bluetooth address or match ID found");
      return;
    }

    isReconnectingRef.current = true;

    try {
      console.log(
        `Attempting to reconnect to Bluetooth device (attempt ${
          reconnectAttemptsRef.current + 1
        }/${maxRetries})`
      );

      const isConnected = await BluetoothClassic.isDeviceConnected(
        storedAddress
      );
      if (isConnected) {
        console.log("Device is already connected");
        reconnectAttemptsRef.current = 0;
        isReconnectingRef.current = false;
        return;
      }

      await BluetoothClassic.connectToDevice(storedAddress);

      const isNowConnected = await BluetoothClassic.isDeviceConnected(
        storedAddress
      );
      if (isNowConnected) {
        const devices = await BluetoothClassic.getBondedDevices();
        const device = devices.find((d: any) => d.address === storedAddress);

        if (device) {
          setBluetoothData({
            matchId: Number(matchId),
            storedAddress,
            device,
          });
        }

        reconnectAttemptsRef.current = 0;
        isReconnectingRef.current = false;
      } else {
        throw new Error("Connection verification failed");
      }
    } catch (error) {
      reconnectAttemptsRef.current++;

      if (reconnectAttemptsRef.current >= maxRetries) {
        clearBluetoothData(Number(matchId));
        dispatch(
          setBluetoothError({
            show: true,
            error:
              "Failed to reconnect to Bluetooth device. Please reconnect manually.",
          })
        );
        reconnectAttemptsRef.current = 0;
        isReconnectingRef.current = false;
      } else {
        const nextDelay =
          retryDelay * Math.pow(2, reconnectAttemptsRef.current - 1);
        reconnectTimeoutRef.current = setTimeout(() => {
          isReconnectingRef.current = false;
          attemptReconnect();
        }, nextDelay);
      }
    }
  };

  useEffect(() => {
    if (!enabled || Platform.OS !== "android" || !BluetoothClassic) {
      return;
    }

    // Only set up listener if match ID has changed
    if (actionsData?.matchId === lastMatchIdRef.current) {
      return;
    }

    lastMatchIdRef.current = actionsData?.matchId;

    let disconnectSubscription: any = null;

    const setupDisconnectListener = async () => {
      try {
        disconnectSubscription = BluetoothClassic.onDeviceDisconnected(
          (event: any) => {
            console.log("Bluetooth device disconnected event received");
            reconnectAttemptsRef.current = 0;
            attemptReconnect();
          }
        );

        console.log("Bluetooth disconnect listener set up successfully");
      } catch (error) {
        console.error("Failed to set up Bluetooth disconnect listener:", error);
      }
    };

    setupDisconnectListener();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (disconnectSubscription) {
        disconnectSubscription.remove();
      }
    };
  }, [enabled, actionsData?.matchId]);

  return {
    attemptReconnect,
    reconnectAttempts: reconnectAttemptsRef.current,
  };
};
