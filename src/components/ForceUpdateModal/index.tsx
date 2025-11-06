import { Text } from "@gluestack-ui/themed";
import { useFocusEffect } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppState, AppStateStatus, Linking } from "react-native";
import { getAppVersionThunk } from "../../api/thunks/loginThunk";
import { dispatch } from "../../store/store";
import { platform } from "../../utils/common";
import { APP_UPDATE_VERSION } from "../../utils/constants";
import {
  associationClubId,
  associationName,
  customClubId,
} from "../../utils/customAppUtils";
import ModalComponent from "../ModalComponent";

export interface AppVersionResponse {
  data: AppVersionInfo[];
  errorMessage: any;
  errorCode: any;
  rootCause: any;
  responseState: boolean;
}

export interface AppVersionInfo {
  clubId: number;
  name: string;
  value: string;
  appUrl: any;
}

export const ForceUpdateModal = () => {
  const [appUrl, setAppUrl] = useState(null);
  const [showAppUpgradeModal, setShowAppUpgradeModal] = useState(false);

  const appState = useRef(AppState.currentState);

  const { t } = useTranslation();

  const getClubOrAssociation = () => {
    if (customClubId == 0 && associationName == "") {
      return true;
    } else {
      return false;
    }
  };

  const runVersionCheck = useCallback(async () => {
    let clubId = 0;
    if (!getClubOrAssociation()) {
      clubId = customClubId;
    }
    if (associationClubId) {
      clubId = associationClubId;
    }

    const appVersionResponse = await unwrapResult(
      await dispatch(getAppVersionThunk({ clubId }))
    );
    checkAppVersion(appVersionResponse);
  }, []);

  const compareVersions = (v1: string, v2: string) => {
    const parts1 = v1.split(".").map(Number);
    const parts2 = v2.split(".").map(Number);
    const maxLen = Math.max(parts1.length, parts2.length);

    for (let i = 0; i < maxLen; i++) {
      const num1 = parts1[i] ?? 0;
      const num2 = parts2[i] ?? 0;

      if (num1 > num2) return true;
      if (num1 < num2) return false;
    }

    return false; // Versions are equal
  };

  const checkAppVersion = (appVersionResponse: AppVersionResponse) => {
    if (platform() === "Android") {
      let found = appVersionResponse?.data?.find(
        (o) => o.name == "CCAPI_APK_VERSION"
      );
      if (
        found?.value &&
        compareVersions(found?.value ?? "", APP_UPDATE_VERSION)
      ) {
        setAppUrl(found?.appUrl);
        setShowAppUpgradeModal(true);
      }
    } else if (platform() === "iOS") {
      let found = appVersionResponse?.data?.find(
        (o) => o.name == "CCAPI_IOS_VERSION"
      );
      if (
        found?.value &&
        compareVersions(found?.value ?? "", APP_UPDATE_VERSION)
      ) {
        setAppUrl(found?.appUrl);
        setShowAppUpgradeModal(true);
      }
    }
  };

  useFocusEffect(
    useCallback(() => {
      runVersionCheck();
    }, [runVersionCheck])
  );

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        runVersionCheck();
      }
      appState.current = nextAppState;
    };
    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );
    return () => {
      subscription.remove();
    };
  }, [runVersionCheck]);

  return (
    showAppUpgradeModal && (
      <ModalComponent
        showModal={showAppUpgradeModal}
        onClickCancel={() => {}}
        disableCancelButton={true}
        hideCloseIcon={true}
        rightButtonTitle={t("UPDATE")}
        onClickOk={() => {
          setShowAppUpgradeModal(false);
          if (!appUrl) {
            if (platform() === "Android") {
              Linking.openURL(
                "https://play.google.com/store/apps/details?id=com.cricclubs"
              );
            } else if (platform() === "iOS") {
              Linking.openURL(
                "https://itunes.apple.com/us/app/cricclubs/id978682715?mt=8"
              );
            }
          } else {
            Linking.openURL(appUrl);
          }
        }}
        onClose={() => {}}
        headerTitle={t("APP_UPDATE")}
      >
        <Text>{t("NEW_VERSION")}</Text>
      </ModalComponent>
    )
  );
};
