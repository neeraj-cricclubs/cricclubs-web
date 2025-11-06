import {
  Image,
  Pressable,
  ScrollView,
  Text,
  useToast,
} from "@gluestack-ui/themed";
import { StackNavigationProp } from "@react-navigation/stack";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { RecaptchaHandles } from "react-native-recaptcha-that-works";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { sendOtpThunk } from "../../api/thunks/loginThunk";
import CustomButton from "../../components/CustomButton";
import { FloatingInputWithOutEditIcon } from "../../components/FloatingInputWithOutEditIcon";
import { ShowToast } from "../../components/ShowToast";
import { AuthStackParamList } from "../../routes/AuthStack";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { customEvent } from "../../utils/analytics/analytics";
import {
  initForgotPwd,
  initForgotPwdEmail,
  initForgotPwdPhone,
} from "../../utils/analytics/analyticsEvents";
import { validateEmail } from "./ForgotPasswordScreen.helpers";

const TEST_SITE_KEY = "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI";

const BASE_URL = "https://core-prod-origin.cricclubs.com";
const SITE_KEY = "6Lc8JAoTAAAAANpHXYwfH80dUXfpBoaT775XI2ae";

interface ForgotPasswordScreenProps {
  navigation: StackNavigationProp<AuthStackParamList, "ForgotPasswordScreen">;
}

export const ForgotPasswordScreen = ({
  navigation,
}: ForgotPasswordScreenProps) => {
  const { top: statusBarHeight } = useSafeAreaInsets();

  const toast = useToast();

  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mobileNumber, setMobileNumber] = useState("");
  const [isChecked, setIsChecked] = useState(false);
  const [showError, setShowError] = useState({ email: true, error: false });

  const onChangeEmail = (e: string) => {
    if (e?.length > 0) {
      const res = validateEmail(e);
      setShowError({ error: false, email: res });
    } else {
      setShowError({ error: false, email: true });
    }
    setEmail(e);
  };

  const handleSubmit = async () => {
    if (!email && !mobileNumber) {
      setShowError((prev) => ({ ...prev, error: true }));
      return;
    }

    setShowError((prev) => ({ ...prev, error: false }));

    setIsLoading(true);

    const res = unwrapResult(
      await dispatch(sendOtpThunk({ email: email, mobileNumber: mobileNumber }))
    );

    if (res?.responseState) {
      navigation.navigate("ChangePasswordScreen", { email, mobileNumber });
      ShowToast({ title: res?.data, variant: "Success", toast });
    } else {
      ShowToast({ title: res?.errorMessage, variant: "Error", toast });
    }

    setIsLoading(false);
  };

  const size = "invisible"; // 'invisible' | 'compact' | 'normal'

  const [key, setKey] = useState("<none>");

  const $recaptcha = useRef<RecaptchaHandles>();

  const handleOpenPress = useCallback(() => {
    $recaptcha.current.open();
  }, []);

  const [recaptchaValue, setRecaptchaValue] = useState("[empty]");
  const [expired, setExpired] = useState("false");

  useEffect(() => {
    customEvent({
      event: "init_forgot_pwd",
      payload: initForgotPwd,
    });
  }, []);

  return (
    <ScrollView
      flex={1}
      bg={newDesignColors.white}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        paddingHorizontal: 13,
        paddingTop: statusBarHeight,
      }}
    >
      <Image
        mb={7}
        h={98}
        alt=""
        mt={22}
        w={200}
        alignSelf="center"
        source={require("../../../assets/icons/logo2.png")}
      />
      <Text mb={21} variant="boldText20Black">
        {t("CHANGE_PASSWORD")}
      </Text>

      <Text mb={25} variant="mediumText12Black">
        {t("VALIDATE_YOUR_IDENTITY")}
      </Text>

      <FloatingInputWithOutEditIcon
        label={t("EMAIL")}
        onChange={onChangeEmail}
        value={email}
        autoCapitalize="none"
        keyboardType="email-address"
        onclickFocused={() => {
          customEvent({
            event: "init_forgot_pwd_email",
            payload: initForgotPwdEmail,
          });
        }}
      />

      {!showError?.email && (
        <Text mt={8} variant="mediumText9Red">
          {t("ENATER_A_VALID_EMAIL_ADDRESS")}
        </Text>
      )}

      <Text my={15} textAlign="center" variant="mediumText14Primary">
        {t("OR")}
      </Text>

      <FloatingInputWithOutEditIcon
        label={t("MOBILE_NUMBER")}
        value={mobileNumber}
        onChange={setMobileNumber}
        keyboardType="number-pad"
        onclickFocused={() => {
          customEvent({
            event: "init_forgot_pwd_phone",
            payload: initForgotPwdPhone,
          });
        }}
      />

      {/* <Pressable
        mt={32}
        pl={12}
        pr={10}
        py={1}
        borderWidth={1}
        borderRadius={2}
        bg={newDesignColors.grey2}
        borderColor={newDesignColors.grey3}
        onPress={() => {
          // handleSend();
          handleOpenPress();
          setIsChecked(prev => !prev);
        }}>
        <HStack alignItems="center" justifyContent="space-between">
          <CheckBox
            label={I_AM_NOT_A_ROBOT}
            checked={isChecked}
            onPress={setIsChecked}
            style={{
              flex: 1,
              paddingBottom: 0,
              justifyContent: 'flex-start',
            }}
            labelStyle={{marginLeft: 14}}
            labelVariant="mediumText14Black"
            checkBoxStyle={{width: 24, height: 24, borderRadius: 2}}
          />

          <Image
            source={require('../../../assets/icons/recaptcha.png')}
            alt=""
            w={56}
            h={59}
          />
        </HStack>
      </Pressable> */}

      {/* <Recaptcha
        ref={$recaptcha}
        lang="en"
        // headerComponent={
        //   <SafeAreaView>
        //     <Button title="Close on header" onPress={handleClosePress} />
        //   </SafeAreaView>
        // }
        // footerComponent={
        //   <SafeAreaView>
        //     <Button title="Close on footer" onPress={handleClosePress} />
        //   </SafeAreaView>
        // }
        siteKey="6Le7-FciAAAAACnKxo3JECtz17LYl2VjJgC17ydG"
        baseUrl="http://127.0.0.1"
        size={size}
        theme="light"
        onLoad={() => console.log('onLoad event')}
        onClose={() => console.log('onClose event')}
        onError={err => {
          console.log('error', err);
          console.log('onError event');
        }}
        onExpire={() => console.log('onExpire event')}
        onVerify={token => {
          console.log('onVerify event', token);
          setKey(token);
        }}
      /> */}

      {showError?.error && (
        <Text mt={8} variant="mediumText9Red">
          {t("EMAIL_OR_MOBILE_NUMBER_REQUIRED")}
        </Text>
      )}

      <CustomButton
        title={t("SEND_OTP")}
        textVariant="boldText16White"
        onPress={handleSubmit}
        pressableStyle={{
          marginTop: 28,
          marginBottom: 30,
          alignSelf: "stretch",
          paddingVertical: 16,
        }}
        loading={isLoading}
      />

      <Pressable
        py={6}
        px={9}
        borderWidth={1}
        borderRadius={8}
        alignSelf="center"
        borderColor={newDesignColors.primaryColor}
        onPress={() => navigation.goBack()}
      >
        <Text variant="mediumText10Primary">{t("BACK")}</Text>
      </Pressable>
    </ScrollView>
  );
};
