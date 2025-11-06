import { FlatList, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import _ from "lodash";
import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { updateNotificationThunk } from "../../../api/thunks/notificationThunk";
import { NotificationController } from "../../../controllers/NotificationController";
import { SocialList } from "../../../interfaces/NotificationInterface";
import { updateNotification } from "../../../store/slices/notificationSlice";
import { dispatch, ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { LiveScoringSectionHeaderComponent } from "../../LiveScoringSectionHeaderComponent";
import { NotificationCard } from "../NotificationCard";

export const ConnectionRequests = () => {
  const notificationController = new NotificationController();

  const notificationList = useSelector(
    (state: ReducerState) => state.notification.notificationsList
  );

  const [connections, setConnections] = useState<SocialList[] | null>(null);
  const [visibleCount, setVisibleCount] = useState(2); // Initially show 2 items

  const getConnectionRequests = ({
    socialList,
  }: {
    socialList: SocialList[];
  }) => {
    return socialList?.reduce<SocialList[]>((acc, notification) => {
      if (notification?.messageType === "ConnectRequest") {
        acc.push(notification);
      }
      return acc;
    }, []);
  };

  useEffect(() => {
    const connectionRequests = getConnectionRequests({
      socialList: notificationList?.socialList ?? [],
    });
    setConnections(connectionRequests);
  }, [notificationList]);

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

  const renderItem = useCallback(
    ({ item, index }: { item: SocialList; index: number }) => {
      return (
        <NotificationCard
          key={index}
          type={"Connection Request"}
          message={item?.message}
          profilePicPath={item?.profilePicPath}
          timeDifference={item?.timeDifference}
          readUnreadStatus={item?.readUnreadStatus}
          title={_.trim(`${item?.firstName} ${item?.lastName}`)}
          onPress={() => onPressItem(item)}
          onPressAccept={async () => {
            setConnections((prev) =>
              prev?.filter(
                (notification) =>
                  notification?.notificationId !== item?.notificationId
              )
            );

            await notificationController.acceptRejectConnectionRequest({
              item,
              status: "CONNECT",
            });
          }}
          onPressReject={async () => {
            setConnections((prev) =>
              prev?.filter(
                (notification) =>
                  notification?.notificationId !== item?.notificationId
              )
            );

            await notificationController.acceptRejectConnectionRequest({
              item,
              status: "DENY",
            });
          }}
        />
      );
    },
    [notificationList]
  );

  const handleViewMore = () => {
    setVisibleCount(connections?.length || 0);
  };
  const handleViewLess = () => {
    setVisibleCount(2);
  };

  return (
    connections &&
    connections?.length > 0 && (
      <VStack mb={8}>
        <LiveScoringSectionHeaderComponent
          title={t("CONNECTION_REQUESTS")}
          isMoreClicked={
            !(connections?.length > 2 && visibleCount !== connections.length)
          }
          hideDivider
          hideViewMore={connections?.length <= 2}
          onPress={() => {
            connections?.length > 2 && visibleCount !== connections.length
              ? handleViewMore()
              : handleViewLess();
          }}
          containerStyle={{ marginTop: 0 }}
        />

        <FlatList
          renderItem={renderItem}
          data={connections?.reverse()?.slice(0, visibleCount) ?? []}
          keyExtractor={(_, index) => index.toString()}
          ItemSeparatorComponent={() => <VStack h={7} />}
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: 10,
            paddingBottom: 10,
            backgroundColor: newDesignColors.white,
          }}
        />
      </VStack>
    )
  );
};
