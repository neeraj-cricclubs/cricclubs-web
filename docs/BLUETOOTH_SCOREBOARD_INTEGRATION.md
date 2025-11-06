# Bluetooth Scoreboard Integration

This document provides a comprehensive guide to the Bluetooth scoreboard integration in the CricClubs mobile application. The integration allows real-time score updates to be sent to external Bluetooth-enabled scoreboards.

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Components](#components)
4. [Setup and Configuration](#setup-and-configuration)
5. [Usage](#usage)
6. [Error Handling](#error-handling)
7. [Limitations](#limitations)

## Overview

The Bluetooth scoreboard integration enables the CricClubs mobile app to connect with external Bluetooth scoreboards and send real-time match updates. The implementation supports two different Bluetooth technologies:

1. **Bluetooth Classic**: Uses a forked version of the `react-native-bluetooth-classic` library.
2. **Bluetooth Low Energy (BLE)**: Uses `react-native-ble-plx` package (for NCF custom app).

> **Note on Compatibility**: 
> - The original `react-native-bluetooth-classic` library is not compatible with React Native 0.75 and above. We have forked the repository and made the necessary modifications to ensure compatibility with React Native 0.75+. The forked version is located in the `custom-modules/react-native-bluetooth-classic` directory of this project.
> - The BLE implementation is available in the `feature/ble-scoreboard` branch and uses `react-native-ble-plx` for communication with BLE-enabled scoreboards.

## Architecture

The integration consists of several key components that work with both Bluetooth Classic and BLE implementations:

1. **BluetoothDevicesComponent**: Handles device discovery and connection
2. **BluetoothErrorModal**: Manages connection errors and retry logic
3. **CricketController**: Core logic for score calculations and Bluetooth communication
4. **Redux State Management**: Manages Bluetooth device state and connection status

### BLE Implementation (NCF Custom App)

The BLE implementation for the NCF custom app uses `react-native-ble-plx` and is located in the `feature/ble-scoreboard` branch. While it uses the same core components, it differs in the underlying Bluetooth communication layer.

## Components

### 1. BluetoothDevicesComponent

Located at: `src/components/BluetoothDevicesComponent/index.tsx`

#### Key Features:

- Discovers and lists available Bluetooth devices
- Handles device connection and disconnection
- Manages connection state and loading indicators
- Integrates with Redux for state management

#### Props:

- `showDevicesModal`: Boolean to control modal visibility
- `devices`: Array of discovered Bluetooth devices
- `onCloseHandler`: Function to handle modal close
- `onClickOkHandler`: Function to handle device selection

### 2. BluetoothErrorModal

Located at: `src/components/BluetoothErrorModal/index.tsx`

#### Key Features:

- Displays Bluetooth connection errors
- Provides retry functionality
- Shows loading state during reconnection attempts

### 3. CricketController

Located at: `src/controllers/CricketController.ts`

#### Key Methods:

- `sendScoreToScoreboard()`: Sends the current score to the connected Bluetooth device
- Handles score formatting and transmission
- Manages Bluetooth communication state

## Setup and Configuration

### Prerequisites

#### For Bluetooth Classic:
1. Android device with Bluetooth Classic support
2. External Bluetooth scoreboard in pairing mode
3. `react-native-bluetooth-classic` package (forked version included)

#### For BLE (NCF Custom App):
1. Device with BLE support (Android 5.0+ or iOS 10+)
2. BLE-enabled scoreboard
3. `react-native-ble-plx` package (used in `feature/ble-scoreboard` branch)

### Installation

#### Bluetooth Classic:
1. The project uses a forked version of `react-native-bluetooth-classic` located in `custom-modules/react-native-bluetooth-classic`. This has been modified to work with React Native 0.75+.

   The package is already included in the project and can be found at:
   ```
   custom-modules/react-native-bluetooth-classic
   ```
   No additional installation is required as it's already set up in the project.

#### BLE (NCF Custom App):
1. For the BLE implementation, switch to the `feature/ble-scoreboard` branch
2. The implementation uses `react-native-ble-plx` which needs to be installed:
   ```bash
   npm install react-native-ble-plx
   # For iOS
   cd ios && pod install
   ```

### Permissions

Add the following permissions to `AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.BLUETOOTH" />
   <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
   <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
   <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
   <uses-permission android:name="android.permission.BLUETOOTH_SCAN" />
   ```

## Usage

### Connecting to a Scoreboard

1. Open the CricClubs app and navigate to the scoring screen
2. Open Settings Screen
3. Enable the Connect to Scoreboard option
4. Select your scoreboard from the list of available devices
5. The app will attempt to connect automatically

## Error Handling

The integration includes comprehensive error handling:

1. **Connection Errors**: Displayed in the BluetoothErrorModal
2. **Transmission Errors**: Automatically retried with exponential backoff
3. **Device Unavailable**: Notifies the user and provides reconnection options

## Limitations

1. **Platform Support**: Currently only available on Android due to Bluetooth Classic requirements
2. **Range**: Limited by Bluetooth range (typically up to 10m)
3. **Battery Impact**: Continuous Bluetooth use may impact device battery life
4. **Device Compatibility**: Not all Bluetooth scoreboards may be compatible
