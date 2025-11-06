# CricClubs Mobile App - Custom App Configuration Guide

## Overview

This document provides comprehensive documentation for building and maintaining custom versions of the CricClubs mobile application. The configuration is primarily managed through the `customAppUtils.ts` file.

## Table of Contents

1. [Configuration Options](#configuration-options)

## Configuration Options

### Basic Setup

- `customClubId`: Number - Unique identifier for your club/organization
- `associationName`: String - Name of the association
- `associationClubId`: Number - ID of the association club
- `customClubName`: String - Display name for your club
- `customShareUrl`: String - Custom URL for sharing content

### Feature Toggles

| Feature               | Variable                  | Default | Description                            |
| --------------------- | ------------------------- | ------- | -------------------------------------- |
| Social Features       | `hideSocial`              | `false` | Toggle social features                 |
| International Content | `hideInternational`       | `false` | Show/hide international content        |
| Chat                  | `hideChat`                | `false` | Toggle chat functionality              |
| Signup                | `hideSignup`              | `false` | Show/hide signup options               |
| Streaming Balance     | `hideStreamingBalance`    | `false` | Hide streaming balance info            |
| Streaming             | `hideStreaming`           | `false` | Completely disable streaming           |
| League Details        | `showLeagueDetailsInHome` | `false` | Show league details on home            |
| CricClubs Redirect    | `redirectToCricclubs`     | `true`  | Enable/disable redirection to main app |

## Release Process

### 1. Branch Management

- Create a new branch from the latest `release-5.0.XX`

### 2. App Configuration Updates

- **Bundle IDs**: Update the application identifiers:

  - **iOS**:

    - File: `ios/cricclubs/Info.plist`
    - Search for: `com.app.cricclubs`
    - Replace with your custom bundle ID (e.g., `com.yourcompany.appname`)
    - Also check `ios/cricclubs.xcodeproj/project.pbxproj` for any remaining occurrences

  - **Android**:
    - File: `android/app/build.gradle`
    - Look for `applicationId` under `defaultConfig`
    - Replace `com.cricclubs` with your custom package name (e.g., `com.yourcompany.appname`)
    - Also update package names in `AndroidManifest.xml` and any custom application classes

- **Force Update Configuration**:
  - File: `src/components/ForceUpdateModal/index.tsx`
  - **For Android**:
    - Update the Play Store URL with your bundle ID:
      ```typescript
      "https://play.google.com/store/apps/details?id=YOUR_BUNDLE_ID";
      ```
  - **For iOS**:
    - Update the App Store URL with your App ID and app name:
      ```typescript
      "https://itunes.apple.com/us/app/YOUR_APP_NAME/idYOUR_APP_ID?mt=8";
      ```
  - Note: Replace `YOUR_BUNDLE_ID`, `YOUR_APP_NAME`, and `YOUR_APP_ID` with your actual values
- **App Assets**:
  - Generate and update App Icon
  - Update Splash-Screen assets
  - Replace logo files (`logo.png`, `logo1.png`, `logo2.png`)
  - Update `cc_v_clr_tag.png` for splash screen

### 3. App Branding

- Update App Name in:
  - Android: `android/app/src/main/res/values/strings.xml`
  - iOS: `ios/cricclubs/Info.plist`
- Match the existing app theme with the new design

### 4. Version Management

Update version numbers in:

- `src/constants.jsx`
- Android: `android/app/build.gradle`
- iOS: Update build number in Xcode
- Update `output-metadata.json` for release

### 5. Security & Credentials

- Attach the appropriate keystore file for signing
- Update forceUpdateModal links for both iOS and Android

### 6. Testing

- Test with Admin credentials on both platforms
- Verify all logos are displayed correctly
- Check analytics components:
  - `analyticsHeader`
  - `PlayerAnalyticsHeader`

### 7. Final Verification

- Perform a full regression test
- Verify all feature toggles in `customAppUtils.ts`
