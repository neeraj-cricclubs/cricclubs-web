// @ts-ignore
import { unwrapResult } from "@reduxjs/toolkit";
import { Platform } from "react-native";
// import { OneSignal } from "react-native-onesignal";
import {
  check,
  checkNotifications,
  PERMISSIONS,
  request,
} from "react-native-permissions";
import {
  getNotificationListThunk,
  getNotificationsCountThunk,
  updateNotificationThunk,
} from "../api/thunks/notificationThunk";
import { connectDisConnectUserThunk } from "../api/thunks/userProfileThunk";
import { MatchList, SocialList } from "../interfaces/NotificationInterface";
import { setSelectedMatch } from "../store/slices/myMatchesSlice";
import { setSelectedSchedule } from "../store/slices/mySchedulesSlice";
import { updateNotification } from "../store/slices/notificationSlice";
import { clearScorecardData } from "../store/slices/scoreCardSlice";
import store, { dispatch } from "../store/store";
import { userProfileNavigationHandler } from "../utils/common";
import { MY_GAMES_SCREEN, SCHEDULE, SCORE_CARD_SCREEN } from "../utils/strings";
import { ScoreCardController } from "./ScoreCardController";

// Avoid importing OneSignal on web
let OneSignal: any = null;
if (Platform.OS !== "web") {
  OneSignal = require("react-native-onesignal").OneSignal;
}

export class NotificationController {
  private navigation: any;

  constructor(navigation: any) {
    this.navigation = navigation;
  }

  navigateToScreen({ item }: { item: SocialList | MatchList }) {
    const scoreCardController = new ScoreCardController();

    if (item?.pageName === "userprofile") {
      userProfileNavigationHandler({
        id: String(item?.userId),
        navigation: this.navigation,
      });
    } else if (
      item?.messageType === "NewFixture" ||
      item?.messageType === "UpdateFixture"
    ) {
      this.navigation.navigate(MY_GAMES_SCREEN, { screen: SCHEDULE });
    } else if (item?.messageType === "TeamFinalized") {
      dispatch(
        setSelectedSchedule({
          clubId: item?.clubId,
          fixtureId: item?.fixtureId,
          matchId: item?.matchId,
        })
      );
      this.navigation.navigate("TeamMembersAvailabiltyScreen");
    } else if (item?.pageName === "scorecard") {
      dispatch(clearScorecardData({}));
      dispatch(setSelectedMatch(item));
      this.navigation.navigate(SCORE_CARD_SCREEN, {
        enableShare: true,
        showReload: true,
        onPressRefresh: () => {
          scoreCardController.refreshScorecard();
        },
      });
    } else if (item?.pageName === "postdetails") {
      this.navigation.navigate("PostDetailsScreen", {
        postId: item?.postId,
        pollId: item?.pollId,
        item,
      });
    }
  }

  async requestNotificationPermission() {
    if (Platform.OS === "android") {
      return await request(PERMISSIONS.ANDROID.POST_NOTIFICATIONS);
    } else if (Platform.OS === "ios") {
      return await request(PERMISSIONS.IOS.NOTIFICATIONS);
    } else {
      // Web fallback
      return "granted"; // Simulate permission granted
    }
  }

  async checkNotificationPermission() {
    if (Platform.OS === "android") {
      return await check(PERMISSIONS.ANDROID.POST_NOTIFICATIONS);
    } else if (Platform.OS === "ios") {
      const access = await checkNotifications();
      return access.status;
    } else {
      // Web fallback
      return "granted";
    }
  }

  async acceptRejectConnectionRequest({
    item,
    status,
  }: {
    item: SocialList;
    status: "CONNECT" | "DENY";
  }) {
    const response = await unwrapResult(
      await dispatch(
        connectDisConnectUserThunk({ userId: item?.userId, status })
      )
    );

    if (response?.responseState) {
      const notificationList = store.getState().notification?.notificationsList;

      const updatedSocialList = notificationList?.socialList?.filter(
        (notification) => notification?.notificationId !== item?.notificationId
      );

      dispatch(
        updateNotification({
          socialList: updatedSocialList,
          matchList: [...notificationList?.matchList],
        })
      );

      await dispatch(
        updateNotificationThunk({
          action: "clear",
          notificationId: item?.notificationId,
        })
      );

      await Promise.all([
        dispatch(getNotificationsCountThunk()),
        dispatch(getNotificationListThunk()),
      ]);
    }
  }
}
