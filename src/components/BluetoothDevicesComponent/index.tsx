import React, { useEffect, useMemo, useState } from "react";

import { Platform } from "react-native";
import { useSelector } from "react-redux";
import { IdValue } from "../../interfaces/ScoringInterface";
import {
  getBluetoothDevices,
  getSelectedFixtureDetails,
  getShowDevicesModal,
} from "../../store/selector";
import { setShowDevicesModal } from "../../store/slices/bluetoothSlice";
import { setBluetoothError } from "../../store/slices/blutoothErrorSlice";
import { dispatch } from "../../store/store";
import { setBluetoothData } from "../../utils/common";
import { triggerForceUpdate } from "../../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import { rcc } from "../../utils/perf-improvement/useRenderCounter";
import { useBluetoothReconnect } from "../../hooks/useBluetoothReconnect";
import { getStoredValueForKey } from "../../utils/LocalStorage";
import { BgLoader } from "../BgLoader";
import { SelectModalComponent } from "../SelectModalComponent";
import { BluetoothDevicesList } from "../BluetoothDevicesList";

let BluetoothClassic: any = null;
let BluetoothDevice: any = null;

if (Platform.OS === "android") {
  try {
    BluetoothClassic = require("react-native-bluetooth-classic").default;
    BluetoothDevice =
      require("react-native-bluetooth-classic/src").BluetoothDevice;
  } catch (error) {
    console.warn("Bluetooth Classic not available:", error);
  }
}

export const BluetoothDevicesComponent = () => {
  const devices = useSelector(getBluetoothDevices);
  const showDevicesModal = useSelector(getShowDevicesModal);

  const selectedFixtureDetails = useSelector(getSelectedFixtureDetails);

  const [loading, setLoading] = useState(false);
  const [allDevices, setAllDevices] = useState<any[]>([]);

  useBluetoothReconnect({
    maxRetries: 5,
    retryDelay: 3000,
    enabled: true,
  });

  // Fetch saved devices and discovered devices
  useEffect(() => {
    const fetchAllDevices = async () => {
      try {
        if (Platform.OS !== "android" || !BluetoothClassic) return;

        // Get bonded devices (saved devices)
        const bondedDevices = await BluetoothClassic.getBondedDevices();
        const storedAddress = getStoredValueForKey("blutoothAddress");

        // Map bonded devices
        const savedDevices = bondedDevices.map((device: any) => ({
          id: device.address,
          value:
            device.address === storedAddress
              ? `${device.name} (Last Connected)`
              : device.name,
          isLastConnected: device.address === storedAddress,
          section: "saved",
          deviceType: "bonded",
        }));

        // Get discovered devices (from Redux state)
        const discoveredDevices =
          devices
            ?.filter((device: any) => device.type === "CLASSIC")
            ?.map((device: any) => ({
              id: device.address,
              value: device.name,
              isLastConnected: false,
              section: "discovered",
              deviceType: "discovered",
            })) || [];

        // Combine saved devices first, then discovered devices
        // Remove duplicates (discovered devices that are already saved)
        const deviceMap = new Map();

        // Add saved devices first
        savedDevices.forEach((device: any) => {
          deviceMap.set(device.id, device);
        });

        // Add discovered devices (don't overwrite saved devices)
        discoveredDevices.forEach((device: any) => {
          if (!deviceMap.has(device.id)) {
            deviceMap.set(device.id, device);
          }
        });

        // Convert to array and sort (last connected first)
        const allDevicesArray = Array.from(deviceMap.values()).sort(
          (a: any, b: any) => {
            if (a?.isLastConnected) return -1;
            if (b?.isLastConnected) return 1;
            return 0;
          }
        );

        setAllDevices(allDevicesArray);
      } catch (error) {
        console.error("Error fetching Bluetooth devices:", error);
        // Fallback to discovered devices only
        const discoveredDevices =
          devices
            ?.filter((device: any) => device.type === "CLASSIC")
            ?.map((device: any) => ({
              id: device.address,
              value: device.name,
              isLastConnected: false,
              section: "discovered",
              deviceType: "discovered",
            })) || [];
        setAllDevices(discoveredDevices);
      }
    };

    if (showDevicesModal) {
      fetchAllDevices();
    }
  }, [devices, showDevicesModal]);

  const devicesData = useMemo(() => allDevices, [allDevices]);

  const onCloseHandler = () => {
    dispatch(setShowDevicesModal(false));
  };

  const onClickOkHandler = async (device: IdValue) => {
    setLoading(true);
    dispatch(setShowDevicesModal(false));

    const address = device.id as string;
    const name = device.value as string;

    try {
      const isConnected = await BluetoothClassic.isDeviceConnected(address);
      if (!isConnected) {
        await BluetoothClassic.connectToDevice(address);
      }

      const isConnected1 = await BluetoothClassic.isDeviceConnected(address);

      if (isConnected1) {
        setBluetoothData({
          matchId: selectedFixtureDetails?.matchId,
          storedAddress: address,
          device: { address, name } as any,
        });

        triggerForceUpdate([rcc.scoring.actionsScreen]);
      }
    } catch (error) {
      dispatch(
        setBluetoothError({
          show: true,
          error: `Error connecting to ${name}. Try reconnecting.`,
        })
      );
      console.error(`Error connecting to ${name}:`, error);
      return;
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <BgLoader />}
      <SelectModalComponent
        data={devicesData}
        showModal={showDevicesModal}
        onClose={onCloseHandler}
        onClickCancel={onCloseHandler}
        onClickOk={onClickOkHandler}
        headerTitle="Select Device"
        customListComponent={
          <BluetoothDevicesList
            data={devicesData}
            onSelect={onClickOkHandler}
            selectedValue={undefined}
          />
        }
      />
    </>
  );
};
