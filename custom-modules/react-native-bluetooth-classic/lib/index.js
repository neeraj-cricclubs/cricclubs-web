import { TurboModuleRegistry } from "react-native";
import BluetoothModule from "./BluetoothModule";
const NativeBluetoothModule = TurboModuleRegistry.getEnforcing("RNBluetoothClassic");
export default new BluetoothModule(NativeBluetoothModule);
