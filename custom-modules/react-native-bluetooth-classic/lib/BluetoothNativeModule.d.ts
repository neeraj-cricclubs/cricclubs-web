import type { TurboModule } from "react-native";
import BluetoothNativeDevice from "./BluetoothNativeDevice";
/**
 * Add TurboModule inheritance here 👇
 */
export default interface BluetoothNativeModule extends TurboModule {
    openBluetoothSettings(): void;
    isBluetoothAvailable(): Promise<boolean>;
    isBluetoothEnabled(): Promise<boolean>;
    getBondedDevices(): Promise<BluetoothNativeDevice[]>;
    getConnectedDevices(): Promise<BluetoothNativeDevice[]>;
    connectToDevice<T extends StandardOptions>(address: string, properties?: T): Promise<BluetoothNativeDevice>;
    disconnectFromDevice(address: string): Promise<boolean>;
    isDeviceConnected(address: string): Promise<boolean>;
    getConnectedDevice(address: string): Promise<BluetoothNativeDevice>;
    availableFromDevice(address: string): Promise<number>;
    readFromDevice(address: string): Promise<string>;
    clearFromDevice(address: string): Promise<boolean>;
    writeToDevice(address: string, data: string): Promise<boolean>;
    requestBluetoothEnabled(): Promise<boolean>;
    setBluetoothAdapterName(name: string): Promise<boolean>;
    accept<T extends StandardOptions>(properties: T): Promise<BluetoothNativeDevice>;
    cancelAccept(): Promise<boolean>;
    startDiscovery(): Promise<BluetoothNativeDevice[]>;
    cancelDiscovery(): Promise<boolean>;
    pairDevice(address: string): Promise<BluetoothNativeDevice>;
    unpairDevice(address: string): Promise<boolean>;
    addListener(eventType: string): void;
    removeListener(eventType: string): void;
    removeAllListeners(eventType: string): void;
}
/**
 * Type for connection options.
 */
export interface StandardOptions {
    connectorType?: string;
    acceptorType?: string;
    connectionType?: string;
    delimiter?: string;
    charset?: string | number;
    readTimeout?: number;
    readSize?: number;
    secureSocket?: boolean;
    serviceName?: string;
}
