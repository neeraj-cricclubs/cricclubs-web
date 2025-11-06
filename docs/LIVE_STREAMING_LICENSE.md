# Live Streaming Setup Guide

## Requesting License Files

To obtain the necessary license and certificate files for streaming, please use the following email template when contacting support:

---

**Subject:** Request for Streaming License Files

Hi,

Could you please send the License file for Android and Certificate files for iOS.  
Please note that we need a license for both Android and iOS.  
Bundle ID: "com.cricclubs"

Thanks,
[Your Name]

---

This document provides instructions for setting up live streaming in the CricClubs mobile application by configuring the necessary license files for both Android and iOS platforms.

## Android Setup

### License File Installation

You need to add the license file in two locations:

**Root assets folder**

- Copy `license.dat` to: `android/assets/`
  ![Android Root Assets Setup](.././androidSetupImages/image-11.png)

**App assets folder**

- Copy `license.dat` to: `android/app/src/main/assets/`
  ![Android App Assets Setup](.././androidSetupImages/image-12.png)

## iOS Setup

### Certificate and License Files

You need to add three files in two different locations:

**Streamaxia Demo Certificate**

- Location: `ios/Streamaxia/demo-certificate/`
- Required files:
  - `ag-streamer-sdk.config`
  - `certificate.p12`
  - `license.dat`
    ![iOS Certificate Setup](.././androidSetupImages/image-13.png)

**Streamaxia Demo Certificate Bundle**

- Location: `ios/Streamaxia/demo-certificate.bundle/`
- Required files:
  - `ag-streamer-sdk.config`
  - `certificate.p12`
  - `license.dat`
    ![iOS Certificate Bundle Setup](.././androidSetupImages/image-14.png)

## Verification

After adding the files, perform the following steps:

1. Clean the project:

   - Android: `cd android && ./gradlew clean && cd ..`
   - iOS: `cd ios && pod install && cd ..`

2. Rebuild the application

3. Test the streaming functionality in both development and production environments

## Troubleshooting

If you encounter any issues:

1. Verify all files are in the correct locations with exact filenames
2. Verify the license key is valid and not expired
