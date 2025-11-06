import { createStackNavigator } from "@react-navigation/stack";
import React from "react";
import { ChangePasswordScreen } from "../screens/ChangePasswordScreen";
import { ForgotPasswordScreen } from "../screens/ForgotPasswordScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { SignupWithEmailScreen } from "../screens/SignupWithEmailScreen";
import { SignupWithMobileNumberScreen } from "../screens/SignupWithMobileNumberScreen";
import { TellUsAboutYourselfScreen } from "../screens/TellUsAboutYourselfScreen";
import { LOGIN_SCREEN } from "../utils/strings";

export type AuthStackParamList = {
  Login: undefined;
  ForgotPasswordScreen: undefined;
  ChangePasswordScreen: {
    email?: string;
    mobileNumber?: string;
    type?: "login" | "signup" | "signupWithMobileNumber" | "signupWithEmail";
    userId?: string;
    hideEmail?: boolean;
    countryCode?: string;
  };
  SignupWithMobileNumberScreen: undefined;
  SignupWithEmailScreen: { hideEmail?: boolean };
  TellUsAboutYourselfScreen: {
    type: "login" | "signup" | "signupWithMobileNumber" | "signupWithEmail";
    authToken: string;
    hideEmail?: boolean;
    userName?: string;
  };
};

const Stack = createStackNavigator<AuthStackParamList>();

const AuthStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name={LOGIN_SCREEN} component={LoginScreen} />
      <Stack.Screen
        name={"ForgotPasswordScreen"}
        component={ForgotPasswordScreen}
      />
      <Stack.Screen
        name={"ChangePasswordScreen"}
        component={ChangePasswordScreen}
      />
      <Stack.Screen
        name={"SignupWithMobileNumberScreen"}
        component={SignupWithMobileNumberScreen}
      />
      <Stack.Screen
        name={"SignupWithEmailScreen"}
        component={SignupWithEmailScreen}
      />
      <Stack.Screen
        name={"TellUsAboutYourselfScreen"}
        component={TellUsAboutYourselfScreen}
      />
    </Stack.Navigator>
  );
};

export default AuthStack;
