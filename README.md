
# Setup and running instructions

### Pre-requisites

- Node.js (latest, preferably) - [follow these instructions](https://www.webucator.com/how-to/how-install-nodejs-on-mac.cfm)
- Android Studio & a latest emulator
- XCode (along with command-line tools as prompted while trying to run the app)
- `react-native` npm module availability globally: `npm i react-native -g` or `npx react-native` can be used at all the places.

### Versions

- Node js - v22.12.0
- Java - openjdk 17.0.12 2024-07-16 LTS
- Android studio - Android Studio Meerkat Feature Drop | 2024.3.2 Patch 1
![alt text](./androidSetupImages/image-10.png)

### Project setup & running the app

- Perform `npm install` on the project root directory
- Run iOS app

  ```shell
    // Install iOS packages
    cd ios && pod install && cd ..

    // Run the app
    react-native run-ios
  ```

- Run Android app

  ```shell
    // Run Android gradle sync
    cd android & ./gradlew build && cd ..

    // Run the app
    react-native run-android
  ```

### Building for Production

- **Android Release Build**

  Before generating a release or production build APK file, run the following command:

  ```shell
  npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res
  ```

### If you find any issues related to streaming, follow these steps

> **Note:** Do not commit the deleted or modified Android files to version control.

1. Delete the following files from your Android project:
  - ActivitySettingsBinding.java
  - ActivityStreamBinding.java
  - SettingsActivity.java
  - SingleTone.java
  - StreamNativeModule.java
  - StreamViewActivity.java

![alt text](./androidSetupImages/image-6.png)

2. In MainApplication.kt, comment out line 23. (Refer to the screenshot for guidance.)

![alt text](./androidSetupImages/image-1.png)

3. Delete the entire drawable folder in your Android resources.

![alt text](./androidSetupImages/image-5.png)

4. In the Android layout folder, delete all files except launch_screen.xml.

![alt text](./androidSetupImages/image-4.png)

5. In build.gradle, comment out line 117.

![alt text](./androidSetupImages/image-7.png)

6. Delete the rtmplib and rtmplib-release folders from your Android project.

![alt text](./androidSetupImages/image-8.png)

7. In settings.gradle, comment out lines 6, 10, and 11.

![alt text](./androidSetupImages/image-9.png)

 ---
