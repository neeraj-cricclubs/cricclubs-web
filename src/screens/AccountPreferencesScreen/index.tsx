import { FlatList, Image, Text } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import {
  deleteUserAccountThunk,
  updateUserStatusThunk,
} from "../../api/thunks/loginThunk";
import { AdBanner } from "../../components/AdComponent/AdBanner";
import { ChangePasswordComponent } from "../../components/ChangePasswordComponent";
import CustomButton from "../../components/CustomButton";
import LoaderComponent from "../../components/LoaderComponent";
import ModalComponent from "../../components/ModalComponent";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { setError, setErrorTitle, setIsErrorModalOpen } from "../../store/slices/errorSlice";
import {
  setIsLanguageModalOpen,
  setLoginDetails,
  setSkipLoginInStore,
  setUserInStore,
} from "../../store/slices/LoginSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { stickyFooterAdUnitId } from "../../utils/constants";
import { storeValueForKey } from "../../utils/LocalStorage";
import { AUTH, ERROR, LOGIN_DETAILS, SOMETHING_WRONG } from "../../utils/strings";
import { ActionsProps } from "./AccountPreferencesScreen.interface";

export const AccountPreferencesScreen = ({
  navigation,
}: StackParamsList<"AccountPreferencesScreen">) => {
  const { t, i18n } = useTranslation();

  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const actions: ActionsProps[] = useMemo(
    () =>
      [
        {
          id: 1,
          title: t("PERSONAL_INFORMATION"),
          action: () => navigation.navigate("EditProfileScreen"),
        },
        {
          id: 2,
          title: t("CHANGE_PASSWORD"),
          action: () => setOpenModal(true),
        },
        Platform.OS !== "web" && {
          id: 3,
          title: t("LANGUAGE"),
          action: () => dispatch(setIsLanguageModalOpen(true)),
        },
        {
          id: 4,
          title: t("DELETE_ACCOUNT"),
          action: () => setShowDeleteModal(true),
          type: "logout",
        },
      ].filter(Boolean),
    [t, i18n.language]
  );

  const renderItem = useCallback(({ item }: { item: ActionsProps }) => {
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
        prefixStyle={{ flex: 1, justifyContent: "space-between" }}
        suffix={
          <Image
            w={22}
            h={23}
            alt=""
            alignSelf="flex-end"
            source={require("../../../assets/icons/arrow_drop_down_right.png")}
          />
        }
      />
    );
  }, []);

  return loading ? (
    <LoaderComponent />
  ) : (
    <>
      <ChangePasswordComponent
        openModal={openModal}
        setOpenModal={setOpenModal}
      />

      <FlatList
        px={13}
        data={actions}
        bg={newDesignColors.white}
        renderItem={renderItem}
      />

      {showDeleteModal && (
        <ModalComponent
          leftButtonTitle={t("NO")}
          rightButtonTitle={t("YES")}
          showModal={showDeleteModal}
          headerTitle={t("DELETE_ACCOUNT")}
          onClose={() => setShowDeleteModal(false)}
          onClickOk={async () => {
            setLoading(true);
            setShowDeleteModal(false);

            await dispatch(updateUserStatusThunk());

            const res = await unwrapResult(await dispatch(deleteUserAccountThunk()));
            if (res?.responseState) {
              dispatch(setLoginDetails(undefined));
              storeValueForKey(LOGIN_DETAILS);
              storeValueForKey(AUTH);
              storeValueForKey("skipLogin", "");
              dispatch(setUserInStore(""));
              dispatch(setSkipLoginInStore(false));
            } else {
              if (res?.errorCode === "IPE500") {
                dispatch(setError(SOMETHING_WRONG));
              } else {
                dispatch(setError(res?.errorMessage));
              }
              dispatch(setErrorTitle(ERROR));
              dispatch(setIsErrorModalOpen(true));
            }
            setLoading(false);
          }}
          onClickCancel={() => setShowDeleteModal(false)}
          contentStyle={{ width: "80%" }}
        >
          <Text variant="mediumText15DotColor" lineHeight={27}>
            {t("DELETE_USER_MESSAGE")}
          </Text>
        </ModalComponent>
      )}

      <AdBanner style={{ backgroundColor: newDesignColors.white }} adUnitId={stickyFooterAdUnitId[0].id} />
    </>
  );
};
