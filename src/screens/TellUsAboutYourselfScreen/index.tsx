import { Image, Text, useToast, VStack } from "@gluestack-ui/themed";
import { StackNavigationProp } from "@react-navigation/stack";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Yup from "yup";
import {
  loginWithUserNameThunk,
  updateRegisteredUserThunk,
} from "../../api/thunks/loginThunk";
import { getNotificationsCountThunk } from "../../api/thunks/notificationThunk";
import { FormComponent } from "../../components/FormComponent";
import LoaderComponent from "../../components/LoaderComponent";
import { ShowToast } from "../../components/ShowToast";
import { AuthStackParamList } from "../../routes/AuthStack";
import {
  setLoginDetails,
  setSessionExpired,
  setSkipLoginInStore,
  setUserInStore,
} from "../../store/slices/LoginSlice";
import { dispatch } from "../../store/store";
import { LOGIN_ERROR_MSGS } from "../../utils/constants";
import { storeValueForKey } from "../../utils/LocalStorage";
import { AUTH, LOGIN_DETAILS } from "../../utils/strings";

interface TellUsAboutYourselfScreenProps {
  navigation: StackNavigationProp<
    AuthStackParamList,
    "TellUsAboutYourselfScreen"
  >;
}

export const formInitialValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
};

export interface TellUsAboutYourselfFormValues {
  firstName: string;
  lastName: string;
  email?: string;
  password: string;
}

export const TellUsAboutYourselfScreen = ({
  route,
  navigation,
}: TellUsAboutYourselfScreenProps) => {
  const { authToken = "", hideEmail = false, userName = "" } = route.params;

  const validationSchema = Yup.object().shape({
    firstName: Yup.string().required("First Name is required"),
    lastName: Yup.string().required("Last Name is required"),
    email: hideEmail
      ? Yup.string().nullable().optional()
      : Yup.string().email("Invalid email").required("Email is required"),
    password: Yup.string().required("Password is required"),
  });

  const toast = useToast();

  const { t } = useTranslation();

  const { top: statusBarHeight } = useSafeAreaInsets();

  const [isLoading, setIsLoading] = useState(false);
  const [values, setValues] = useState<TellUsAboutYourselfFormValues>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const handleSubmit = async () => {
    setIsLoading(true);
    let data: TellUsAboutYourselfFormValues = {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    };

    data.firstName = values?.firstName;
    data.lastName = values?.lastName;
    data.email = values?.email;
    data.password = values?.password;

    const res = await unwrapResult(
      await dispatch(updateRegisteredUserThunk({ ...data, authToken }))
    );
    if (res?.responseState) {
      // navigation.navigate("Login");

      const loginResponse = unwrapResult(
        await dispatch(
          loginWithUserNameThunk({
            userName: userName || "",
            password: values?.password,
          })
        )
      );
      if (loginResponse?.responseState) {
        const authToken = loginResponse?.data?.authToken;

        storeValueForKey(AUTH, authToken);
        dispatch(setLoginDetails(loginResponse?.data));
        storeValueForKey(LOGIN_DETAILS, JSON.stringify(loginResponse?.data));
        dispatch(setUserInStore(authToken));
        storeValueForKey("skipLogin", "");
        dispatch(setSkipLoginInStore(false));
        await dispatch(getNotificationsCountThunk());
      } else {
        setIsButtonDisabled(false);
        ShowToast({
          title: loginResponse?.errorMessage,
          variant: "Error",
          toast,
        });
      }
    } else if (
      res?.errorCode === "RD404" ||
      res?.errorCode === "RE001" ||
      LOGIN_ERROR_MSGS.includes(res?.errorMessage)
    ) {
      dispatch(setSessionExpired(true));
      navigation.navigate("Login");
      setIsButtonDisabled(false);
    }
    setIsLoading(false);
  };

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <VStack flex={1} pt={statusBarHeight}>
      <FormComponent<TellUsAboutYourselfFormValues>
        formConfig={[
          {
            type: "empty",
            render: (
              <>
                <Image
                  mb={6}
                  h={98}
                  alt=""
                  mt={22}
                  w={200}
                  alignSelf="center"
                  source={require("../../../assets/icons/logo2.png")}
                />
                <Text mb={10} variant="semiBoldText20Black">
                  {t("TELL_US_ABOUT_YOURSELF")}
                </Text>
              </>
            ),
          },
          { type: "textInput", identifier: "firstName", label: "First Name" },
          { type: "textInput", identifier: "lastName", label: "Last Name" },
          !hideEmail && {
            type: "textInput",
            identifier: "email",
            label: "Email",
          },
          { type: "textInput", identifier: "password", label: "Password" },
        ].filter(Boolean)}
        onSubmit={handleSubmit}
        onValuesChange={setValues}
        initialValues={formInitialValues}
        validationSchema={validationSchema}
        hideSubmitButton={false}
        showErrorsInToast={true}
        isButtonDisabled={isButtonDisabled}
        setIsButtonDisabled={setIsButtonDisabled}
      />
    </VStack>
  );
};
