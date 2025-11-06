import { useToast } from "@gluestack-ui/themed";
import { StackActions } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { FormikProps } from "formik";
import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import {
  createProSeriesThunk,
  updateProSeriesThunk,
} from "../../api/thunks/ManageAdvancedSeriesThunk";
import { getSeriesDetailsThunk } from "../../api/thunks/manageSeriesThunk";
import { ConditionalRender } from "../../components/ConditionalRender";
import { FormComponent } from "../../components/FormComponent";
import { FormConfigProps } from "../../components/FormComponent/FormComponent.interface";
import LoaderComponent from "../../components/LoaderComponent";
import { ShowToast } from "../../components/ShowToast";
import { getSelectedLeague } from "../../store/selector";
import { dispatch } from "../../store/store";
import { decrypt, encrypt } from "../../utils/common";
import { formInitialValues } from "./ManageAdvancedSeriesScreen.helpers";
import {
  AdvancedSeiresDetails,
  ManageAdvancedSeriesScreenProps,
} from "./ManageAdvancedSeriesScreen.interface";

export const ManageAdvancedSeriesScreen = ({
  navigation,
  route,
}: ManageAdvancedSeriesScreenProps<"ManageAdvancedSeriesScreen">) => {
  const { mode = "Add", seriesId } = route?.params ?? {};

  const [values, setValues] = useState<AdvancedSeiresDetails>();
  const selectedLeague = useSelector(getSelectedLeague);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initialValues, setInitialValues] = useState<AdvancedSeiresDetails>();
  const [loading, setLoading] = useState(mode === "Edit");
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const toast = useToast();

  const encryptedLeagueId = encrypt(String(selectedLeague?.clubId ?? ""));
  const encryptedSeriesId = encrypt(String(seriesId));

  const [formInstance, setFormInstance] =
    useState<FormikProps<AdvancedSeiresDetails>>(null);

  const onSubmitHandler = async (values: AdvancedSeiresDetails) => {
    setIsSubmitting(true);
    if (mode === "Add") {
      let payload = { ...values };

      payload.divisions = payload?.divisions?.map((item) => ({ name: item }));

      const response = await unwrapResult(
        await dispatch(
          createProSeriesThunk({
            data: { leagueId: encryptedLeagueId, ...payload },
          })
        )
      );

      if (response?.error) {
        ShowToast({ title: response?.message?.text, toast, variant: "Error" });
        setIsButtonDisabled(false);
      } else {
        ShowToast({
          title: response?.message?.text,
          toast,
          variant: "Success",
        });
        navigation.dispatch(
          StackActions.replace("ManageSeriesScreen", {
            mode: "Add",
            type: "advanced",
            seriesId: decrypt(response?.data?.id),
          })
        );
      }
    } else {
      const response = await unwrapResult(
        await dispatch(
          updateProSeriesThunk({
            seriesId: encryptedSeriesId,
            data: { leagueId: encryptedLeagueId, ...values },
          })
        )
      );

      if (response?.error) {
        ShowToast({ title: response?.message?.text, toast, variant: "Error" });
        setIsButtonDisabled(false);
      } else {
        ShowToast({
          title: response?.message?.text,
          toast,
          variant: "Success",
        });
        navigation.goBack();
      }
    }

    setIsSubmitting(false);
  };

  const getSeriesDetailsHandler = useCallback(async () => {
    const response = await unwrapResult(
      await dispatch(
        getSeriesDetailsThunk({
          leagueId: encryptedLeagueId,
          seriesId: encryptedSeriesId,
        })
      )
    );
    setInitialValues({ name: response?.name ?? "" } as any);
    setLoading(false);
  }, [formInstance, encryptedLeagueId, encryptedSeriesId]);

  const formConfig: (
    | FormConfigProps<AdvancedSeiresDetails>
    | FormConfigProps<AdvancedSeiresDetails>[]
  )[] =
    mode === "Add"
      ? [
          { type: "textInput", identifier: "name", label: "Series Name" },
          { type: "datePicker", identifier: "startDate", label: "Start Date" },
          {
            type: "textInput",
            identifier: "divisionCount",
            label: "No. of Divisions",
            fieldProps: { keyboardType: "decimal-pad" },
          },
          {
            type: "fieldArray",
            identifier: "divisions",
            formArrayProps: {
              enableDelete: true,
              deleteCallbackWithoutConfirmation: () => {
                formInstance?.setFieldValue(
                  "divisionCount",
                  `${(Number(values?.divisionCount) ?? 0) - 1}`
                );
              },
            },
            fields: Array.from(
              { length: values?.divisionCount ?? 0 },
              (_, i) => ""
            )?.map((item, index) => [
              {
                type: "textInput",
                label: `Division ${index + 1}`,
                identifier: `divisions.${index}` as keyof AdvancedSeiresDetails,
              },
            ]),
          },
        ]
      : [{ type: "textInput", identifier: "name", label: "Series Name" }];

  const validationSchema =
    mode === "Add"
      ? Yup.object().shape({
          name: Yup.string().required("Series Name is required"),
          startDate: Yup.date()
            .required("Start Date is required")
            .typeError("Start Date must be a valid date"),
          divisionCount: Yup.number()
            .required("No. of Divisions is required")
            .integer("No. of Divisions must be an integer")
            .min(1, "There must be at least 1 division"),
          divisions: Yup.array()
            .of(Yup.string().required("Division name is required"))
            .required(),
        })
      : Yup.string().required("Series Name is required");

  useEffect(() => {
    if (mode === "Edit") {
      getSeriesDetailsHandler();
    } else {
      setInitialValues(formInitialValues);
    }
  }, []);

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <>
          {isSubmitting && <LoaderComponent isFullScreen={true} />}
          <FormComponent<AdvancedSeiresDetails>
            formConfig={formConfig}
            onValuesChange={setValues}
            initialValues={initialValues}
            getFormRef={setFormInstance}
            validationSchema={validationSchema}
            onSubmit={onSubmitHandler}
            isButtonDisabled={isButtonDisabled}
            setIsButtonDisabled={setIsButtonDisabled}
            submitButtonTitle={mode === "Edit" ? "Submit" : "Continue"}
          />
        </>
      }
    />
  );
};
