import { FlatList, VStack } from "@gluestack-ui/themed";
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
import { NotificationCard } from "../NotificationCard";

export const MatchNotifications = ({ refreshing, onRefresh }: any) => {
  const notificationController = new NotificationController();

  const notificationList = useSelector(
    (state: ReducerState) => state.notification.notificationsList
  );

  const renderMatchItem = useCallback(
    ({ item, index }: { item: SocialList; index: number }) => {
      return (
        <NotificationCard
          key={index}
          message={item?.message}
          profilePicPath={item?.profilePicPath}
          timeDifference={item?.timeDifference}
          readUnreadStatus={item?.readUnreadStatus}
          title={_.trim(`${item?.firstName} ${item?.lastName}`)}
          onPress={() => {
            if (notificationList?.matchList && item?.readUnreadStatus === 0) {
              // Find the index of the notification in the matchList
              const index = notificationList.matchList?.findIndex(
                (notification) =>
                  notification?.notificationId === item?.notificationId
              );

              if (index !== -1) {
                // Create a new list by directly modifying the item at the specific index
                const updatedMatchList = [...notificationList.matchList];
                updatedMatchList[index] = {
                  ...updatedMatchList[index],
                  readUnreadStatus: 1, // Update the status to 'read'
                };

                dispatch(
                  updateNotification({
                    socialList: [...notificationList?.socialList],
                    matchList: updatedMatchList,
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
              console.log("matchList is undefined");
            }

            notificationController.navigateToScreen({ item });
          }}
        />
      );
    },
    [notificationList]
  );

  return (
    <FlatList
      renderItem={renderMatchItem}
      data={[...(notificationList?.matchList ?? [])]?.reverse()}
      keyExtractor={(_, index) => index.toString()}
      ItemSeparatorComponent={() => <VStack h={7} />}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: 10,
        paddingBottom: 10,
        backgroundColor: newDesignColors.white,
      }}
      ListEmptyComponent={
        <EmptyDataComponent title={t("NOTIFICATIONS_MATCHES_EMPTY")} />
      }
      refreshing={refreshing}
      onRefresh={onRefresh}
    />
  );
};
