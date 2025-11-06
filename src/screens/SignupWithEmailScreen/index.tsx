import {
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
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { registerUserWithEmailThunk } from "../../api/thunks/loginThunk";
import { CheckBox } from "../../components/CheckBox";
import CustomButton from "../../components/CustomButton";
import { FloatingInputWithOutEditIcon } from "../../components/FloatingInputWithOutEditIcon";
import { ShowToast } from "../../components/ShowToast";
import { AuthStackParamList } from "../../routes/AuthStack";
import {
  setError,
  setErrorTitle,
  setIsErrorModalOpen,
} from "../../store/slices/errorSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  PRIVACY_POLICY_URL,
  TERMS_AND_CONDITIONS,
} from "../../utils/constants";
import { OOPS } from "../../utils/strings";
import { openLink } from "../LoginScreen";

interface RegisterWithEmailScreenProps {
  navigation: StackNavigationProp<AuthStackParamList, "Login">;
}

export const SignupWithEmailScreen = ({
  navigation,
  route,
}: RegisterWithEmailScreenProps) => {
  const { t } = useTranslation();
  const toast = useToast();

  const { top: statusBarHeight } = useSafeAreaInsets();

  const [email, setEmail] = useState("");
  const [error, setEmailError] = useState("");
  const [checked, setChecked] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);

  const handleSignUp = async () => {
    if (email?.length < 1) {
      setEmailError("Email is required");
      return;
    } else {
      if (!checked) {
        ShowToast({
          title: "Please accept the Terms of service and Privacy policy",
          toast,
          variant: "Error",
        });
        return;
      }

      setEmailError("");
      setSignupLoading(true);
      const response = await unwrapResult(
        await dispatch(registerUserWithEmailThunk({ email }))
      );

      if (response?.responseState) {
        navigation.navigate("ChangePasswordScreen", {
          type: "signupWithEmail",
          userId: response?.data,
          email,
          hideEmail: true,
        });
      } else {
        dispatch(setError(response?.errorMessage ?? ""));
        dispatch(setErrorTitle(OOPS));
        dispatch(setIsErrorModalOpen(true));
      }

      setSignupLoading(false);
    }
  };

  return (
    <VStack flex={1} bg={newDesignColors.white}>
      <ScrollView
        flex={1}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 13,
          paddingTop: statusBarHeight,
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
        <Text mb={25} variant="semiBoldText20Black">
          {t("CREATE_ACCOUNT")}
        </Text>

        <FloatingInputWithOutEditIcon
          value={email}
          autoCapitalize="none"
          onChange={(value) => {
            setEmail(value);
            if (value?.length > 0) {
              setEmailError("");
            } else {
              setEmailError("Email is required");
            }
          }}
          keyboardType="email-address"
          label={t("ENTER_EMAIL")}
          error={error}
        />

        <HStack mt={26} alignItems="center" pr={10} mb={26} gap={10}>
          <CheckBox
            checked={checked}
            onPress={setChecked}
            style={{ paddingBottom: 0 }}
          />
          <HStack pr={23} flexWrap="wrap" justifyContent="flex-start">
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
        </HStack>

        <CustomButton
          title={t("SIGN_UP")}
          onPress={handleSignUp}
          textVariant="boldText16White"
          pressableStyle={{
            marginBottom: 31,
            paddingVertical: 16,
            alignSelf: "stretch",
          }}
          loading={signupLoading}
        />

        <Pressable
          mb={26}
          alignSelf="center"
          onPress={() => navigation.navigate("SignupWithMobileNumberScreen")}
        >
          <Text variant="semiBoldText12Primary">
            {t("CLICK_HERE_TO_REGISTER_USING_MOBILE_NUMBER")}
          </Text>
        </Pressable>

        <HStack justifyContent="center">
          <Text variant="semiBoldText12Grey1">
            {t("ALREADY_HAVE_AN_ACCOUNT")}
          </Text>
          <Pressable onPress={() => navigation.navigate("Login")}>
            <Text variant="semiBoldText12Primary">{t("SIGN_IN")}</Text>
          </Pressable>
        </HStack>
      </ScrollView>
    </VStack>
  );
};
