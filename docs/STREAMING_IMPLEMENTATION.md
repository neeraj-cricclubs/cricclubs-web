# Streaming Implementation in CricClubs Mobile App

This document provides an overview of the streaming functionality implemented in the CricClubs mobile application, including the architecture, key components, and implementation details.

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Key Components](#key-components)
4. [Streaming Flow](#streaming-flow)
5. [Permissions](#permissions)
6. [Analytics](#analytics)

## Overview

The CricClubs mobile app implements live streaming functionality using the Streamaxia SDK, which provides native modules for both Android and iOS. The streaming feature is tightly integrated with the scoring system and provides a seamless experience for both streamers and viewers.

The app uses Streamaxia's native modules through a custom React Native bridge, allowing for high-performance streaming capabilities while maintaining a cross-platform codebase.

## Architecture

The streaming architecture follows a client-server model:

1. **Streaming Client**: Implemented in the mobile app using `StreamingController`
2. **Streaming Server**: Handles the RTMP streams
3. **CDN**: Distributes the stream to viewers

## Key Components

### 1. Streamaxia Integration

The app uses Streamaxia's native SDKs through a React Native bridge. The implementation includes:

- **Native Modules**: Separate implementations for iOS and Android
- **Bridge Layer**: Custom React Native native module (`NativeModuleIntegration`)
- **Streaming Controller**: Manages the streaming lifecycle

Key features:
- RTMP streaming to specified servers
- Camera and audio configuration
- Stream quality settings (1280x720 resolution)
- Overlay support for match information
- Local recording of streams

### 2. LiveScoringScreen

The main screen that integrates streaming with live scoring:

- Manages the UI for streaming controls
- Handles user interactions
- Coordinates between scoring and streaming components

### 3. liveMatchUtils.ts

Contains utility functions for streaming:

- Permission handling
- Stream options configuration
- Navigation between streaming-related screens
- Common streaming operations

## Streaming Flow

1. **Initialization**
   - Check user permissions (camera, microphone, storage)
   - Generate recording path (platform-specific)
   - Set up Streamaxia configuration

2. **API Integration**
   - **New Stream**: Call `create-youtube-stream` API
   - **Continue Stream**: Call `continue-stream` API
   - **Response Includes**:
     - `streamKey`: Authentication key for the stream
     - `feedUrl`/`server`: RTMP server URL
     - `youtubePublicUrl`: YouTube stream URL (if applicable)
     - `fixtureId` and `clubId` for overlay generation

3. **Stream Configuration**
   - Generate overlay URL using `fixtureId` and `clubId`
   - Platform-specific setup:
     - iOS: Lock orientation to landscape
     - Android: No orientation lock needed
   - Set up local recording path

3. **During Stream**

   - Stream quality is monitored
   - Analytics events are fired
   - UI is updated with stream status

4. **Stopping a Stream**
   - Stream is properly closed
   - Resources are released
   - Analytics events are logged

## Permissions

The app requires the following permissions for streaming:

- `CAMERA`: For accessing the camera
- `RECORD_AUDIO`: For capturing audio
- `WRITE_EXTERNAL_STORAGE`: For saving stream recordings (Android)
- `READ_EXTERNAL_STORAGE`: For accessing saved recordings (Android)

## Analytics

Streaming events are tracked using the following analytics events:

- `startMobileStreaming`: When a new stream starts
- `resumeMobileStreaming`: When resuming a paused stream
- `mobileEventCreateSuccessful`: When stream starts successfully
- `mobileEventCreateUnsuccessful`: When stream fails to start
- `mobileLinkedEventCreateSuccessful`: When linked stream starts successfully
- `mobileLinkedEventCreateUnsuccessful`: When linked stream fails to start

## License Requirements

Streamaxia requires a valid license for streaming functionality. The license is tied to the app's bundle ID and needs to be properly configured for both Android and iOS platforms.

### Obtaining a License

For custom apps that include streaming functionality, you need to request a license from Streamaxia by sending an email to `contact@streamaxia.com` with the following details:

```
Hi,

Could you please send the License file for Android and Certificate files for iOS.
Please note that we need a license for both Android and iOS.
Bundle ID: "your.app.bundle.id"

Thanks,
Your Name
```

### Android Setup

1. **License File Location**:
   - `android/assets/license.dat`
   - `android/app/src/main/assets/license.dat`

2. **Steps**:
   - Replace both `license.dat` files with the one provided by Streamaxia
   - Ensure the bundle ID in the license matches your app's package name

### iOS Setup

1. **Certificate Files Location**:
   - `ios/Streamaxia/demo-certificate/`
   - `ios/Streamaxia/demo-certificate.bundle/`

2. **Steps**:
   - Replace the contents of both directories with the files provided by Streamaxia
   - Ensure the bundle ID in the certificate matches your app's bundle identifier

### License File Format (Android)

The `license.dat` file contains the following information:

```
#License file
#Mon Feb 17 16:06:19 GMT 2025
expirationDate=01/11/2050
bundleId=com.cricclubs
companyName=Streamaxia
emailAddress=support@streamaxia.com
creationDate=02/17/2025
signature=MC4CFQCMpu9N14gM7nD7Stri0iU9z6e4BgIVAIrwIAfqEygg6CPKVdqwx9sYt79F
```

### Important Notes

1. **Bundle ID Matching**: The bundle ID in the license must exactly match your app's package name (Android) or bundle identifier (iOS)
2. **Both Platforms**: A separate license is required for each platform (Android and iOS)
3. **Updates**: If you change your app's bundle ID, you'll need to request a new license
4. **Testing**: Test streaming functionality thoroughly after applying a new license

## Native Module Integration

The streaming functionality is implemented using native modules that bridge to the Streamaxia SDK:

```typescript
NativeModuleIntegration.startStreaming(
  streamKey,          // Authentication key for the stream
  serverUrl,          // RTMP server URL (with rtmp:// prefix removed)
  'com.cricclubs',    // Package name/bundle identifier
  overlayURL,         // Generated overlay URL
  '1280 * 720',       // Stream resolution
  youtubePublicUrl,   // YouTube URL for simulcasting
  recordingPath       // Platform-specific path for local recording
);
```

### Platform-Specific Implementation

#### iOS
- Uses Streamaxia's iOS SDK
- Requires landscape orientation for streaming
- Recording path: App's documents directory

#### Android
- Uses Streamaxia's Android SDK
- Handles orientation changes automatically
- Recording path: External storage with app-specific directory

## Dependencies

- `react-native-permissions`: For handling runtime permissions
- `react-native-orientation-locker`: For managing screen orientation on iOS
- `react-native-fs`: For file system operations
- Streamaxia SDK (Native modules for iOS and Android)

## Related Files

- `src/screens/LiveScoringScreen/index.tsx`
- `src/utils/liveMatchUtils.ts`
- `src/controllers/StreamingController.ts`
- `src/NativeModule/NativeModuleIntegration.ts`
