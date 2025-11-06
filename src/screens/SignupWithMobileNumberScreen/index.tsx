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
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { registerUserWithPhoneV1Thunk } from "../../api/thunks/loginThunk";
import { getAllCountriesThunk } from "../../api/thunks/profileThunk";
import { CheckBox } from "../../components/CheckBox";
import {
  CountryCodeComponent,
  CountrySelectValue,
} from "../../components/CountryCodeComponent";
import CustomButton from "../../components/CustomButton";
import { FloatingInputWithOutEditIcon } from "../../components/FloatingInputWithOutEditIcon";
import LoaderComponent from "../../components/LoaderComponent";
import { ShowToast } from "../../components/ShowToast";
import { AuthStackParamList } from "../../routes/AuthStack";
import {
  setError,
  setErrorTitle,
  setIsErrorModalOpen,
} from "../../store/slices/errorSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { isNumber } from "../../utils/common";
import {
  PRIVACY_POLICY_URL,
  TERMS_AND_CONDITIONS,
} from "../../utils/constants";
import { OOPS } from "../../utils/strings";
import { openLink } from "../LoginScreen";
import { Country } from "../Profile/EditPhoneNumberScreen/EditPhoneNumberScreen.interface";

interface SignupScreenProps {
  navigation: StackNavigationProp<AuthStackParamList, "Login">;
}

export const SignupWithMobileNumberScreen = ({
  navigation,
}: SignupScreenProps) => {
  const { t } = useTranslation();
  const toast = useToast();

  const { top: statusBarHeight } = useSafeAreaInsets();

  const [isLoading, setIsLoading] = useState(false);
  const [mobileNumber, setMobileNumber] = useState("");
  const [countries, setCountries] = useState<Country[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<
    CountrySelectValue | undefined
  >(undefined);
  const [errors, setErrors] = useState({
    mobileNumber: "",
    country: "",
  });
  const [checked, setChecked] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);

  const getData = async () => {
    setIsLoading(true);
    const res = unwrapResult(await dispatch(getAllCountriesThunk()));
    setCountries(res?.data);
    setIsLoading(false);
  };

  useEffect(() => {
    getData();
  }, []);

  const handleSignUp = async () => {
    let hasErrors = false;
    const newErrors = { mobileNumber: "", country: "" };

    // Validate mobile number
    if (mobileNumber?.length < 1) {
      newErrors.mobileNumber = "Mobile number is required";
      hasErrors = true;
    }

    // Validate country selection
    if (!selectedCountry) {
      newErrors.country = "Please select a country";
      hasErrors = true;
    }

    // Set all errors at once
    setErrors(newErrors);

    // Return early if there are validation errors
    if (hasErrors) {
      return;
    }

    if (!checked) {
      ShowToast({
        title: "Please accept the Terms of service and Privacy policy",
        toast,
        variant: "Error",
      });
      return;
    }

    // Proceed with sign up if no errors
    setSignupLoading(true);
    try {
      const res = unwrapResult(
        await dispatch(
          registerUserWithPhoneV1Thunk({
            phoneNumber: mobileNumber,
            countryCode: selectedCountry?.id || "",
          })
        )
      );

      if (res?.responseState) {
        navigation.navigate("ChangePasswordScreen", {
          mobileNumber: mobileNumber,
          type: "signupWithMobileNumber",
          userId: res?.data,
          countryCode: selectedCountry?.id || "",
        });
      } else {
        dispatch(setError(res?.errorMessage));
        dispatch(setErrorTitle(OOPS));
        dispatch(setIsErrorModalOpen(true));
      }
    } catch (error) {
      console.error("Sign up error:", error);
      // Handle sign up error here
    } finally {
      setSignupLoading(false);
    }
  };

  const handleCountrySelect = (country: CountrySelectValue | undefined) => {
    setSelectedCountry(country);
    if (country) {
      // Clear country error immediately when country is selected
      setErrors((prev) => ({ ...prev, country: "" }));
    }
  };

  return (
    <ScrollView
      flex={1}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        paddingHorizontal: 13,
        paddingTop: statusBarHeight,
        flexGrow: 1,
        justifyContent: "space-between",
      }}
      bg={newDesignColors.white}
      nestedScrollEnabled={true}
    >
      {isLoading && <LoaderComponent isFullScreen />}
      <VStack>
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

        <CountryCodeComponent
          countries={countries}
          error={errors.country}
          onSelect={handleCountrySelect}
          selectedCountry={selectedCountry}
        />

        <FloatingInputWithOutEditIcon
          label={t("MOBILE_NUMBER")}
          value={mobileNumber}
          required={true}
          onChange={(value) => {
            if (isNumber(value?.[value?.length - 1])) {
              setMobileNumber(value);
            }
            if (value?.length > 0) {
              setErrors((prev) => ({ ...prev, mobileNumber: "" }));
            } else {
              setErrors((prev) => ({
                ...prev,
                mobileNumber: "Mobile number is required",
              }));
            }
          }}
          keyboardType="number-pad"
          error={errors.mobileNumber}
        />

        <HStack mt={26} gap={10} pr={10} alignItems="center">
          <CheckBox
            style={{ paddingBottom: 0 }}
            checked={checked}
            onPress={setChecked}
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
            marginTop: 26,
            marginBottom: 31,
            paddingVertical: 16,
            alignSelf: "stretch",
          }}
          loading={signupLoading}
        />

        <Pressable
          mb={26}
          alignSelf="center"
          onPress={() => navigation.navigate("SignupWithEmailScreen")}
        >
          <Text variant="semiBoldText12Primary">
            {t("CLICK_HERE_TO_REGISTER_USING_EMAIL")}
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
      </VStack>

      {/* Terms section - this will be pushed to the bottom */}
    </ScrollView>
  );
};
