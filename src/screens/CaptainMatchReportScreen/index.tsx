import { HStack, Text, useToast, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import * as yup from "yup";
import {
  getCaptainReport,
  submitCaptainMatchReportThunk,
} from "../../api/thunks/captainMatchReportThunk";
import { FormComponent } from "../../components/FormComponent";
import { FormConfigProps } from "../../components/FormComponent/FormComponent.interface";
import LoaderComponent from "../../components/LoaderComponent";
import { ShowToast } from "../../components/ShowToast";
import { AppStackParamList } from "../../routes/AppStack";
import {
  getMatchInfo,
  getMatchInfoHeaders,
  getSelectedMatch,
} from "../../store/selector";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { getNumbersData } from "../../utils/commentUtils";
import { CLUB_IDS } from "../../utils/constants";
import {
  convertToPayload,
  formInitialValues,
  getMatcheDetails,
  relativeRatingData,
  transformData,
} from "./CaptainMatchReportScreen.helpers";
import {
  CaptainMatchReportDataProps,
  MatchReportValues,
  RenderMatchDetailsProps,
} from "./CaptainMatchReportScreen.interface";

export const RenderMatchDetails = ({
  data,
}: {
  data: RenderMatchDetailsProps[];
}) => (
  <VStack px={10}>
    {data?.map((item, index) => (
      <HStack
        alignItems="center"
        py={10}
        justifyContent="space-between"
        flex={1}
        borderBottomWidth={index !== data?.length - 1 ? 1 : 0}
        borderBottomColor={newDesignColors.borderColor}
      >
        <Text variant="mediumText10DotColor" flex={1}>
          {item?.title}
        </Text>
        <Text variant="semiBoldMediumText10Black" flex={1}>
          {item?.value}
        </Text>
      </HStack>
    ))}
  </VStack>
);

export const CaptainMatchReportScreen = () => {
  const selectedMatch = useSelector(getSelectedMatch);
  const matchInfo = useSelector(getMatchInfo);
  const matchInfoHeaders = useSelector(getMatchInfoHeaders);

  const toast = useToast();
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const [loading, setLoading] = useState(true);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [matchData, setMatchData] = useState<CaptainMatchReportDataProps>();
  const [values, setValues] = useState<MatchReportValues>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initialValues, setInitialValues] = useState<MatchReportValues>();

  const thresholdRating = 3;

  const getCaptainReportHandler = async () => {
    setLoading(true);
    const response = await unwrapResult(
      await dispatch(
        getCaptainReport({
          // fixtureId: encrypt(String(matchInfo?.fixtureId ?? "")),
          // leagueId: encrypt(String(selectedMatch?.clubId ?? "")),
          clubId: String(selectedMatch?.clubId),
          matchId: String(selectedMatch?.matchId),
          fixtureId: matchInfo?.fixtureId,
        })
      )
    );
    if (response?.error) {
      setInitialValues(formInitialValues);
    } else {
      setMatchData(response?.data);
      setInitialValues(transformData(response?.data ?? {}));
    }

    setLoading(false);
  };

  const UmpireHeader = ({ umpire }: { umpire: "1" | "2" }) => (
    <VStack gap={10}>
      <Text variant="mediumText12Black">{`Umpire ${umpire} ${
        matchInfoHeaders?.[`umpire${umpire}Name`]
          ? `: ${matchInfoHeaders?.[`umpire${umpire}Name`]}`
          : ""
      }`}</Text>
      <Text variant="semiBoldText10DotColor">{`ASSESSMENT`}</Text>
      <Text variant="mediumText10DotColor">{`Assess each umpire on the Follwing`}</Text>
    </VStack>
  );

  const isGermanLeague = useMemo(
    () => CLUB_IDS.includes(selectedMatch?.clubId ?? 0),
    [CLUB_IDS, selectedMatch]
  );

  const ratingData = getNumbersData(isGermanLeague ? 10 : 5);

  const isRatingBelowThreshold = (key: keyof MatchReportValues) =>
    values?.[key] !== "" && Number(values?.[key] ?? 0) < thresholdRating;

  const getUmpireAssessementConfig = (
    umpire: "1" | "2"
  ): FormConfigProps<MatchReportValues>[] => {
    const key = umpire === "1" ? "One" : "Two";
    return [
      {
        type: "empty",
        render: <UmpireHeader umpire={umpire} />,
      },
      {
        type: "timePicker",
        identifier: `umpire${key}ArrivalTime`,
        title: `Umpire ${umpire} Arrival Time`,
        label: "Start Time",
      },
      {
        type: "selectModal",
        identifier: `umpire${key}Asses`,
        label: isGermanLeague ? t("DCB_CAP_QUESTION1") : "Knowledge of Laws",
        options: ratingData,
      },
      {
        type: isRatingBelowThreshold(`umpire${key}Asses`)
          ? "textInput"
          : "empty",
        identifier: `umpire${key}AssesFeedback`,
        label: "Feedback",
      },
      {
        type: "selectModal",
        identifier: `umpire${key}Asses1`,
        label: isGermanLeague
          ? t("DCB_CAP_QUESTION2")
          : "Laws / Playing Conditions",
        options: ratingData,
      },
      {
        type: isRatingBelowThreshold(`umpire${key}Asses1`)
          ? "textInput"
          : "empty",
        identifier: `umpire${key}Asses1Feedback`,
        label: "Feedback",
      },
      {
        type: "selectModal",
        identifier: `umpire${key}Asses2`,
        label: isGermanLeague ? t("DCB_CAP_QUESTION3") : "Match Management",
        options: ratingData,
      },
      {
        type: isRatingBelowThreshold(`umpire${key}Asses2`)
          ? "textInput"
          : "empty",
        identifier: `umpire${key}Asses2Feedback`,
        label: "Feedback",
      },
      {
        type: "selectModal",
        identifier: `umpire${key}Asses3`,
        label: isGermanLeague ? t("DCB_CAP_QUESTION4") : "Decision Making",
        options: ratingData,
      },
      {
        type: isRatingBelowThreshold(`umpire${key}Asses3`)
          ? "textInput"
          : "empty",
        identifier: `umpire${key}Asses3Feedback`,
        label: "Feedback",
      },
      {
        type: "selectModal",
        identifier: `umpire${key}Asses4`,
        label: isGermanLeague ? t("DCB_CAP_QUESTION5") : "Punctuality",
        options: ratingData,
      },
      {
        type: isRatingBelowThreshold(`umpire${key}Asses4`)
          ? "textInput"
          : "empty",
        identifier: `umpire${key}Asses4Feedback`,
        label: "Feedback",
      },

      {
        renderType: "section",
        renderTypeTitle: "Feedback",
        renderTypeDescription:
          "please provide any additional feedback that you would highlight on this official to the cricket association",
        innerConfig: [
          {
            type: "textarea",
            identifier: `umpire${key}FeedBack`,
            label: "Feedback",
            required: false,
          },
        ],
      },
    ];
  };

  const onSubmitHandler = async (values: MatchReportValues) => {
    setIsSubmitting(true);
    let data = convertToPayload(values);

    if (matchInfoHeaders?.umpire1Name)
      data = { ...data, u1Name: matchInfoHeaders?.umpire1Name };

    if (matchInfoHeaders?.umpire2Name)
      data = { ...data, u2Name: matchInfoHeaders?.umpire2Name };

    const response = await unwrapResult(
      await dispatch(
        submitCaptainMatchReportThunk({
          data: { ...matchData, ...data },
          // fixtureId: encrypt(String(matchInfo?.fixtureId ?? "")),
          // leagueId: encrypt(String(selectedMatch?.clubId ?? "")),
          matchId: String(selectedMatch?.matchId),
          clubId: String(selectedMatch?.clubId),
        })
      )
    );

    // if (response?.error)
    if (!response?.responseState) {
      setIsButtonDisabled(false);
      ShowToast({
        title:
          //  response?.message?.text,
          response?.errorMessage,
        toast,
        variant: "Error",
      });
    } else {
      ShowToast({
        // title: response?.message?.text,
        title: response?.data,
        toast,
        variant: "Success",
      });
      navigation.goBack();
    }
    setIsSubmitting(false);
  };

  useEffect(() => {
    getCaptainReportHandler();
  }, []);

  const validationSchema = yup.object().shape({
    umpireOneArrivalTime: yup
      .string()
      .required("Umpire 1 Arrival Time is required"),

    umpireOneAsses: yup.string().required("Required"),

    umpireOneAssesFeedback: isRatingBelowThreshold("umpireOneAsses")
      ? yup.string().required("Required")
      : yup.string().optional(),

    umpireOneAsses1: yup.string().required("Required"),
    umpireOneAsses1Feedback: isRatingBelowThreshold("umpireOneAsses1")
      ? yup.string().required("Required")
      : yup.string().optional(),

    umpireOneAsses2: yup.string().required("Required"),
    umpireOneAsses2Feedback: isRatingBelowThreshold("umpireOneAsses2")
      ? yup.string().required("Required")
      : yup.string().optional(),

    umpireOneAsses3: yup.string().required("Required"),
    umpireOneAsses3Feedback: isRatingBelowThreshold("umpireOneAsses3")
      ? yup.string().required("Required")
      : yup.string().optional(),

    umpireOneAsses4: yup.string().required("Required"),
    umpireOneAsses4Feedback: isRatingBelowThreshold("umpireOneAsses4")
      ? yup.string().required("Required")
      : yup.string().optional(),

    umpireOneFeedBack: yup.string().nullable().optional(),

    umpireTwoArrivalTime: yup
      .string()
      .required("Umpire 2 Arrival Time is required"),

    umpireTwoAsses: yup.string().required("Required"),
    umpireTwoAssesFeedback: isRatingBelowThreshold("umpireTwoAsses")
      ? yup.string().required("Required")
      : yup.string().optional(),

    umpireTwoAsses1: yup.string().required("Required"),
    umpireTwoAsses1Feedback: isRatingBelowThreshold("umpireTwoAsses1")
      ? yup.string().required("Required")
      : yup.string().optional(),

    umpireTwoAsses2: yup.string().required("Required"),
    umpireTwoAsses2Feedback: isRatingBelowThreshold("umpireTwoAsses2")
      ? yup.string().required("Required")
      : yup.string().optional(),

    umpireTwoAsses3: yup.string().required("Required"),
    umpireTwoAsses3Feedback: isRatingBelowThreshold("umpireTwoAsses3")
      ? yup.string().required("Required")
      : yup.string().optional(),

    umpireTwoAsses4: yup.string().required("Required"),
    umpireTwoAsses4Feedback: isRatingBelowThreshold("umpireTwoAsses4")
      ? yup.string().required("Required")
      : yup.string().optional(),

    umpireTwoFeedBack: yup.string().nullable().optional(),

    scorerFeedback: yup.string().nullable(),
    venueFeedback: yup.string().nullable(),
    otherFeedbacks: yup.string().nullable(),
    rating: isGermanLeague
      ? yup.string().optional()
      : yup.string().required("Relative Rating of Umpires is required"),
    anyOtherComment: yup.string().nullable().optional(),
    docLinks: yup.array(yup.string()).optional(),
  });

  return (
    <VStack flex={1}>
      {(isSubmitting || loading) && <LoaderComponent isFullScreen={true} />}
      <FormComponent<MatchReportValues>
        formConfig={[
          matchData && {
            renderType: "dropdown",
            renderTypeTitle: "Match Details",
            render: (
              <RenderMatchDetails data={getMatcheDetails(matchData) ?? []} />
            ),
          },
          {
            renderType: "dropdown",
            renderTypeTitle: `Umpire Assessment ${
              matchInfoHeaders?.umpire1Name
                ? `- ${matchInfoHeaders?.umpire1Name}`
                : ""
            }`,
            innerConfig: [...getUmpireAssessementConfig("1")],
          },
          {
            renderType: "dropdown",
            renderTypeTitle: `Umpire Assessment ${
              matchInfoHeaders?.umpire2Name
                ? `- ${matchInfoHeaders?.umpire2Name}`
                : ""
            }`,
            innerConfig: [...getUmpireAssessementConfig("2")],
          },
          {
            renderType: "dropdown",
            renderTypeTitle: "Other Feedbacks",

            innerConfig: isGermanLeague
              ? [
                  {
                    type: "textarea",
                    identifier: "anyOtherComment",
                    label: "Any Other Comments",
                    required: false,
                  },
                ]
              : [
                  {
                    type: "textarea",
                    identifier: "scorerFeedback",
                    label: "Feedback on Scorer",
                    required: false,
                  },
                  {
                    type: "textarea",
                    identifier: "venueFeedback",
                    label: "Feedback on Venue",
                    required: false,
                  },
                  {
                    type: "textarea",
                    identifier: "otherFeedbacks",
                    label: "Other Feedbacks",
                    required: false,
                  },
                  {
                    type: "selectModal",
                    identifier: "rating",
                    label: "Relative Rating of Umpires",
                    options: relativeRatingData,
                  },
                ],
          },
          {
            renderType: "dropdown",
            renderTypeTitle: "Upload Documents",
            innerConfig: [{ type: "upload", identifier: "docLinks" }],
          },
        ].filter(Boolean)}
        initialValues={initialValues}
        validationSchema={validationSchema}
        onValuesChange={setValues}
        onSubmit={onSubmitHandler}
        showErrorsInToast={true}
        submitButtonTitle={t("SUBMIT_REPORT")}
        isButtonDisabled={isButtonDisabled}
        setIsButtonDisabled={setIsButtonDisabled}
        // readonly={!!matchData}
      />
    </VStack>
  );
};
