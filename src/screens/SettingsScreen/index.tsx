import { FlatList, Image } from "@gluestack-ui/themed";
import React, { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { BgLoader } from "../../components/BgLoader";
import CustomButton from "../../components/CustomButton";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { getSkipLogin, getUserLoginDetails } from "../../store/selector";
import { setSessionExpired } from "../../store/slices/LoginSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { handleSignOut, openYoutubeUrl } from "../../utils/common";
import {
  END_USER_LICENSE_AGGREMENT_URL,
  PRIVACY_POLICY_URL,
  TERMS_AND_CONDITIONS,
  VERSION_NO,
} from "../../utils/constants";

export interface ActionsProps {
  id: number;
  title: string;
  action: () => void;
  type?: string;
  icon?: string;
}

export const SettingsScreen = ({
  navigation,
}: StackParamsList<"SettingsScreen">) => {
  const { t, i18n } = useTranslation();

  const skipLogin = useSelector(getSkipLogin);
  const loginDetails = useSelector(getUserLoginDetails);

  const [loading, setLoading] = useState(false);

  const actions: ActionsProps[] = useMemo(() => {
    return [
      {
        id: 1,
        title: t("ACCOUNT_PREFERENCES"),
        action: () => {
          if (skipLogin) {
            dispatch(setSessionExpired(true));
          } else {
            navigation.navigate("AccountPreferencesScreen");
          }
        },
        icon: require("../../../assets/icons/profile-circle.png"),
      },
      {
        id: 2,
        title: t("NOTIFICATIONS"),
        action: () => {
          if (skipLogin) {
            dispatch(setSessionExpired(true));
          } else {
            navigation.navigate("NotificationSettingsScreen");
          }
        },
        icon: require("../../../assets/icons/notification.png"),
      },
      {
        id: 3,
        title: t("TERMS_OF_SERVICES"),
        action: () => openYoutubeUrl(TERMS_AND_CONDITIONS),
      },
      {
        id: 4,
        title: t("PRIVACY_POLICY"),
        action: () => openYoutubeUrl(PRIVACY_POLICY_URL),
      },
      {
        id: 5,
        title: t("END_USER_LICENSE_AGGREMENT"),
        action: () => openYoutubeUrl(END_USER_LICENSE_AGGREMENT_URL),
      },
      loginDetails && {
        id: 6,
        title: t("LOGOUT"),
        action: async () => {
          setLoading(true);
          await handleSignOut();
          setLoading(false);
        },
        type: "logout",
      },
      {
        id: 7,
        title: `${t("VERSION")}  - ${VERSION_NO}`,
        action: () => {},
      },
    ].filter(Boolean);
  }, [t, i18n.language, loginDetails]);

  const renderItem = useCallback(({ item }: { item: ActionsProps }) => {
    const showIcons =
      item.title === t("ACCOUNT_PREFERENCES") ||
      item.title === t("NOTIFICATIONS");

    return (
      <CustomButton
        title={item?.title}
        onPress={item?.action}
        pressableStyle={{
          flex: 1,
          marginTop: 10,
          borderRadius: 10,
          paddingVertical: 17,
          alignSelf: "stretch",
          backgroundColor: newDesignColors.white,
          borderColor: newDesignColors.borderColor,
          justifyContent: "flex-start",
        }}
        textVariant={
          item?.type === "logout"
            ? "mediumText14DeleteButtonColor"
            : "mediumText14Black"
        }
        suffixStyle={{ flex: 1, justifyContent: "space-between" }}
        prefix={
          showIcons ? (
            <Image
              w={16}
              h={16}
              alt=""
              mr={10}
              tintColor={newDesignColors.black}
              source={item?.icon}
            />
          ) : undefined
        }
        suffix={
          showIcons ? (
            <Image
              w={22}
              h={23}
              alt=""
              source={require("../../../assets/icons/arrow_drop_down_right.png")}
            />
          ) : undefined
        }
      />
    );
  }, []);

  return (
    <>
      {loading && <BgLoader />}
      <FlatList
        px={13}
        mt={10}
        bg={newDesignColors.white}
        data={actions}
        renderItem={renderItem}
      />
    </>
  );
};
