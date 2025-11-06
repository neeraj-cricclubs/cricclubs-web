import { TurboModuleRegistry } from "react-native";
import BluetoothDevice from "./BluetoothDevice";
import BluetoothError from "./BluetoothError";
import {
  BluetoothEvent,
  BluetoothDeviceEvent,
  BluetoothDeviceReadEvent,
  BluetoothEventListener,
  BluetoothEventSubscription,
  BluetoothEventType,
} from "./BluetoothEvent";
import BluetoothModule from "./BluetoothModule";
import BluetoothNativeDevice from "./BluetoothNativeDevice";

import type BluetoothNativeModuleType from "./BluetoothNativeModule";
import type { StandardOptions } from "./BluetoothNativeModule";

const NativeBluetoothModule =
  TurboModuleRegistry.getEnforcing<BluetoothNativeModuleType>(
    "RNBluetoothClassic"
  );

export default new BluetoothModule(NativeBluetoothModule);

export type {
  BluetoothDevice,
  BluetoothError,
  BluetoothEvent,
  BluetoothDeviceEvent,
  BluetoothDeviceReadEvent,
  BluetoothEventListener,
  BluetoothEventSubscription,
  BluetoothEventType,
  BluetoothNativeDevice,
  BluetoothNativeModuleType as BluetoothNativeModule,
  StandardOptions,
};
