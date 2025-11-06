import { useToast } from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import * as Yup from "yup";
import { submitNinjaCasterContactFormThunk } from "../../api/thunks/ninjaCasterContactThunk";
import { getAllCountriesThunk } from "../../api/thunks/profileThunk";
import {
  CountryCodeComponent,
  CountrySelectValue,
} from "../../components/CountryCodeComponent";
import { FormComponent } from "../../components/FormComponent";
import LoaderComponent from "../../components/LoaderComponent";
import { ShowToast } from "../../components/ShowToast";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { Country } from "../Profile/EditPhoneNumberScreen/EditPhoneNumberScreen.interface";
import { formInitialValues } from "./NinjaCasterContactScreen.helpers";
import { NinjaCasterContactFormValues } from "./NinjaCasterContactScreen.interface";

const validationSchema = Yup.object().shape({
  name: Yup.string().required("Full Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  mobile: Yup.string().required("Mobile is required"),
  purpose: Yup.string().required("Purpose is required"),
  message: Yup.string().required("Message is required"),
});

export const NinjaCasterContactScreen = () => {
  const toast = useToast();
  const navigation = useNavigation();
  const { t } = useTranslation();

  const [values, setValues] = useState<NinjaCasterContactFormValues>();
  const [loading, setLoading] = useState(false);
  const [countries, setCountries] = useState<Country[]>([]);
  const [countryCode, setCountryCode] = useState<string>("");
  const [selectedCountry, setSelectedCountry] = useState<
    CountrySelectValue | undefined
  >(undefined);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const getData = async () => {
    setLoading(true);
    const res = unwrapResult(await dispatch(getAllCountriesThunk()));
    setSelectedCountry({
      id: res?.data?.[1]?.code,
      value: res?.data?.[1]?.name,
      mobileCode: res?.data?.[1]?.mobileCode,
    });
    setCountries(res?.data);
    setCountryCode(`+${res?.data?.[1]?.mobileCode}`);
    setLoading(false);
  };

  useEffect(() => {
    getData();
  }, []);

  const onSubmit = async () => {
    if (values) {
      setLoading(true);
      let data = { ...values };
      data.mobile = `${countryCode}${values?.mobile}`;
      const response = await dispatch(
        submitNinjaCasterContactFormThunk({ data })
      );

      if (response?.payload?.responseState) {
        ShowToast({
          title: t("NINJA_CASTER_CONTACT_REQUEST_SENT_SUCCESS"),
          toast,
          variant: "Success",
        });
        navigation.goBack();
      } else {
        setIsButtonDisabled(false);
        ShowToast({
          title: response?.payload?.errorMessage,
          toast,
          variant: "Error",
        });
      }
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <LoaderComponent isFullScreen={true} />}
      <FormComponent<NinjaCasterContactFormValues>
        formConfig={[
          { type: "textInput", identifier: "name", label: "Full Name" },
          { type: "textInput", identifier: "email", label: "Email" },
          {
            type: "empty",
            render: (
              <CountryCodeComponent
                containerStyle={{
                  height: 53,
                  backgroundColor: newDesignColors.white,
                  marginBottom: 2,
                }}
                style={{ marginBottom: 0 }}
                onSelect={(country) => {
                  country && setCountryCode(`+${country?.mobileCode}`);
                  setSelectedCountry(country);
                }}
                selectedCountry={selectedCountry}
                countries={countries}
                textVariant="mediumText12Black"
              />
            ),
          },
          {
            type: "textInput",
            identifier: "mobile",
            label: "Mobile Number",
            fieldProps: { keyboardType: "decimal-pad" },
          },
          { type: "textInput", identifier: "purpose", label: "Purpose" },
          { type: "textarea", identifier: "message", label: "Message" },
        ]}
        validationSchema={validationSchema}
        onValuesChange={setValues}
        onSubmit={onSubmit}
        initialValues={formInitialValues}
        isButtonDisabled={isButtonDisabled}
        setIsButtonDisabled={setIsButtonDisabled}
      />
    </>
  );
};
