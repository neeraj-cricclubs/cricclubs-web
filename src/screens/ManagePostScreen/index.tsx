import { Pressable } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useEffect, useRef, useState } from "react";
import { Keyboard, Platform } from "react-native";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import {
  createPostThunk,
  editPostThunk,
  getPostByIdThunk,
} from "../../api/thunks/HomeThunk";
import { getScoreCardSummaryThunk } from "../../api/thunks/scoreCardsThunk";
import { ConditionalRender } from "../../components/ConditionalRender";
import { FormComponent } from "../../components/FormComponent";
import LoaderComponent from "../../components/LoaderComponent";
import { PostProfileInfo } from "../../components/PostProfileInfo";
import { ScorecardSummaryComponent } from "../../components/ScorecardSummaryComponent";
import { SkipLoginComponent } from "../../components/SkipLoginComponent";
import { getSkipLogin, getUserLoginDetails } from "../../store/selector";
import { setPostPage } from "../../store/slices/homeSlice";
import { dispatch } from "../../store/store";
import {
  appendHashtagsToHTML,
  convertToPayload,
  formInitialValues,
} from "./ManagePostScreen.helpers";
import {
  FormValues,
  ManagePostScreenProps,
} from "./ManagePostScreen.interface";

const validationSchema = Yup.object().shape({
  content: Yup.string().required("Content is required"),
  imageUrl: Yup.array(Yup.string()).optional(),
});

type Option = {
  id: string;
  title: string;
  value: string;
};

export const ManagePostScreen = ({
  navigation,
  route,
}: ManagePostScreenProps<"ManagePostScreen">) => {
  const { mode, onSuccess, onSuccessCallBack, postId, post, clubId, matchId } =
    route?.params ?? {};

  const skipLogin = useSelector(getSkipLogin);
  const loggedInUserDetails = useSelector(getUserLoginDetails);

  const [bgLoading, setBgLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [values, setValues] = useState<FormValues>();
  const [initialValues, setInitialValues] = useState<FormValues>();
  const [selectedAudience, setSelectedAudience] = useState("public");
  const [scorecardSummary, setScorecardSummary] = useState({});
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const editorRef = useRef<any>();

  if (skipLogin) {
    return <SkipLoginComponent />;
  }

  const handleSubmit = async () => {
    if (values) {
      setBgLoading(true);
      const payload = convertToPayload(values);

      let data;

      if (mode === "Edit" && postId) {
        data = { ...payload, shareWith: selectedAudience, postId };
      } else {
        data = { ...payload, shareWith: selectedAudience };

        if (clubId) {
          data.clubId = clubId;
          data.matchId = matchId;
        }
      }

      let response;
      if (mode === "Edit" && postId) {
        response = await unwrapResult(
          await dispatch(
            editPostThunk({
              postId,
              data: { ...payload, shareWith: selectedAudience, postId },
            })
          )
        );
      } else {
        const data = { ...payload, shareWith: selectedAudience };

        if (clubId) {
          data.clubId = clubId;
          data.matchId = matchId;
        }

        response = await unwrapResult(
          await dispatch(
            createPostThunk({
              data,
            })
          )
        );
      }

      if (response?.responseState) {
        dispatch(setPostPage(0));
        onSuccess?.();
        onSuccessCallBack?.(data);
        if (!post) navigation.goBack();
      } else {
        setIsButtonDisabled(false);
      }
      setBgLoading(false);
    }
  };

  const getPostData = async () => {
    setIsLoading(true);
    const response = await unwrapResult(
      await dispatch(getPostByIdThunk({ postId }))
    );
    if (response?.responseState) {
      const data = response?.data;
      setInitialValues({
        content: appendHashtagsToHTML(data?.content, data?.hashTags),
        imageUrl: data?.imageUrl?.split(","),
      });
      setSelectedAudience(response?.data?.shareWith ?? "public");
    } else {
      setInitialValues(formInitialValues);
    }
    setIsLoading(false);
  };

  const getDataHandler = async () => {
    if (post && mode === "Add") {
      setIsLoading(true);

      const scorecardSummaryResponse = await unwrapResult(
        await dispatch(
          getScoreCardSummaryThunk({
            clubId: Number(clubId),
            matchId: Number(matchId),
          })
        )
      );

      setScorecardSummary(scorecardSummaryResponse?.data);

      setInitialValues({
        content: post,
        imageUrl: [],
      });

      setIsLoading(false);
    }
    if (mode === "Edit") await getPostData();
    else {
      setIsLoading(false);
      setInitialValues(formInitialValues);
    }
  };

  useEffect(() => {
    getDataHandler();
  }, []);

  return (
    <ConditionalRender
      condition={isLoading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <>
          {bgLoading && <LoaderComponent isFullScreen={true} />}
          {Platform.OS === "ios" ? (
            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                editorRef?.current?.blur();
              }}
            >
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
                            initialValue={initialValues?.shareWith}
                          />
                        ),
                      },
                      {
                        type: "textEditor",
                        identifier: "content",
                        label: `What's on your mind, ${loggedInUserDetails?.fName} ${loggedInUserDetails?.lName}?`,
                        placeholder: "Write here.....",
                        editorRef,
                      },
                      {
                        type: "empty",
                        render: (
                          <ConditionalRender
                            condition={!!clubId && !!matchId}
                            ifTrue={
                              <ScorecardSummaryComponent
                                scoreCardSummary={scorecardSummary}
                              />
                            }
                            ifFalse={<></>}
                          />
                        ),
                      },
                      {
                        type: "upload",
                        identifier: "imageUrl",
                        disableDocUpload: true,
                        required: false,
                      },
                    ],
                  },
                ]}
                submitButtonTitle={
                  mode === "Add" ? t("CREATE_POST") : t("EDIT_POST")
                }
                onSubmit={handleSubmit}
                isButtonDisabled={isButtonDisabled}
                setIsButtonDisabled={setIsButtonDisabled}
              />
            </Pressable>
          ) : (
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
                          initialValue={initialValues?.shareWith}
                        />
                      ),
                    },
                    // Platform.OS !== "web" &&
                    {
                      type: "textEditor",
                      identifier: "content",
                      label: `What's on your mind, ${loggedInUserDetails?.fName} ${loggedInUserDetails?.lName}?`,
                      placeholder: "Write here.....",
                      editorRef,
                    },
                    {
                      type: "empty",
                      render: (
                        <ConditionalRender
                          condition={!!clubId && !!matchId}
                          ifTrue={
                            <ScorecardSummaryComponent
                              scoreCardSummary={scorecardSummary}
                            />
                          }
                          ifFalse={<></>}
                        />
                      ),
                    },
                    {
                      type: "upload",
                      identifier: "imageUrl",
                      disableDocUpload: true,
                      required: false,
                    },
                  ].filter(Boolean),
                },
              ]}
              submitButtonTitle={
                mode === "Add" ? t("CREATE_POST") : t("EDIT_POST")
              }
              onSubmit={handleSubmit}
              isButtonDisabled={isButtonDisabled}
              setIsButtonDisabled={setIsButtonDisabled}
            />
          )}
        </>
      }
    />
  );
};
