import {
  FlatList,
  RefreshControl,
  ScrollView,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import _ from "lodash";
import React, { useCallback } from "react";
import { useSelector } from "react-redux";
import { updateNotificationThunk } from "../../../api/thunks/notificationThunk";
import { NotificationController } from "../../../controllers/NotificationController";
import { SocialList } from "../../../interfaces/NotificationInterface";
import { updateNotification } from "../../../store/slices/notificationSlice";
import { dispatch, ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { EmptyDataComponent } from "../../EmptyDataComponent";
import { ConnectionRequests } from "../ConnectionRequests";
import { NotificationCard } from "../NotificationCard";

export const SocialNotifications = ({ refreshing, onRefresh }: any) => {
  const notificationController = new NotificationController();

  const notificationList = useSelector(
    (state: ReducerState) => state.notification.notificationsList
  );

  const onPressItem = async (item: SocialList) => {
    if (notificationList?.socialList && item?.readUnreadStatus === 0) {
      // Find the index of the notification in the socialList
      const index = notificationList.socialList?.findIndex(
        (notification) => notification?.notificationId === item?.notificationId
      );

      if (index !== -1) {
        // Create a new list by directly modifying the item at the specific index
        const updatedSocialList = [...notificationList.socialList];
        updatedSocialList[index] = {
          ...updatedSocialList[index],
          readUnreadStatus: 1, // Update the status to 'read'
        };

        dispatch(
          updateNotification({
            socialList: updatedSocialList,
            matchList: [...notificationList?.matchList],
          })
        );
      } else {
        console.log("Notification not found");
      }

      dispatch(
        updateNotificationThunk({
          notificationId: item?.notificationId,
        })
      );
    } else {
      console.log("socialList is undefined");
    }

    notificationController.navigateToScreen({ item });
  };

  const renderSocialItem = useCallback(
    ({ item, index }: { item: SocialList; index: number }) => {
      return (
        <NotificationCard
          key={index}
          message={item?.message}
          profilePicPath={item?.profilePicPath}
          timeDifference={item?.timeDifference}
          readUnreadStatus={item?.readUnreadStatus}
          title={_.trim(`${item?.firstName} ${item?.lastName}`)}
          onPress={() => onPressItem(item)}
        />
      );
    },
    [notificationList]
  );

  const filteredSocialList =
    notificationList?.socialList?.filter(
      (item) => item?.messageType !== "ConnectRequest"
    ) ?? [];

  return (
    <ScrollView
      flex={1}
      contentContainerStyle={{
        flexGrow: 1,
        paddingBottom: 10,
        backgroundColor: newDesignColors.white,
      }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <ConnectionRequests />

      {filteredSocialList.length > 0 && (
        <Text mb={9} ml={11} variant="textSmallSemiBold">
          {t("GENERAL")}
        </Text>
      )}
      <FlatList
        renderItem={renderSocialItem}
        data={[...filteredSocialList].reverse()}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: 10,
          paddingBottom: 10,
          backgroundColor: newDesignColors.white,
        }}
        keyExtractor={(_, index) => index.toString()}
        ItemSeparatorComponent={() => <VStack h={7} />}
        ListEmptyComponent={
          <EmptyDataComponent title={t("NOTIFICATIONS_SOCIAL_EMPTY")} />
        }
      />
    </ScrollView>
  );
};
