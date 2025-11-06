import { FlatList, Image, Text, useToast, VStack } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  getNotificationPauseTimeThunk,
  setNotificationPauseTimeThunk,
} from "../../api/thunks/notificationThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../components/ActionSheetComponent";
import CustomButton from "../../components/CustomButton";
import LoaderComponent from "../../components/LoaderComponent";
import { ToggleSwitchComponent } from "../../components/ToggleSwitchComponent";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { PauseTime } from "../../interfaces/NotificationInterface";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  formatUTCToLocal,
  isNotificationPaused,
} from "./NotificationSettingsScreen.helpers";
import { ActionsProps } from "./NotificationSettingsScreen.interface";
import { ShowToast } from "../../components/ShowToast";

export const NotificationSettingsScreen = ({
  navigation,
}: StackParamsList<"NotificationSettingsScreen">) => {
  const toast = useToast();

  const pauseNotificationTime = useSelector(
    (state: ReducerState) => state.notification.notificationPauseTime
  );

  const [pauseAll, setPauseAll] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const optionSelectedRef = useRef(false);
  const actionSheetRef = useRef<ActionSheetComponentRefProps>();

  const fetchData = async () => {
    const response = await unwrapResult(
      await dispatch(getNotificationPauseTimeThunk())
    );

    if (response?.data?.expiryTime) {
      setPauseAll(isNotificationPaused(response?.data?.expiryTime));
    } else {
      setPauseAll(false);
    }

    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const pauseNotifications = async ({
    pauseTime,
  }: {
    pauseTime: PauseTime;
  }) => {
    const response = await dispatch(
      setNotificationPauseTimeThunk({ pauseTime })
    );

    await dispatch(getNotificationPauseTimeThunk());

    if (response?.payload?.responseState) {
      ShowToast({
        variant: "Success",
        title: `Notifications paused for ${pauseTime}`,
        toast,
      });
    }
  };

  const actionSheetItems = [
    {
      title: t("FIFTEEN_MINUTES"),
      action: () => pauseNotifications({ pauseTime: "15minutes" }),
      imageSource: "",
    },
    {
      title: t("ONE_HOUR"),
      action: () => pauseNotifications({ pauseTime: "1hour" }),
      imageSource: "",
    },
    {
      title: t("FOUR_HOURS"),
      action: () => pauseNotifications({ pauseTime: "4hours" }),
      imageSource: "",
    },
    {
      title: t("EIGHT_HOURS"),
      action: () => pauseNotifications({ pauseTime: "8hours" }),
      imageSource: "",
    },
    {
      title: t("ONE_WEEK"),
      action: () => pauseNotifications({ pauseTime: "1week" }),
      imageSource: "",
    },
    {
      title: t("ONE_MONTH"),
      action: () => pauseNotifications({ pauseTime: "1month" }),
      imageSource: "",
    },
  ];

  const actions: ActionsProps[] = [
    {
      id: 1,
      title: t("POST_LIKE_COMMENTS"),
      action: () => navigation.navigate("PostLikeCommentsScreen"),
    },
    {
      id: 2,
      title: t("CONNECTIONS_AND_FOLLOWERS"),
      action: () => navigation.navigate("ConnectionsFollowersScreen"),
    },
    {
      id: 3,
      title: t("MESSAGES"),
      action: () => navigation.navigate("MessagesScreen"),
    },
  ];

  if (isLoading) return <LoaderComponent />;

  const renderItem = ({ item }: { item: ActionsProps }) => {
    return (
      <CustomButton
        title={item?.title}
        onPress={item?.action}
        pressableStyle={{
          flex: 1,
          marginTop: 10,
          borderRadius: 10,
          alignSelf: "stretch",
          backgroundColor: newDesignColors.white,
          borderColor: newDesignColors.borderColor,
          justifyContent: "flex-start",
          paddingVertical: 16,
        }}
        textVariant={
          item?.type === "logout"
            ? "mediumText14DeleteButtonColor"
            : "mediumText14Black"
        }
        suffixStyle={{ flex: 1, justifyContent: "space-between" }}
        suffix={
          <Image
            w={22}
            h={23}
            alt=""
            source={require("../../../assets/icons/arrow_drop_down_right.png")}
          />
        }
      />
    );
  };

  return (
    <VStack flex={1} bg={newDesignColors.white}>
      <Text mx={13} variant="semiBoldText13Black" my={10}>
        {t("PUSH_NOTIFICATION")}
      </Text>

      <ToggleSwitchComponent
        label={t("PAUSE_ALL")}
        value={pauseAll}
        onToggle={(value) => {
          setPauseAll(value);
          if (value) {
            actionSheetRef.current?.open();
          } else {
            pauseNotifications({ pauseTime: "off" });
          }
        }}
        subLabel={
          isNotificationPaused(pauseNotificationTime?.expiryTime)
            ? formatUTCToLocal(pauseNotificationTime?.expiryTime as string)
            : undefined
        }
        labelVariant="mediumText14Black"
        constainerStyle={{
          borderWidth: 1,
          borderRadius: 10,
          paddingVertical: 16,
          marginHorizontal: 13,
          backgroundColor: newDesignColors.white,
          borderColor: newDesignColors.borderColor,
        }}
      />

      <FlatList
        px={13}
        bg={newDesignColors.white}
        data={actions}
        renderItem={renderItem}
      />

      <ActionSheetComponent
        actionSheetItems={actionSheetItems}
        title={t("YOU_WONT_RECEIVE_PUSH_NOTIFICATIONS")}
        ref={actionSheetRef}
        onClose={() => {
          setPauseAll(false);
        }}
        titleVariant="mediumText13Grey1"
      />
    </VStack>
  );
};
