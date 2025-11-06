import { ScrollView, Text, useToast } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import {
  updateEmailThunk,
  updateMobileThunk,
} from "../../api/thunks/profileThunk";
import CustomButton from "../../components/CustomButton";
import LoaderComponent from "../../components/LoaderComponent";
import { OtpScreen } from "../../components/Otp/OtpScreen";
import { ShowToast } from "../../components/ShowToast";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { getUserDetails } from "../../store/selector";
import { setUserInStore } from "../../store/slices/LoginSlice";
import { setUserDetails } from "../../store/slices/userProfileSlice";
import { dispatch } from "../../store/store";
import { storeValueForKey } from "../../utils/LocalStorage";
import { AUTH } from "../../utils/strings";

export const ProfileOtpScreen = ({
  route,
  navigation,
}: StackParamsList<"ProfileOtpScreen">) => {
  const {
    email = "",
    mobileNumber = "",
    countryCode = "",
    type = "",
  } = route.params;

  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const userDetails = useSelector(getUserDetails);

  const toast = useToast();

  const validateOtp = async () => {
    setIsLoading(true);

    let res;

    if (type === "email") {
      res = unwrapResult(await dispatch(updateEmailThunk({ otp, email })));
    } else {
      res = unwrapResult(
        await dispatch(updateMobileThunk({ otp, countryCode, mobileNumber }))
      );
    }

    if (res?.responseState) {
      if (type === "email") {
        dispatch(setUserDetails({ ...userDetails, email }));
      } else {
        dispatch(setUserDetails({ ...userDetails, phone: mobileNumber }));
      }
      dispatch(setUserInStore(res?.data));
      storeValueForKey(AUTH, res?.data);
      navigation.navigate("EditProfileScreen");
      ShowToast({
        title:
          type === "email"
            ? t("EMAIL_UPDATED_SUCCESSFULLY")
            : t("MOBILE_NUMBER_UPDATED_SUCCESSFULLY"),
        variant: "Success",
        toast,
      });
    } else {
      ShowToast({ title: res?.errorMessage, variant: "Error", toast });
    }

    setIsLoading(false);
  };

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <ScrollView px={13} pt={10} flex={1} keyboardShouldPersistTaps="handled">
      <Text mb={10} variant="semiBoldText13Primary">
        {t("OTP_VALIDATION")}
      </Text>

      <OtpScreen
        otp={otp}
        setOtp={setOtp}
        containerStyle={{ backgroundColor: "transparent" }}
      />

      <CustomButton title={t("SUBMIT")} onPress={validateOtp} />
    </ScrollView>
  );
};
