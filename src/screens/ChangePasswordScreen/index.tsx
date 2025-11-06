import {
  EyeIcon,
  EyeOffIcon,
  HStack,
  Image,
  Pressable,
  ScrollView,
  Text,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import { StackNavigationProp } from "@react-navigation/stack";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  changePasswordThunk,
  loginWithUserNameThunk,
  registerUserWithEmailThunk,
  registerUserWithPhoneV1Thunk,
  sendOtpThunk,
  submitRegistrationOTPV1Thunk,
} from "../../api/thunks/loginThunk";
import CustomButton from "../../components/CustomButton";
import { FloatingInputWithOutEditIcon } from "../../components/FloatingInputWithOutEditIcon";
import { OtpScreen } from "../../components/Otp/OtpScreen";
import { ShowToast } from "../../components/ShowToast";
import { useCountdownTimer } from "../../hooks/useCountdownTimer";
import { AuthStackParamList } from "../../routes/AuthStack";
import {
  setError,
  setErrorTitle,
  setIsErrorModalOpen,
} from "../../store/slices/errorSlice";
import { setUserInStore } from "../../store/slices/LoginSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { customEvent } from "../../utils/analytics/analytics";
import {
  forgotPwdComplete,
  initForgotPwdOtp,
} from "../../utils/analytics/analyticsEvents";
import { storeValueForKey } from "../../utils/LocalStorage";
import { AUTH, ERROR, LOGIN_DETAILS } from "../../utils/strings";

interface ChangePasswordScreenProps {
  navigation: StackNavigationProp<AuthStackParamList, "ForgotPasswordScreen">;
}

export const ChangePasswordScreen = ({
  route,
  navigation,
}: ChangePasswordScreenProps) => {
  const {
    email = "",
    mobileNumber = "",
    type = "login",
    userId = "",
    hideEmail = false,
    countryCode = "",
  } = route.params;

  const { top: statusBarHeight } = useSafeAreaInsets();

  const toast = useToast();

  const { timer, showResendOtpButton, resetTimer } = useCountdownTimer();

  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [isChecked, setIsChecked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    setIsLoading(true);

    if (type === "login") {
      const res = unwrapResult(
        await dispatch(
          changePasswordThunk({
            otp,
            newPassword: password,
            emailOrMobile: email || mobileNumber,
          })
        )
      );

      if (res?.responseState) {
        // ShowToast({title: res?.data, variant: 'Success', toast});

        const loginResponse = unwrapResult(
          await dispatch(
            loginWithUserNameThunk({
              userName: email || mobileNumber,
              password,
            })
          )
        );

        if (loginResponse?.responseState) {
          const authToken = loginResponse?.data?.authToken;

          customEvent({
            event: "forgot_pwd_complete",
            payload: { ...forgotPwdComplete, userId: authToken },
            user_id: authToken,
          });

          storeValueForKey(AUTH, authToken);
          storeValueForKey(LOGIN_DETAILS, JSON.stringify(loginResponse?.data));
          dispatch(setUserInStore(authToken));

          ShowToast({
            title: t("PASSWORD_RESET_SUCCESSFUL"),
            variant: "Success",
            toast,
          });
        }
      } else {
        ShowToast({ title: res?.errorMessage, variant: "Error", toast });
      }
    } else if (
      type === "signup" ||
      type === "signupWithMobileNumber" ||
      type === "signupWithEmail"
    ) {
      const res = unwrapResult(
        await dispatch(
          submitRegistrationOTPV1Thunk({
            otp,
            userId: userId,
          })
        )
      );

      if (res?.responseState) {
        navigation.navigate("TellUsAboutYourselfScreen", {
          type: "signup",
          authToken: res?.data,
          hideEmail,
          userName: email || mobileNumber,
        });
      } else {
        ShowToast({
          title: res?.errorMessage ?? "Something Went Wrong",
          toast,
          variant: "Error",
        });
      }
    }

    setIsLoading(false);
  };

  const onClickResend = async () => {
    resetTimer();
    let res;
    if (type === "login") {
      res = unwrapResult(
        await dispatch(
          sendOtpThunk({ email: email, mobileNumber: mobileNumber })
        )
      );
    } else if (
      type === "signup" ||
      type === "signupWithMobileNumber" ||
      type === "signupWithEmail"
    ) {
      if (email && type === "signupWithEmail") {
        res = await unwrapResult(
          await dispatch(registerUserWithEmailThunk({ email }))
        );
      } else if (mobileNumber && type === "signupWithMobileNumber") {
        res = await unwrapResult(
          await dispatch(
            registerUserWithPhoneV1Thunk({
              phoneNumber: mobileNumber,
              countryCode,
            })
          )
        );
      }
    }

    if (!res?.responseState) {
      dispatch(setError(res?.errorMessage));
      dispatch(setErrorTitle(ERROR));
      dispatch(setIsErrorModalOpen(true));
    }
  };

  useEffect(() => {
    customEvent({
      event: "init_forgot_pwd_otp",
      payload: initForgotPwdOtp,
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
      <VStack mb={20} gap={10}>
        <Text textAlign="center" variant="boldText20Black">
          {email ? t("VERIFY_YOUR_EMAIL") : t("VERIFY_YOUR_MOBILE_NUMBER")}
        </Text>
        <Text textAlign="center" variant="regularText15Orange">
          {email ? email : mobileNumber}
        </Text>
      </VStack>

      <Text mb={40} textAlign="center" variant="mediumText12Black">
        {email
          ? t("OTP_HAS_BEEN_SENT_TO_EMAIL")
          : t("OTP_HAS_BEEN_SENT_TO_PHONE")}
      </Text>

      <OtpScreen setOtp={setOtp} />

      {type === "login" && (
        <FloatingInputWithOutEditIcon
          label={t("ENTER_NEW_PASSWORD")}
          value={password}
          autoCapitalize="none"
          onChange={setPassword}
          type={showPassword ? "text" : "password"}
          icon={showPassword ? EyeIcon : EyeOffIcon}
          onPressIcon={() => setShowPassword((prev) => !prev)}
          contentStyle={{
            marginBottom: 28,
          }}
        />
      )}

      {/* <Pressable
        mt={30}
        pl={12}
        pr={10}
        py={1}
        borderWidth={1}
        borderRadius={2}
        bg={newDesignColors.grey2}
        borderColor={newDesignColors.grey3}
        onPress={() => {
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

      <CustomButton
        title={type === "login" ? t("CHANGE_PASSWORD") : t("CONTINUE")}
        textVariant="boldText16White"
        onPress={handleSubmit}
        pressableStyle={{
          marginBottom: 30,
          alignSelf: "stretch",
          paddingVertical: 16,
        }}
        disabled={
          type === "login"
            ? !(otp?.length === 6 && password)
            : !(otp?.length === 6)
        }
        loading={isLoading}
      />

      <HStack alignItems="center" justifyContent="center">
        <Text variant="mediumText13Grey1">{t("DIDNT_GET_OTP")}</Text>
        <Pressable disabled={!showResendOtpButton} onPress={onClickResend}>
          <Text
            variant={
              showResendOtpButton ? "mediumText13Primary" : "mediumText13Grey1"
            }
          >
            {!showResendOtpButton ? ` ${t("RESENDSIN")}` : ` ${t("RESEND")}`}
          </Text>
        </Pressable>
        {!showResendOtpButton && (
          <Text ml={5} textAlign="right" variant="semiBoldText12Primary">
            {`${timer} Sec`}
          </Text>
        )}
      </HStack>
    </ScrollView>
  );
};
