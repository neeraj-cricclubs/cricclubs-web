import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import { createEditPollThunk, getPollsThunk } from "../../api/thunks/HomeThunk";
import { ConditionalRender } from "../../components/ConditionalRender";
import { FormComponent } from "../../components/FormComponent";
import LoaderComponent from "../../components/LoaderComponent";
import { PostProfileInfo } from "../../components/PostProfileInfo";
import { SkipLoginComponent } from "../../components/SkipLoginComponent";
import { getSkipLogin } from "../../store/selector";
import { setPostPage } from "../../store/slices/homeSlice";
import { dispatch } from "../../store/store";
import { formInitialValues } from "./ManagePollScreen.helpers";
import {
  FormValues,
  ManagePollScreenProps,
} from "./ManagePollScreen.interface";

const validationSchema = Yup.object().shape({
  title: Yup.string().required("Title is required"),
  pollDesc: Yup.string().optional(),
  imageUrls: Yup.array(Yup.string()).optional(),
  options: Yup.array(Yup.string()).optional(),
});

export const ManagePollScreen = ({
  navigation,
  route,
}: ManagePollScreenProps<"ManagePollScreen">) => {
  const { mode, onSuccess, pollId, onSuccessCallBack } = route?.params ?? {};

  const skipLogin = useSelector(getSkipLogin);

  const [bgLoading, setBgLoading] = useState(false);
  const [loading, setLoading] = useState(!!pollId);
  const [values, setValues] = useState<FormValues>();
  const [initialValues, setInitialValues] = useState<FormValues>();
  const [selectedAudience, setSelectedAudience] = useState("public");
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  if (skipLogin) {
    return <SkipLoginComponent />;
  }

  const handleSubmit = async () => {
    if (values) {
      setBgLoading(true);
      const response = await unwrapResult(
        await dispatch(
          createEditPollThunk({
            data: {
              ...values,
              options: values?.options?.filter((item) => item !== ""),
              pollId,
            },
            pollId,
          })
        )
      );
      setBgLoading(false);
      if (response?.responseState) {
        dispatch(setPostPage(0));
        await onSuccess?.();
        onSuccessCallBack?.();
        navigation.goBack();
      } else {
        setIsButtonDisabled(false);
      }
    }
  };

  const getPollData = async () => {
    if (pollId) {
      setLoading(true);
      const response = await unwrapResult(
        await dispatch(getPollsThunk({ pollIds: [pollId] }))
      );
      if (response?.responseState) {
        const data = response?.data?.[0];
        setInitialValues({
          title: data?.title,
          pollDesc: data?.pollDesc,
          imageUrls: data?.imageUrlsStr?.split(","),
          options: data?.pollOptions?.map((item) => item?.pollOption),
        });
      } else {
        setInitialValues(formInitialValues);
      }
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pollId) getPollData();
    else setInitialValues(formInitialValues);
  }, []);

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <>
          {bgLoading && <LoaderComponent isFullScreen={true} />}
          <FormComponent<FormValues>
            validationSchema={validationSchema}
            initialValues={initialValues}
            onValuesChange={setValues}
            formConfig={[
              {
                renderType: "section",
                innerConfig: [
                  {
                    type: "empty",
                    render: (
                      <PostProfileInfo
                        getData={({ selectedAudience }) =>
                          setSelectedAudience(selectedAudience)
                        }
                        hidePoll
                      />
                    ),
                  },
                  { type: "textInput", identifier: "title", label: "Title" },
                  {
                    type: "textarea",
                    identifier: "pollDesc",
                    label: "Description",
                    required: false,
                  },
                  {
                    type: "fieldArray",
                    formArrayProps: {
                      showAddButton: true,
                      addButtonTitle: "Add Option",
                      objectToBeAdded: "",
                    },
                    fields: values?.options?.map((item, index) => [
                      {
                        type: "textInput",
                        label: `Option ${index + 1}`,
                        required: false,
                        identifier: `options.${index}`,
                      },
                    ]),
                    identifier: "options",
                  },
                  {
                    type: "upload",
                    identifier: "imageUrls",
                    required: false,
                    disableDocUpload: true,
                  },
                ],
              },
            ]}
            submitButtonTitle={
              mode === "Add" ? t("CREATE_POLL") : t("EDIT_POLL")
            }
            onSubmit={handleSubmit}
            isButtonDisabled={isButtonDisabled}
            setIsButtonDisabled={setIsButtonDisabled}
          />
        </>
      }
    />
  );
};
