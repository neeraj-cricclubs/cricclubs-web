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
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Linking, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";
import { loginWithUserNameThunk } from "../../api/thunks/loginThunk";
import { getNotificationsCountThunk } from "../../api/thunks/notificationThunk";
import CustomButton from "../../components/CustomButton";
import { FloatingInputWithOutEditIcon } from "../../components/FloatingInputWithOutEditIcon";
import { ShowToast } from "../../components/ShowToast";
import { AuthStackParamList } from "../../routes/AuthStack";
import {
  setLoginDetails,
  setSkipLoginInStore,
  setUserInStore,
} from "../../store/slices/LoginSlice";
import { AppDispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { customEvent } from "../../utils/analytics/analytics";
import {
  initLogin,
  initSkipLogin,
  loginSuccessful,
  loginUnsuccessful,
} from "../../utils/analytics/analyticsEvents";
import {
  PRIVACY_POLICY_URL,
  TERMS_AND_CONDITIONS,
} from "../../utils/constants";
import { storeValueForKey } from "../../utils/LocalStorage";
import { AUTH, LOGIN_DETAILS } from "../../utils/strings";

interface LoginScreenProps {
  navigation: StackNavigationProp<AuthStackParamList, "Login">;
}

export const openLink = async (url: string) => {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      console.error(`Cannot open URL: ${url}`);
    }
  } catch (error) {
    console.error("An error occurred while trying to open the URL:", error);
  }
};

export const LoginScreen = ({ navigation }: LoginScreenProps) => {
  const { t } = useTranslation();

  const dispatch = useDispatch<AppDispatch>();
  const toast = useToast();

  const { top: statusBarHeight } = useSafeAreaInsets();

  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ userName: "", password: "" });

  const handleLogin = async () => {
    if (userName?.length < 1) {
      customEvent({
        event: "login_unsuccessful",
        payload: loginUnsuccessful,
      });

      setErrors((prev) => ({ ...prev, userName: "User Name is required" }));
    } else if (password?.length < 1) {
      customEvent({
        event: "login_unsuccessful",
        payload: loginUnsuccessful,
      });

      setErrors((prev) => ({ ...prev, password: "Password is required" }));
    } else {
      setErrors({ userName: "", password: "" });
      setIsLoading(true);
      const loginResponse = unwrapResult(
        await dispatch(loginWithUserNameThunk({ userName, password }))
      );
      if (loginResponse?.responseState) {
        const authToken = loginResponse?.data?.authToken;
        customEvent({
          event: "login_successful",
          payload: { ...loginSuccessful, userId: authToken },
          user_id: authToken,
        });

        storeValueForKey(AUTH, authToken);
        dispatch(setLoginDetails(loginResponse?.data));
        storeValueForKey(LOGIN_DETAILS, JSON.stringify(loginResponse?.data));
        dispatch(setUserInStore(authToken));
        storeValueForKey("skipLogin", "");
        dispatch(setSkipLoginInStore(false));
        await dispatch(getNotificationsCountThunk());
      } else {
        customEvent({
          event: "login_unsuccessful",
          payload: loginUnsuccessful,
        });

        ShowToast({
          title: loginResponse?.errorMessage,
          variant: "Error",
          toast,
        });
      }

      setIsLoading(false);
    }
  };

  const skipLogin = useCallback(() => {
    customEvent({
      event: "init_skip_login",
      payload: initSkipLogin,
    });
    dispatch(setSkipLoginInStore(true));
    storeValueForKey("skipLogin", JSON.stringify(true));
  }, []);

  useEffect(() => {
    customEvent({
      event: "init_login",
      payload: { ...initLogin },
    });
  }, []);

  return (
    <ScrollView
      flex={1}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 13,
        paddingTop: statusBarHeight,
        paddingBottom: 80,
        backgroundColor: newDesignColors.white,
      }}
    >
      <Image
        mb={6}
        h={98}
        alt=""
        mt={22}
        w={200}
        alignSelf="center"
        source={require("../../../assets/icons/logo2.png")}
      />
      <Text mb={25} variant="boldText20Black">
        {t("WELCOME_BACK")}
      </Text>

      <FloatingInputWithOutEditIcon
        value={userName}
        autoCapitalize="none"
        onChange={(value) => {
          if (value?.length > 0) {
            setErrors((prev) => ({ ...prev, userName: "" }));
          } else {
            setErrors((prev) => ({
              ...prev,
              userName: "User Name is required",
            }));
          }
          setUserName(value);
        }}
        keyboardType="email-address"
        label={t("USER_NAME_PLACEHOLDER")}
        contentStyle={{ marginBottom: 21 }}
        isDefaultFocused={true}
        error={errors.userName}
      />
      <FloatingInputWithOutEditIcon
        label={t("PASSWORD")}
        value={password}
        autoCapitalize="none"
        onChange={(value) => {
          if (value?.length > 0) {
            setErrors((prev) => ({ ...prev, password: "" }));
          } else {
            setErrors((prev) => ({
              ...prev,
              password: "Password is required",
            }));
          }
          setPassword(value);
        }}
        contentStyle={{ marginBottom: 22 }}
        type={showPassword ? "text" : "password"}
        icon={showPassword ? EyeIcon : EyeOffIcon}
        onPressIcon={() => setShowPassword((prev) => !prev)}
        error={errors.password}
      />

      <Pressable
        mb={10}
        alignSelf="flex-end"
        onPress={() => navigation.navigate("ForgotPasswordScreen")}
      >
        <Text variant="semiBoldText12Primary">{t("FORGOT_PASSWORD")}</Text>
      </Pressable>

      <CustomButton
        title={t("LOGIN")}
        onPress={handleLogin}
        textVariant="boldText16White"
        pressableStyle={{ paddingVertical: 16, alignSelf: "stretch" }}
        loading={isLoading}
      />

      <CustomButton
        title={t("SIGN_UP")}
        onPress={() => navigation.navigate("SignupWithEmailScreen")}
        textVariant="boldText16Primary"
        pressableStyle={{
          paddingVertical: 16,
          alignSelf: "stretch",
          marginTop: 10,
          backgroundColor: newDesignColors.white,
        }}
        disabled={isLoading}
      />

      <HStack mt={25} mb={30} flexWrap="wrap" justifyContent="center">
        <Text variant="mediumText12Grey1">
          {t("BY_CONTINUING_YOU_AGREE_TO_CRICCLUBS")}
        </Text>
        <Pressable onPress={() => openLink(TERMS_AND_CONDITIONS)}>
          <Text variant="semiBoldText12Primary">{` ${t(
            "TERMS_OF_SERVICES"
          )}`}</Text>
        </Pressable>
        <Text variant="mediumText12Grey1">{` ${t("AND")} `}</Text>

        <Pressable onPress={() => openLink(PRIVACY_POLICY_URL)}>
          <Text variant="semiBoldText12Primary">{t("PRIVACY_POLICY")}</Text>
        </Pressable>
      </HStack>
      <VStack position="absolute" bottom={20} left={0} right={0}>
        <Pressable alignSelf="center" onPress={skipLogin}>
          <Text variant="semiBoldText12Primary">{t("EXPLORE_AS_GUEST")}</Text>
        </Pressable>
      </VStack>
    </ScrollView>
  );
};
