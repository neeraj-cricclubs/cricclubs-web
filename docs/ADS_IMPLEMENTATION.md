# Comprehensive Ad Implementation Guide

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Ad Loading Flow](#ad-loading-flow)
3. [Android Implementation](#android-implementation)
   - [MyView.kt](#myviewkt)
   - [MyViewManager.kt](#myviewmanagerkt)
   - [MyNativeModule.kt](#mynativemodulekt)
   - [MainActivity.kt](#mainactivitykt)
4. [iOS Implementation](#ios-implementation)
5. [React Native Integration](#react-native-integration)
6. [Event Handling](#event-handling)
7. [Ad Units and Sizes](#ad-units-and-sizes)
8. [Troubleshooting](#troubleshooting)

## Architecture Overview

The ad implementation follows a hybrid architecture that combines React Native components with native Android and iOS ad implementations. The architecture consists of:

1. **React Native Layer**: Provides the UI components for displaying ads
2. **Native Bridge**: Connects React Native with native ad components
3. **Native Ad SDKs**: Google AdMob/Ad Manager on both platforms
4. **Event System**: Handles communication between native and React Native layers

## Ad Loading Flow

1. **Initialization**:

   - App starts and initializes the ad SDKs in `MainActivity.kt` (Android) and `AppDelegate.mm` (iOS)
   - Native modules are registered with React Native

2. **Component Mounting**:

   - React Native component (`AdBanner` or `InlineAdBanner`) mounts
   - The component sets up event listeners for ad state changes

3. **View Creation**:

   - React Native creates a native view through the view manager
   - The view manager instantiates the appropriate native view (`MyView` on Android, `InLineBannerAd` on iOS)

4. **Ad Loading**:

   - The native view receives the ad unit ID via props
   - The view initializes the appropriate ad view (AdManagerAdView on Android, GADBannerView on iOS)
   - Ad request is made to the ad network

5. **Ad Display**:

   - On successful load, the ad is displayed in the native view
   - Events are emitted to React Native to update the UI state

6. **Lifecycle Management**:
   - The ad view handles its own lifecycle events
   - Cleanup occurs when the component unmounts

## Android Implementation

### MainApplication.kt

The main application class that initializes React Native and native modules.

**Key Responsibilities:**

- Initializes the React Native application
- Creates and configures React Native host
- Registers custom native modules and view managers
- Sets up the React Native package list

**Important Methods:**

- `getPackages()`: Returns the list of React Native packages

### MainActivity.kt

Main activity that handles ad SDK initialization and global ad state.

**Key Responsibilities:**

- Initializes the Mobile Ads SDK
- Manages global ad state (`showAdLoaded` flag)
- Handles activity lifecycle events
- Provides static access to ad state

**Important Methods:**

- `onCreate()`: Initializes the app and ad SDK

### MyReactPackage.kt

Registers native modules and view managers with React Native.

**Key Responsibilities:**

- Registers native modules for JavaScript access
- Registers custom view managers
- Provides list of native modules to React Native

**Important Methods:**

- `createNativeModules()`: Creates and returns native modules

### MyNativeModule.kt

Provides native methods to React Native and handles communication.

**Key Responsibilities:**

- Exposes native methods to JavaScript
- Handles event emission for ad state changes
- Manages communication between native and React Native layers

**Important Methods:**

- `getName()`: Returns the module name used in JavaScript
- `myNativeMethod()`: Sends ad visibility updates to JavaScript
- `sendEvent()`: Helper method for emitting events to JavaScript
- `getData()`: Example method demonstrating promise usage

### MyView.kt

Core Android view that handles ad display and lifecycle for sticky footer ads.

**Key Responsibilities:**

- Manages the AdManagerAdView instance
- Handles ad loading and error states
- Implements ad refresh mechanism
- Manages view lifecycle

**Important Methods:**

- `setAdUnitId()`: Sets the ad unit ID and triggers ad loading
- `loadAd()`: Creates and loads the ad
- `refreshWindow()`: Handles ad refresh and visibility updates

### MyViewManager.kt

Manages the React Native view for sticky footer ads and handles prop updates.

**Key Responsibilities:**

- Creates and manages the native view instance
- Handles prop updates from React Native
- Manages event emission to JavaScript

**Important Methods:**

- `getName()`: Returns the view manager name used in JavaScript
- `createViewInstance()`: Creates and configures the native view
- `setAdUnitId()`: Updates the ad unit ID and triggers ad reload
- `getExportedCustomDirectEventTypeConstants()`: Defines events that can be emitted to JavaScript

### InLineBannerAd.kt

Handles display of inline banner ads within content.

**Key Responsibilities:**

- Manages the AdManagerAdView instance for inline ads
- Handles ad loading and error states
- Implements adaptive ad sizing
- Manages view lifecycle

**Important Methods:**

- `setAdUnitId()`: Sets the ad unit ID and triggers ad loading
- `loadAd()`: Creates and loads the inline ad
- `onSizeChanged()`: Handles size changes for adaptive ads

### InLineBannerAdManager.kt

Manages the React Native view for inline banner ads.

**Key Responsibilities:**

- Creates and manages the inline banner ad view instance
- Handles prop updates from React Native
- Manages event emission to JavaScript
- Configures ad view properties

**Important Methods:**

- `getName()`: Returns the view manager name used in JavaScript
- `createViewInstance()`: Creates and configures the inline ad view
- `setAdUnitId()`: Updates the ad unit ID for the inline ad
- `setAdSize()`: Configures the size of the inline ad
- `getExportedCustomDirectEventTypeConstants()`: Defines events for the inline ad

### Ad Lifecycle Management

The ad components follow a strict lifecycle:

1. **Initialization**: SDK is initialized in `MainActivity.onCreate()`
2. **View Creation**: React Native creates views through their respective managers
3. **Ad Loading**: Ads are loaded when the view is attached and has a valid ad unit ID
4. **Display**: Ads are displayed when loaded and visible
5. **Cleanup**: Resources are released when views are detached or the activity is destroyed

### Event Flow

1. **Native to React Native**:

   - Native events are emitted through `DeviceEventEmitter`
   - Events include ad load status, errors, and visibility changes
   - React Native components subscribe to these events

2. **React Native to Native**:
   - Props are passed from React Native to native views
   - Method calls are made through the native module bridge
   - View properties are updated through the view manager

## iOS Implementation

### InLineBannerAd.m

Native iOS view for displaying banner ads.

**Key Responsibilities:**

- Manages the GADBannerView instance
- Handles ad loading and lifecycle
- Implements GADBannerViewDelegate

**Important Methods:**

- `setAdUnitId:`: Sets the ad unit ID and triggers ad loading
- `loadAd`: Creates and loads the ad
- Delegate methods for ad lifecycle events

## React Native Integration

### AdBanner Component

The main React Native component for displaying ads.

**Key Features:**

- Supports both banner and inline adaptive ad types
- Manages ad visibility based on native events
- Handles interaction states

**Props:**

- `adUnitId`: The ad unit ID
- `style`: Custom styles for the ad container

### Event Handling

The implementation uses React Native's `DeviceEventEmitter` for communication:

1. **Native to React Native:**

   - Native code emits events through `DeviceEventEmitter`
   - React Native components subscribe to these events
   - Events include ad load status and visibility changes

2. **React Native to Native:**
   - Props are passed down to native views
   - Method calls are made through the native module

## Ad Units and Sizes

Ad unit IDs are managed in a centralized constants file, making it easy to update and maintain them. The file contains different sets of ad units for various sections of the app, each with platform-specific IDs for Android and iOS.
