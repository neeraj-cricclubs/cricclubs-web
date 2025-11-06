import { HStack, Text, useToast, VStack } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { FormikProps } from "formik";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import { getAllCountriesThunk } from "../../api/thunks/profileThunk";
import { createUpdateLeagueThunk } from "../../api/thunks/RegisterLeagueThunk";
import { getUserProfileDetailsThunk } from "../../api/thunks/userProfileThunk";
import { FormComponent } from "../../components/FormComponent";
import LoaderComponent from "../../components/LoaderComponent";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import {
  setError,
  setErrorTitle,
  setIsErrorModalOpen,
} from "../../store/slices/errorSlice";
import { setSelectedLeague } from "../../store/slices/leaguesSlice";
import { dispatch, ReducerState } from "../../store/store";
import { Club } from "../MyGamesScreen/LeaguesScreen";
import { Country } from "../Profile/EditPhoneNumberScreen/EditPhoneNumberScreen.interface";
import { SportsData } from "./CreateLeagueScreen.helpers";

const validationSchema = Yup.object().shape({
  leagueName: Yup.string().required("League Name is required"),
  sport: Yup.string().required("Sport is required"),
  email: Yup.string().required("Email is required"),
  city: Yup.string().required("City is required"),
  state: Yup.string().required("State is required"),
  country: Yup.string().required("Country is required"),
  phoneNumber: Yup.string().required("Phone Number is required"),
  noOfTeams: Yup.number().required("No of Teams is required"),
});

export const CreateLeagueScreen = ({
  navigation,
}: StackParamsList<"CreateLeagueScreen">) => {
  const userDetails = useSelector(
    (state: ReducerState) => state.userProfile.userProfileDetails
  );

  const [values, setValues] = useState<FormikProps>();
  const [isLoading, setIsLoading] = useState(true);
  const [countries, setCountries] = useState<Country[]>([]);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const toast = useToast();

  const getData = async () => {
    const [_, countriesRes] = await Promise.all([
      dispatch(getUserProfileDetailsThunk()).unwrap(),
      dispatch(getAllCountriesThunk()).unwrap(),
    ]);

    setCountries(countriesRes?.data);

    setIsLoading(false);
  };

  useEffect(() => {
    getData();
  }, []);

  const onClickSubmit = async () => {
    setIsLoading(true);

    const data: {
      name: string;
      sport: string | null;
      email: string;
      city: string;
      state: string;
      country: string;
      phone: string;
      estimatedCount: number;
    } = {
      name: values.leagueName,
      sport: values.sport || userDetails?.sportTypes?.[0],
      email: values.email || userDetails?.email || "",
      city: values.city,
      state: values.state,
      country: values.country,
      phone: values.phoneNumber || userDetails?.phone || "",
      estimatedCount: Number(values.noOfTeams),
    };

    const res = unwrapResult(await dispatch(createUpdateLeagueThunk({ data })));

    setIsLoading(false);

    if (res?.responseState) {
      if (values.sport === "Cricket") {
        const leagueDetails: Club = {
          clubId: res?.data?.clubId,
          clubName: values.leagueName,
          logo_file_path: undefined,
          location: `${values.city}, ${values.country}`,
          status: null,
          role: "Playing",
          isAcademy: 0,
          allowPlayerCustomId: 0,
          sport: values.sport,
        };

        dispatch(setSelectedLeague(leagueDetails));

        navigation.goBack();

        navigation?.navigate("LeagueTabs");
      } else {
        navigation.goBack();
      }

      dispatch(setError(res?.data?.message));
      dispatch(setErrorTitle(t("SUCCESS")));
      dispatch(setIsErrorModalOpen(true));
    } else {
      dispatch(setError(res?.errorMessage));
      dispatch(setErrorTitle(t("ERROR")));
      dispatch(setIsErrorModalOpen(true));
      setIsButtonDisabled(false);
    }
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
            {`${t("PROFILE_LOCKED1")} `}
          </Text>
          <Text variant="semiBoldText11Red" textAlign="center">
            {userDetails?.seriesLocked}
          </Text>
          <Text variant="semiBoldText11Primary" textAlign="center">
            {t("PROFILE_LOCKED2")}
          </Text>
        </HStack>
      )}
      <VStack flex={1}>
        <FormComponent
          validationSchema={validationSchema}
          initialValues={{
            leagueName: "",
            city: "",
            state: "",
            country: "",
            sport: userDetails?.sportTypes?.[0],
            phoneNumber: userDetails?.phone,
            email: userDetails?.email,
            noOfTeams: "",
          }}
          onValuesChange={setValues}
          formConfig={[
            {
              type: "textInput",
              identifier: "leagueName",
              label: t("ENTER_LEAGUE_NAME"),
            },
            {
              type: "selectModal",
              identifier: "sport",
              label: t("SPORT"),
              options: SportsData,
            },
            {
              type: "textInput",
              identifier: "email",
              label: t("ENTER_EMAIL"),
            },
            {
              type: "textInput",
              identifier: "city",
              label: t("ENTER_CITY"),
            },
            {
              type: "textInput",
              identifier: "state",
              label: t("ENTER_STATE"),
            },
            {
              type: "selectModal",
              identifier: "country",
              label: t("COUNTRY"),
              options: countries?.map((item) => ({
                id: item?.code,
                value: item?.name,
              })),
            },
            {
              type: "textInput",
              identifier: "phoneNumber",
              label: t("ENTER_PHONE_NUMBER"),
            },
            {
              type: "textInput",
              identifier: "noOfTeams",
              label: t("NO_OF_TEAMS"),
            },
          ]}
          onSubmit={onClickSubmit}
          isButtonDisabled={isButtonDisabled}
          setIsButtonDisabled={setIsButtonDisabled}
          submitButtonTitle={t("CREATE_LEAGUE")}
        />
      </VStack>
    </VStack>
  );
};
