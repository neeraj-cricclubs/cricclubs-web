import { Divider, HStack, Pressable, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  getNotificationListThunk,
  getNotificationsCountThunk,
  updateNotificationThunk,
} from "../../api/thunks/notificationThunk";
import { AdBanner } from "../../components/AdComponent/AdBanner";
import LoaderComponent from "../../components/LoaderComponent";
import ModalComponent from "../../components/ModalComponent";
import { MatchNotifications } from "../../components/Notifications/MatchNotifications";
import { SocialNotifications } from "../../components/Notifications/SocialNotifications";
import { SkipLoginComponent } from "../../components/SkipLoginComponent";
import { getSkipLogin, getUserLoginDetails } from "../../store/selector";
import { setShowModal } from "../../store/slices/notificationSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { stickyFooterAdUnitId } from "../../utils/constants";
import { MATCHES, SOCIAL } from "../../utils/strings";

export const NotificationScreen = ({}) => {
  const skipLogin = useSelector(getSkipLogin);
  const showModal = useSelector(
    (state: ReducerState) => state.notification.showModal
  );

  const loginDetails = useSelector(getUserLoginDetails);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState("Social");

  const fetchData = async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    if (loginDetails) {
      await Promise.all([
        dispatch(getNotificationsCountThunk()),
        dispatch(getNotificationListThunk()),
      ]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [dispatch]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData(true);
    setRefreshing(false);
  };

  if (loading && !refreshing) {
    return <LoaderComponent />;
  }

  const onClose = () => dispatch(setShowModal(false));

  return (
    <VStack flex={1}>
      <HStack px={11} py={13} gap={7.5} bg={newDesignColors.white}>
        <TabButton
          title={t("SOCIAL")}
          selectedTab={selectedTab}
          onPress={setSelectedTab}
          tabKey={SOCIAL}
        />
        <TabButton
          title={t("MATCHES")}
          selectedTab={selectedTab}
          onPress={setSelectedTab}
          tabKey={MATCHES}
        />
      </HStack>

      {skipLogin && <SkipLoginComponent />}

      {selectedTab === SOCIAL && !skipLogin && (
        <SocialNotifications refreshing={refreshing} onRefresh={onRefresh} />
      )}

      {selectedTab === MATCHES && !skipLogin && (
        <MatchNotifications refreshing={refreshing} onRefresh={onRefresh} />
      )}

      {showModal && (
        <ModalComponent
          showModal={showModal}
          onClose={onClose}
          disableFooter
          hideCloseIcon
          contentStyle={{
            backgroundColor: newDesignColors.white,
          }}
        >
          <Pressable
            py={8}
            onPress={async () => {
              setLoading(true);
              onClose();
              await dispatch(
                updateNotificationThunk({
                  action: "read",
                  category:
                    selectedTab === "Social" ? "socialList" : "matchList",
                })
              );
              await Promise.all([
                dispatch(getNotificationListThunk()),
                dispatch(getNotificationsCountThunk()),
              ]);
              setLoading(false);
            }}
          >
            <Text variant="mediumText12Black">{t("READ_ALL")}</Text>
          </Pressable>
          <Divider />
          <Pressable
            py={8}
            onPress={async () => {
              setLoading(true);
              onClose();
              await dispatch(
                updateNotificationThunk({
                  action: "clear",
                  category:
                    selectedTab === "Social" ? "socialList" : "matchList",
                })
              );
              await Promise.all([
                dispatch(getNotificationListThunk()),
                dispatch(getNotificationsCountThunk()),
              ]);
              setLoading(false);
            }}
          >
            <Text variant="mediumText12Black">{t("CLEAR_ALL")}</Text>
          </Pressable>
        </ModalComponent>
      )}

      <AdBanner
        style={{ backgroundColor: newDesignColors.white }}
        adUnitId={stickyFooterAdUnitId[0].id}
      />
    </VStack>
  );
};

const TabButton = ({
  title,
  tabKey,
  onPress,
  selectedTab,
}: {
  title: string;
  tabKey: string;
  selectedTab: string;
  onPress: (tab: string) => void;
}) => (
  <Pressable
    py={10}
    flex={1}
    alignItems="center"
    justifyContent="center"
    borderWidth={1}
    borderRadius={11}
    borderColor={newDesignColors.borderColor}
    bg={
      selectedTab === tabKey
        ? newDesignColors.primaryColor
        : newDesignColors.white
    }
    onPress={() => onPress(tabKey)}
  >
    <Text
      textAlign="center"
      variant={
        selectedTab === tabKey ? "semiBoldText12White" : "semiBoldText12Grey1"
      }
    >
      {title}
    </Text>
  </Pressable>
);
