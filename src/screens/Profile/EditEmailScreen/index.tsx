import { ScrollView, useToast } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useState } from "react";
import { sendOtpForNewEmailThunk } from "../../../api/thunks/profileThunk";
import CustomButton from "../../../components/CustomButton";
import { FloatingInput } from "../../../components/FloatingInput";
import LoaderComponent from "../../../components/LoaderComponent";
import { ShowToast } from "../../../components/ShowToast";
import { StackParamsList } from "../../../interfaces/NavigationInterface";
import { dispatch } from "../../../store/store";
import { t } from "i18next";

export const EditEmailScreen = ({
  navigation,
}: StackParamsList<"EditEmailScreen">) => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const toast = useToast();

  const onClickSendOtp = async () => {
    setIsLoading(true);

    const res = unwrapResult(
      await dispatch(
        sendOtpForNewEmailThunk({
          email,
        })
      )
    );

    if (res?.responseState) {
      navigation.navigate("ProfileOtpScreen", { email, type: "email" });
      ShowToast({ title: res?.data, variant: "Success", toast });
    } else {
      ShowToast({ title: res?.errorMessage, variant: "Error", toast });
    }

    setIsLoading(false);
  };

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <ScrollView px={13} pt={10} flex={1} keyboardShouldPersistTaps="handled">
      <FloatingInput
        label={t("EMAIL")}
        value={email}
        onChange={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeHolder={t("ENTER_YOUR_EMAIL_ADDRESS")}
      />

      <CustomButton
        title={t("SEND_OTP")}
        onPress={onClickSendOtp}
        pressableStyle={{ marginTop: 20 }}
      />
    </ScrollView>
  );
};
