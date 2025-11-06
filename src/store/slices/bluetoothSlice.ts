import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import { Platform } from "react-native";

let BluetoothDevice: any = null;

if (Platform.OS === "android") {
  try {
    BluetoothDevice =
      require("react-native-bluetooth-classic/src").BluetoothDevice;
  } catch (error) {
    console.warn("Bluetooth Classic not available:", error);
  }
}

interface InitialValues {
  devices: BluetoothDevice[];
  showDevicesModal?: boolean;
}

const initialValues: InitialValues = {
  devices: [],
  showDevicesModal: false,
};

export const bluetoothSlice = createSlice({
  name: "bluetoothSlice",
  initialState: initialValues,

  reducers: {
    setBluetoothDevices: (
      state,
      action: PayloadAction<{ devices: BluetoothDevice[] }>
    ) => {
      set(state, "devices", action.payload?.devices);
    },
    setShowDevicesModal: (state, action: PayloadAction<boolean>) => {
      set(state, "showDevicesModal", action.payload);
    },
  },
});

export const { setBluetoothDevices, setShowDevicesModal } =
  bluetoothSlice.actions;

export default bluetoothSlice.reducer;
