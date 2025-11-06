import { useToast, VStack } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import {
  getUmpireReport,
  submitUmpireMatchThunk,
} from "../../api/thunks/umpireMatchReportThunk";
import { FormComponent } from "../../components/FormComponent";
import { FormConfigProps } from "../../components/FormComponent/FormComponent.interface";
import LoaderComponent from "../../components/LoaderComponent";
import { ShowToast } from "../../components/ShowToast";
import { AppStackParamList } from "../../routes/AppStack";
import { getMatchInfo, getSelectedMatch } from "../../store/selector";
import { dispatch } from "../../store/store";
import { getNumbersData, getNumbersStartWith } from "../../utils/commentUtils";
import { CLUB_IDS } from "../../utils/constants";
import { RenderMatchDetails } from "../CaptainMatchReportScreen";
import {
  converToPayload,
  convertTime,
  formInitialValues,
  getMatchDetails,
  getMatchOfficials,
  getMatchSummary,
  getTeamDetails,
  getTeamPlayers,
  groundAssessmentRanking,
  reportTypes,
  teamAndTeamCaptainRanking,
  timeLabelsObj,
  transformData,
  YesOrNoOptions,
} from "./UmpireMatchReportScreen.helpers";
import {
  UmpireMatchReportData,
  UmpireMatchReportValues,
} from "./UmpireMatchReportScreen.interface";

export const UmpireMatchReportScreen = () => {
  const selectedMatch = useSelector(getSelectedMatch);
  const matchInfo = useSelector(getMatchInfo);

  const toast = useToast();
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const [loading, setLoading] = useState(false);
  const [matchData, setMatchData] = useState<UmpireMatchReportData>();
  const [values, setValues] = useState<UmpireMatchReportValues>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initialValues, setInitialValues] = useState<UmpireMatchReportValues>();
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const isGermanLeague = useMemo(
    () => CLUB_IDS.includes(selectedMatch?.clubId ?? 0),
    [CLUB_IDS, selectedMatch]
  );

  const ratingData = getNumbersData(isGermanLeague ? 10 : 5);

  const getUmpireMatchReportHandler = async () => {
    setLoading(true);
    const response = await unwrapResult(
      await dispatch(
        getUmpireReport({
          // fixtureId: encrypt(String(matchInfo?.fixtureId ?? "")),
          // leagueId: encrypt(String(selectedMatch?.clubId ?? "")),
          clubId: String(selectedMatch?.clubId ?? ""),
          fixtureId: String(matchInfo.fixtureId ?? ""),
          matchId: String(selectedMatch?.matchId ?? ""),
        })
      )
    );

    if (response?.error) {
      setInitialValues(formInitialValues);
    } else {
      setInitialValues(
        isGermanLeague ? response?.data ?? {} : transformData(response?.data)
      );
      setMatchData(response?.data ?? {});
    }

    setLoading(false);
  };

  const getInningsOversRate = (
    innings: "1" | "2"
  ): FormConfigProps<UmpireMatchReportValues>[] => {
    return [
      {
        renderType: "section",
        renderTypeTitle: `${innings === "1" ? "1st" : "2nd"} ${t(
          "INNINGS_OVER_RATE"
        )}`,
        innerConfig: [
          {
            renderType: "innerSection",
            innerSectionTitle: t("INNINGS"),
            innerConfig: [
              [
                {
                  type: "timePicker",
                  identifier: `innings${innings}StartTime`,
                  label: t("START_TIME"),
                },
                {
                  type: "timePicker",
                  identifier: `innings${innings}EndTime`,
                  label: t("END_TIME"),
                },
              ],
            ],
          },
        ],
      },
      {
        renderType: "section",
        renderTypeTitle: t("INTERVALS_DROPDOWNS"),
        innerConfig: Array.from({ length: 3 }).map((_, intervalIndex) => ({
          renderType: "innerSection",
          innerSectionTitle: `Interval ${intervalIndex + 1}`,
          innerConfig: [
            [
              {
                type: "timePicker",
                identifier: `innings${innings}Interval${
                  intervalIndex + 1
                }StartTime`,
                label: t("START_TIME"),
                required: false,
              },
              {
                type: "timePicker",
                identifier: `innings${innings}Interval${
                  intervalIndex + 1
                }EndTime`,
                label: t("END_TIME"),
                required: false,
              },
            ],
          ],
        })),
      },
      {
        renderType: "section",
        renderTypeTitle: t("INTERRUPTION_TIMES"),
        innerConfig: [
          {
            type: "fieldArray",
            fields: values?.[`innings${innings}Interruptions`]?.map(
              (item: any, index: number) => {
                const data: any[] = [];
                const clonedItem = { ...item };
                delete clonedItem?.id;
                Object.keys(clonedItem).forEach((key) => {
                  data.push({
                    type: "timePicker",
                    label: timeLabelsObj?.[key],
                    identifier: `innings${innings}Interruptions.${index}.${key}`,
                    required: false,
                  });
                });
                return data;
              }
            ),
            identifier: `innings${innings}Interruptions`,
            formArrayProps: {
              showAddButton: true,
              addButtonTitle: t("ADD_MORE_INTERRUPT"),
              objectToBeAdded: { startTime: "", endTime: "" },
              formFieldsTitles: values?.[`innings${innings}Interruptions`]?.map(
                (_: any, index: number) => `Interrupt ${index + 1}`
              ),
              enableDelete: true,
            },
          },
        ],
      },
      {
        renderType: "section",
        renderTypeTitle: t("ALLOWANCES"),
        innerConfig: [
          {
            type: "fieldArray",
            fields: values?.[`innings${innings}Allowances`]?.map(
              (item: any, index: number) => [
                {
                  type: "textInput",
                  label: `${t("ALLOWANCE")} ${index + 1}`,
                  identifier: `innings${innings}Allowances.${index}`,
                  required: false,
                },
              ]
            ),
            required: false,
            identifier: `innings${innings}Allowances`,
            formArrayProps: {
              showAddButton: true,
              addButtonTitle: t("ADD_MORE_ALLOWANCE"),
              objectToBeAdded: "",
              // formFieldsTitles: values?.[`innings${innings}Allowances`]?.map(
              //   (_: any, index: number) => `Allowance ${index + 1}`
              // ),
              enableDelete: true,
            },
          },
        ],
      },
    ];
  };

  const getOverRatings = (
    innings: "1" | "2"
  ): FormConfigProps<UmpireMatchReportValues>[] => {
    return [
      {
        renderType: "section",
        renderTypeTitle: `${innings === "1" ? "1st" : "2nd"} Innings`,
        innerConfig: [
          {
            renderType: "innerSection",
            innerSectionTitle: "Innings",
            innerConfig: [
              [
                {
                  type: "timePicker",
                  identifier: `startTime${innings}`,
                  label: t("START_TIME"),
                },
                {
                  type: "timePicker",
                  identifier: `endTime${innings}`,
                  label: t("END_TIME"),
                },
              ],
            ],
          },
          {
            type: "textInput",
            identifier: `innings${innings}Asses1`,
            label: t("MINUTES_ELAPSED"),
          },
          {
            type: "textInput",
            identifier: `innings${innings}Asses2`,
            label: t("MINUTES_LOST"),
            required: false,
          },

          {
            type: "textInput",
            identifier: `innings${innings}Asses3`,
            label: t("MINUTES_ALLOWED"),
            required: false,
          },
          {
            type: "textInput",
            identifier: `innings${innings}Asses4`,
            label: t("NET_TIME"),
            required: false,
          },
          {
            type: "textInput",
            identifier: `innings${innings}Asses5`,
            label: t("OVERS_BOWLED_ROUNDED"),
            required: false,
          },
          {
            type: "textInput",
            identifier: `innings${innings}Asses6`,
            label: t("OVER_RATE_PER_HOUR"),
            required: false,
          },
          {
            type: "textarea",
            identifier: `innings${innings}Asses7`,
            label: t("OVER_RATE_OFFENDING_TIME"),
            required: false,
          },
        ],
      },
    ];
  };

  const onSubmitHandler = async (values: UmpireMatchReportValues) => {
    setIsSubmitting(true);
    const data = isGermanLeague
      ? {
          matchId: values.matchId,
          asses: values.asses,
          asses1: values.asses1,
          asses2: values.asses2,
          asses3: values.asses3,
          asses4: values.asses4,
          asses5: values.asses5,
          asses6: values.asses6,
          asses7: values.asses7,
          asses8: values.asses8,
          asses9: values.asses9 ?? "",
          asses10: values.asses10,
          asses11: values.asses11,
          asses12: Number(values.asses12),
          asses13: Number(values.asses13),
          offence: values.offence,
          otherOffence: values.otherOffence,
          startTime1: convertTime(values.startTime1),
          endTime1: convertTime(values.endTime1),
          startTime2: convertTime(values.startTime2),
          endTime2: convertTime(values.endTime2),
          innings1Asses1: values.innings1Asses1,
          innings1Asses2: values.innings1Asses2,
          innings1Asses3: values.innings1Asses3,
          innings1Asses4: values.innings1Asses4,
          innings1Asses5: values.innings1Asses5,
          innings1Asses6: values.innings1Asses6,
          innings1Asses7: values.innings1Asses7,
          innings2Asses1: values.innings2Asses1,
          innings2Asses2: values.innings2Asses2,
          innings2Asses3: values.innings2Asses3,
          innings2Asses4: values.innings2Asses4,
          innings2Asses5: values.innings2Asses5,
          innings2Asses6: values.innings2Asses6,
          innings2Asses7: values.innings2Asses7,
          anyOtherComments: values.anyOtherComments,
          docLinks: Array.isArray(values.docLinks) ? values.docLinks : [],
        }
      : converToPayload(values);

    const response = await unwrapResult(
      await dispatch(
        submitUmpireMatchThunk({
          data: { ...data, matchId: selectedMatch?.matchId },
          // fixtureId: encrypt(String(matchInfo?.fixtureId ?? "")),
          // leagueId: encrypt(String(selectedMatch?.clubId ?? "")),
          clubId: String(selectedMatch?.clubId ?? ""),
          fixtureId: String(matchInfo?.fixtureId ?? ""),
          matchId: String(selectedMatch?.matchId ?? ""),
        })
      )
    );
    if (response?.error) {
      setIsButtonDisabled(false);
      ShowToast({ title: response?.message?.text, toast, variant: "Error" });
    } else {
      ShowToast({
        title: response?.message?.text || response?.data,
        toast,
        variant: "Success",
      });
      navigation.goBack();
    }
    setIsSubmitting(false);
  };

  useEffect(() => {
    getUmpireMatchReportHandler();
  }, []);

  const validationSchema = isGermanLeague
    ? Yup.object().shape({
        asses: Yup.string().required("Required"),
        asses1: Yup.string().required("Required"),
        asses2: Yup.string().required("Required"),
        asses3: Yup.string().required("Required"),
        asses4: Yup.string().required("Required"),
        asses5: Yup.string().required("Required"),
        asses6: Yup.string().required("Required"),
        asses7: Yup.string().required("Required"),
        asses8: Yup.string().required("Required"),
        // asses9: Yup.string().required("Required"),
        asses10: Yup.string().required("Required"),
        asses11: Yup.string().required("Required"),
        asses12: Yup.string().required("Required"),
        asses13: Yup.string().required("Required"),

        offence: Yup.string().nullable().optional(),
        otherOffence: Yup.string().nullable().optional(),

        startTime1: Yup.string().required("Required"),
        endTime1: Yup.string().required("Required"),
        startTime2: Yup.string().required("Required"),
        endTime2: Yup.string().required("Required"),

        innings1Asses1: Yup.string().required("Required"),
        innings1Asses2: Yup.string().nullable().optional(),
        innings1Asses3: Yup.string().nullable().optional(),
        innings1Asses4: Yup.string().nullable().optional(),
        innings1Asses5: Yup.string().nullable().optional(),
        innings1Asses6: Yup.string().nullable().optional(),
        innings1Asses7: Yup.string().nullable().optional(),

        innings2Asses1: Yup.string().required("Required"),
        innings2Asses2: Yup.string().nullable().optional(),
        innings2Asses3: Yup.string().nullable().optional(),
        innings2Asses4: Yup.string().nullable().optional(),
        innings2Asses5: Yup.string().nullable().optional(),
        innings2Asses6: Yup.string().nullable().optional(),
        innings2Asses7: Yup.string().nullable().optional(),

        docLinks: Yup.array().of(Yup.string().optional()).nullable().optional(),
        anyOtherComments: Yup.string().nullable().optional(),
      })
    : Yup.object().shape({
        innings1StartTime: Yup.string().required(
          "Innings 1 start time is required."
        ),
        innings1EndTime: Yup.string().required(
          "Innings 1 end time is required."
        ),
        innings1Interval1StartTime: Yup.string().optional(),
        innings1Interval1EndTime: Yup.string().optional(),
        innings1Interval2StartTime: Yup.string().optional(),
        innings1Interval2EndTime: Yup.string().optional(),
        innings1Interval3StartTime: Yup.string().optional(),
        innings1Interval3EndTime: Yup.string().optional(),
        innings1Interruptions: Yup.array()
          .of(
            Yup.object().shape({
              startTime: Yup.string().optional(),
              endTime: Yup.string().optional(),
            })
          )
          .optional(),
        innings1Allowances: Yup.array()
          .of(Yup.string().optional().nullable())
          .optional(),
        innings2StartTime: Yup.string().required(
          "Innings 2 start time is required."
        ),
        innings2EndTime: Yup.string().required(
          "Innings 2 end time is required."
        ),
        innings2Interval1StartTime: Yup.string().optional(),
        innings2Interval1EndTime: Yup.string().optional(),
        innings2Interval2StartTime: Yup.string().optional(),
        innings2Interval2EndTime: Yup.string().optional(),
        innings2Interval3StartTime: Yup.string().optional(),
        innings2Interval3EndTime: Yup.string().optional(),
        innings2Interruptions: Yup.array()
          .of(
            Yup.object().shape({
              startTime: Yup.string().optional(),
              endTime: Yup.string().optional(),
            })
          )
          .optional(),
        innings2Allowances: Yup.array()
          .of(Yup.string().optional().nullable())
          .optional(),
        incidents: Yup.array().of(
          Yup.object()
            .shape({
              report: Yup.string().optional(),
              teamId: Yup.string().optional(),
              description: Yup.string().optional(),
              incidentType: Yup.string().optional(),
              playerId: Yup.string().optional(),
              offence: Yup.string().optional(),
              over: Yup.string().optional(),
              time: Yup.string().optional(),
              ball: Yup.string().optional(),
            })
            .optional()
        ),
        team1AssessmentTeam: Yup.string().required(
          "Team 1 Assessment Team is required."
        ),
        team1AssessmentCaptain: Yup.string().required(
          "Team 1 Assessment Captain is required."
        ),
        team2AssessmentTeam: Yup.string().required(
          "Team 2 Assessment Team is required."
        ),
        team2AssessmentCaptain: Yup.string().required(
          "Team 2 Assessment Captain is required."
        ),
        pitchCreaseMarking: Yup.string().required(
          "Pitch Crease Marking is required."
        ),
        outerCircleMarking: Yup.string().required(
          "Outer Circle Marking is required."
        ),
        boundaryMarking: Yup.string().required("Boundary Marking is required."),
        sightScreenSatisfaction: Yup.string().required(
          "Sight Screen Satisfaction is required."
        ),
        groundCondition: Yup.string().optional(),
        otherMatters: Yup.string().optional(),
        docLinks: Yup.array().of(Yup.string().optional()).optional(),
      });

  return (
    <VStack flex={1}>
      {(isSubmitting || loading) && <LoaderComponent isFullScreen={true} />}
      <FormComponent<UmpireMatchReportValues>
        formConfig={[
          matchData && {
            renderType: "dropdown",
            renderTypeTitle: t("MATCH_DETAILS"),
            render: (
              <RenderMatchDetails data={getMatchDetails(matchData ?? [])} />
            ),
          },
          matchData && {
            renderType: "dropdown",
            renderTypeTitle: t("MATCH_OFFICIALS"),
            render: (
              <RenderMatchDetails data={getMatchOfficials(matchData ?? [])} />
            ),
          },
          matchData && {
            renderType: "dropdown",
            renderTypeTitle: t("MATCH_SUMMARY"),
            render: (
              <RenderMatchDetails data={getMatchSummary(matchData ?? [])} />
            ),
          },
          !isGermanLeague && {
            renderType: "dropdown",
            renderTypeTitle: t("MATCH_TIMINGS"),
            innerConfig: [
              ...getInningsOversRate("1"),
              ...getInningsOversRate("2"),
            ],
          },
          isGermanLeague && {
            renderType: "dropdown",
            renderTypeTitle: t("TOSS_FIELD_REPORT"),
            innerConfig: [
              {
                renderType: "section",
                renderTypeDescription: t("TOSS_REPORT_COMMENTS"),
                innerConfig: [
                  {
                    type: "radio",
                    identifier: "asses",
                    label: t("DCB_QUESTION1"),
                    options: YesOrNoOptions,
                    setDefaultValue: false,
                  },
                  {
                    type: "radio",
                    identifier: "asses1",
                    label: t("DCB_QUESTION2"),
                    options: YesOrNoOptions,
                    setDefaultValue: false,
                  },
                  {
                    type: "radio",
                    identifier: "asses2",
                    label: t("DCB_QUESTION3"),
                    options: YesOrNoOptions,
                    setDefaultValue: false,
                  },
                  {
                    type: "radio",
                    identifier: "asses3",
                    label: t("DCB_QUESTION4"),
                    options: YesOrNoOptions,
                    setDefaultValue: false,
                  },
                  {
                    type: "radio",
                    identifier: "asses4",
                    label: t("DCB_QUESTION5"),
                    options: YesOrNoOptions,
                    setDefaultValue: false,
                  },
                  {
                    type: "radio",
                    identifier: "asses5",
                    label: t("DCB_QUESTION6"),
                    options: YesOrNoOptions,
                    setDefaultValue: false,
                  },
                  {
                    type: "radio",
                    identifier: "asses6",
                    label: t("DCB_QUESTION7"),
                    options: YesOrNoOptions,
                    setDefaultValue: false,
                  },
                  {
                    type: "radio",
                    identifier: "asses7",
                    label: t("DCB_QUESTION8"),
                    options: YesOrNoOptions,
                    setDefaultValue: false,
                  },

                  {
                    type: "radio",
                    identifier: "asses8",
                    label: t("DCB_QUESTION9"),
                    options: YesOrNoOptions,
                    setDefaultValue: false,
                  },
                ],
              },
            ],
          },
          !isGermanLeague && {
            renderType: "dropdown",
            renderTypeTitle: t("REPORTS"),
            innerConfig: [
              {
                type: "fieldArray",
                fields: values?.incidents?.map((item, index) => ({
                  innerConfig: [
                    {
                      renderType: "section",
                      innerConfig: [
                        {
                          type: "selectModal",
                          identifier: `incidents.${index}.incidentType`,
                          label: t("SELECT_REPORT"),
                          options: reportTypes,
                          required: false,
                        },
                        {
                          type: "selectModal",
                          identifier: `incidents.${index}.teamId`,
                          label: t("TEAM"),
                          options: getTeamDetails(matchInfo),
                          // options: getTeamDetails(matchData),
                          required: false,
                        },
                        {
                          type: "selectModal",
                          identifier: `incidents.${index}.playerId`,
                          label: t("PLAYER"),
                          options: getTeamPlayers({
                            matchInfo,
                            teamId:
                              values?.incidents?.[index]?.teamId !== ""
                                ? values?.incidents?.[index]?.teamId
                                : "",
                            // values?.incidents?.[index]?.teamId !== ""
                            //   ? decrypt(
                            //       values?.incidents?.[index]?.teamId
                            //     )
                            //   : "",
                          }),
                          required: false,
                        },
                        {
                          type: "timePicker",
                          identifier: `incidents.${index}.time`,
                          label: t("SELECT_TIME"),
                          required: false,
                        },
                        [
                          {
                            type: "selectModal",
                            identifier: `incidents.${index}.over`,
                            label: t("SELECT_OVER"),
                            options: getNumbersStartWith({
                              startWith: 0,
                              length: Number(matchInfo?.matchOvers ?? 0),
                            }),
                            required: false,
                          },
                          {
                            type: "selectModal",
                            identifier: `incidents.${index}.ball`,
                            label: t("Select Ball"),
                            options: getNumbersStartWith({
                              startWith: 0,
                              length: 6,
                            }),
                            required: false,
                          },
                        ],
                        {
                          type: "textInput",
                          identifier: `incidents.${index}.offence`,
                          label: t("SPECIFIC_OFFENCE"),
                          required: false,
                        },
                        {
                          type: "textarea",
                          identifier: `incidents.${index}.description`,
                          label: t("INCIDENT_DESCRIPTION"),
                          required: false,
                        },
                      ],
                    },
                  ],
                })),
                identifier: "incidents",
                formArrayProps: {
                  showAddButton: true,
                  addButtonTitle: t("ADD_REPORT"),
                  objectToBeAdded: {
                    report: "",
                    teamId: "",
                    description: "",
                    incidentType: "",
                    playerId: "",
                    offence: "",
                    over: "",
                    time: "",
                    ball: "",
                  },
                  renderDeleteIconAtTop: true,
                  formFieldsTitles: values?.incidents?.map(
                    (_, index) => `Report ${index + 1}`
                  ),
                  enableDelete: true,
                },
              },
            ],
          },
          isGermanLeague && {
            renderType: "dropdown",
            renderTypeTitle: t("SPIRIT_OF_CRICKET"),
            innerConfig: [
              {
                renderType: "section",
                renderTypeDescription: t("SPIRIT_OF_CRICKET_COMMENTS"),
                innerConfig: [
                  {
                    type: "radio",
                    identifier: "asses10",
                    label: t("DCB_QUESTION11"),
                    options: YesOrNoOptions,
                    setDefaultValue: false,
                  },
                  {
                    type: "radio",
                    identifier: "asses11",
                    label: t("DCB_QUESTION12"),
                    options: YesOrNoOptions,
                    setDefaultValue: false,
                  },
                ],
              },
            ],
          },
          !isGermanLeague && {
            renderType: "dropdown",
            renderTypeTitle: t("TEAM_ASSESSMENT"),
            innerConfig: [
              {
                type: "selectModal",
                identifier: "team1AssessmentTeam",
                // label: `Home Team - ${matchData?.teamOne?.name ?? ""}`,
                label: `${t("HOME_TEAM")} - ${matchData?.team1Name ?? ""}`,
                options: teamAndTeamCaptainRanking,
              },
              {
                type: "selectModal",
                identifier: "team1AssessmentCaptain",
                // label: `Home Team Captain - ${
                //   matchData?.teamOne?.captain?.name ?? ""
                // }`,
                label: `${t("HOME_TEAM_CAPTAIN")} - ${
                  matchData?.teamOneCaptain ?? ""
                }`,
                options: teamAndTeamCaptainRanking,
              },
              {
                type: "selectModal",
                identifier: "team2AssessmentTeam",
                // label: `Away Team - ${matchData?.teamTwo?.name ?? ""}`,
                label: `${t("AWAY_TEAM")} - ${matchData?.team2Name ?? ""}`,
                options: teamAndTeamCaptainRanking,
              },
              {
                type: "selectModal",
                identifier: "team2AssessmentCaptain",
                // label: `Away Team Captain - ${
                //   matchData?.teamTwo?.captain?.name ?? ""
                // }`,
                label: `${t("AWAY_TEAM_CAPTAIN")} - ${
                  matchData?.teamTwoCaptain ?? ""
                }`,
                options: teamAndTeamCaptainRanking,
              },
            ],
          },
          isGermanLeague && {
            renderType: "dropdown",
            renderTypeTitle: t("OVERALL_TEAM_BEHAVIOUR"),
            innerConfig: [
              {
                renderType: "section",
                renderTypeDescription: t("OVERALL_TEAM_BEHAVIOUR"),
                innerConfig: [
                  {
                    type: "selectModal",
                    identifier: "asses12",
                    label: t("HOME_TEAM"),
                    options: ratingData,
                  },
                  {
                    type: "selectModal",
                    identifier: "asses13",
                    label: t("AWAY_TEAM"),
                    options: ratingData,
                  },
                  {
                    type: "textarea",
                    identifier: "offence",
                    label: t("PLAYERS_OFFENDED"),
                    required: false,
                  },
                  {
                    type: "textarea",
                    identifier: "otherOffence",
                    label: t("OTHER_OFFENCES"),
                    required: false,
                  },
                ],
              },
            ],
          },
          !isGermanLeague && {
            renderType: "dropdown",
            renderTypeTitle: t("GROUND_ASSESSMENT"),
            innerConfig: [
              {
                type: "selectModal",
                identifier: "pitchCreaseMarking",
                label: t("PITCH_CREASE_MARKING"),
                options: groundAssessmentRanking,
              },
              {
                type: "selectModal",
                identifier: "outerCircleMarking",
                label: t("OUTER_CIRCLE_MARKING"),
                options: groundAssessmentRanking,
              },
              {
                type: "selectModal",
                identifier: "boundaryMarking",
                label: t("OUTER_MARKING"),
                options: groundAssessmentRanking,
              },
              {
                type: "selectModal",
                identifier: "sightScreenSatisfaction",
                label: t("SIGHT_SCREEN_SATISFACTTION"),
                options: groundAssessmentRanking,
              },
              {
                type: "textarea",
                identifier: "groundCondition",
                label: t("PITCH_CONDITION"),
                required: false,
              },
              {
                type: "textarea",
                identifier: "otherMatters",
                label: t("OTHER_MATTERS"),
                required: false,
              },
            ],
          },
          isGermanLeague && {
            renderType: "dropdown",
            renderTypeTitle: t("OVER_RATINGS"),
            innerConfig: [...getOverRatings("1"), ...getOverRatings("2")],
          },
          isGermanLeague && {
            renderType: "dropdown",
            renderTypeTitle: t("ANY_OTHER_COMMENTS"),
            innerConfig: [
              {
                type: "textarea",
                identifier: "anyOtherComments",
                label: t("ANY_OTHER_COMMENTS"),
                required: false,
              },
            ],
          },
          {
            renderType: "dropdown",
            renderTypeTitle: t("UPLOAD_DOCUMENTS"),
            innerConfig: [{ type: "upload", identifier: "docLinks" }],
          },
        ].filter(Boolean)}
        initialValues={initialValues}
        onValuesChange={setValues}
        validationSchema={validationSchema}
        onSubmit={onSubmitHandler}
        showErrorsInToast={true}
        submitButtonTitle={t("SUBMIT_REPORT")}
        isButtonDisabled={isButtonDisabled}
        setIsButtonDisabled={setIsButtonDisabled}
      />
    </VStack>
  );
};
