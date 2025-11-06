import {
  HStack,
  Image,
  Pressable,
  Text,
  useToast,
  VStack,
} from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { FormikProps } from "formik";
import { t } from "i18next";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import { updateUserProfileThunk } from "../../../api/thunks/profileThunk";
import { getUserProfileDetailsThunk } from "../../../api/thunks/userProfileThunk";
import { AdBanner } from "../../../components/AdComponent/AdBanner";
import { FormComponent } from "../../../components/FormComponent";
import LoaderComponent from "../../../components/LoaderComponent";
import { ShowToast } from "../../../components/ShowToast";
import { StackParamsList } from "../../../interfaces/NavigationInterface";
import { dispatch, ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { stickyFooterAdUnitId } from "../../../utils/constants";
import {
  PROFILE_DETAILS_UPDATED,
  PROFILE_LOCKED1,
  PROFILE_LOCKED2,
} from "../../../utils/strings";
import {
  battingStyleData,
  bowlingStyleData,
  genderData,
  playingRoleData,
} from "./EditProfileScreen.helpers";

const validationSchema = Yup.object().shape({
  firstName: Yup.string().required("First Name is required"),
  lastName: Yup.string().required("Last Name is required"),
  dateOfBirth: Yup.string().required("Date of Birth is required"),
  gender: Yup.string(),
  mobileNumber: Yup.string(),
  email: Yup.string(),
  playingRole: Yup.string(),
  battingStyle: Yup.string(),
  bowlingStyle: Yup.string(),
});

export const EditProfileScreen = ({
  navigation,
}: StackParamsList<"EditProfileScreen">) => {
  const userDetails = useSelector(
    (state: ReducerState) => state.userProfile.userProfileDetails
  );

  const [values, setValues] = useState<FormikProps>();
  const [isLoading, setIsLoading] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const toast = useToast();

  const getData = async () => {
    setIsLoading(true);
    await dispatch(getUserProfileDetailsThunk({}));
    setIsLoading(false);
  };

  useEffect(() => {
    getData();
  }, []);

  const onClickSubmit = async () => {
    setIsLoading(true);

    const data: {
      firstName: string;
      lastName: string;
      dateOfBirth: string | null;
      gender: string | null;
      playingRole: string | null;
      battingStyle: string | null;
      bowlingStyle: string | null;
    } = {
      gender: values.gender || userDetails?.gender || "",
      lastName: values.lastName || userDetails?.lastName,
      firstName: values.firstName || userDetails?.firstName,
      playingRole: values.playingRole || userDetails?.playingRole || "",
      dateOfBirth:
        values?.dateOfBirth && values.dateOfBirth.trim() !== ""
          ? moment(values?.dateOfBirth).format("MM-DD-YYYY")
          : userDetails?.dateOfBirth || null,
      battingStyle: values.battingStyle || userDetails?.battingStyle || "",
      bowlingStyle: values.bowlingStyle || userDetails?.bowlingStyle || "",
    };

    const res = unwrapResult(await dispatch(updateUserProfileThunk({ data })));

    if (res?.responseState) {
      navigation.goBack();
      ShowToast({ title: PROFILE_DETAILS_UPDATED, variant: "Success", toast });
    } else {
      setIsButtonDisabled(false);
      ShowToast({ title: res?.errorMessage, variant: "Error", toast });
    }

    setIsLoading(false);
  };

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <VStack flex={1}>
      {userDetails?.playerProfileLocked && (
        <HStack
          justifyContent="center"
          alignItems="center"
          flexWrap="wrap"
          py={10}
        >
          <Text variant="semiBoldText11Primary" textAlign="center">
            {`${PROFILE_LOCKED1} `}
          </Text>
          <Text variant="semiBoldText11Red" textAlign="center">
            {userDetails?.seriesLocked}
          </Text>
          <Text variant="semiBoldText11Primary" textAlign="center">
            {PROFILE_LOCKED2}
          </Text>
        </HStack>
      )}
      <VStack flex={1}>
        <FormComponent
          validationSchema={validationSchema}
          initialValues={{
            firstName: userDetails?.firstName,
            lastName: userDetails?.lastName,
            dateOfBirth: moment(
              userDetails?.dateOfBirth,
              "DD/MM/YYYY",
              true
            ).toISOString(),
            gender: userDetails?.gender,
            mobileNumber: userDetails?.phone,
            email: userDetails?.email,
            playingRole: userDetails?.playingRole,
            battingStyle: userDetails?.battingStyle,
            bowlingStyle: userDetails?.bowlingStyle,
          }}
          onValuesChange={setValues}
          formConfig={[
            {
              type: "textInput",
              identifier: "firstName",
              label: t("FIRST_NAME"),
              readonly: userDetails?.playerProfileLocked,
            },
            {
              type: "textInput",
              identifier: "lastName",
              label: t("LAST_NAME"),
              readonly: userDetails?.playerProfileLocked,
            },
            {
              type: "datePicker",
              identifier: "dateOfBirth",
              label: t("DATE_OF_BIRTH"),
            },
            {
              type: "selectModal",
              identifier: "gender",
              label: t("GENDER"),
              options: genderData,
            },
            {
              type: "empty",
              identifier: "mobileNumber",
              label: t("MOBILE"),
              render: (
                <DummyInputComponent
                  label={t("MOBILE")}
                  value={userDetails?.phone}
                  onPress={() => {
                    navigation.navigate("EditPhoneNumberScreen");
                  }}
                />
              ),
            },
            {
              type: "empty",
              identifier: "email",
              label: t("EMAIL"),
              render: (
                <DummyInputComponent
                  label={t("EMAIL")}
                  value={userDetails?.email}
                  onPress={() => {
                    navigation.navigate("EditEmailScreen");
                  }}
                />
              ),
            },
            {
              type: "selectModal",
              identifier: "playingRole",
              label: t("PLAYING_ROLE"),
              options: playingRoleData,
            },
            {
              type: "selectModal",
              identifier: "battingStyle",
              label: t("BATTING_STYLE"),
              options: battingStyleData,
            },
            {
              type: "selectModal",
              identifier: "bowlingStyle",
              label: t("BOWLING_STYLE"),
              options: bowlingStyleData,
            },
          ]}
          onSubmit={onClickSubmit}
          isButtonDisabled={isButtonDisabled}
          setIsButtonDisabled={setIsButtonDisabled}
        />
      </VStack>

      <AdBanner adUnitId={stickyFooterAdUnitId[0].id} />

      {/* <CustomButton title={SUBMIT} onPress={onClickSubmit} /> */}
    </VStack>
  );
};

const DummyInputComponent = ({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string;
  onPress: () => void;
}) => {
  return (
    <Pressable onPress={onPress}>
      <VStack
        h={53}
        py={10}
        px={15}
        rounded={15}
        borderWidth={1}
        justifyContent="center"
        bg={newDesignColors.white}
        borderColor={newDesignColors.borderColor}
      >
        <HStack alignItems="center" justifyContent="space-between">
          <VStack>
            <Text variant={value ? "mediumText" : "mediumText12Black"}>
              {label}
            </Text>
            {value && (
              <VStack h={28} justifyContent="center">
                <Text variant={"mediumText12Black"}>{value}</Text>
              </VStack>
            )}
          </VStack>
          <Image
            h={23}
            w={23}
            alt=""
            source={require("../../../../assets/icons/edit.png")}
          />
        </HStack>
      </VStack>
    </Pressable>
  );
};
