import { useToast } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { FormikProps } from "formik";
import { t } from "i18next";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import {
  createDivisionThunk,
  createProSeriesDivisionsThunk,
  createStandardSeriesThunk,
  deletePoweplayThunk,
  getDivisionDetailsThunk,
  getLeagueTagsThunk,
  getSeriesDetailsThunk,
  updateDivisionThunk,
  updateStandardSeriesThunk,
} from "../../api/thunks/manageSeriesThunk";
import { ConditionalRender } from "../../components/ConditionalRender";
import { FormComponent } from "../../components/FormComponent";
import { FormConfigProps } from "../../components/FormComponent/FormComponent.interface";
import LoaderComponent from "../../components/LoaderComponent";
import { ShowToast } from "../../components/ShowToast";
import { getSelectedLeague } from "../../store/selector";
import { dispatch } from "../../store/store";
import { getNumbersStartWith, isBetween } from "../../utils/commentUtils";
import { encrypt } from "../../utils/common";
import {
  ballTypesData,
  convertPayload,
  formInitialValues,
  mapApiToFormValues,
  powerPlaySectionsLabels,
  seriesFormatData,
} from "./ManageSeriesScreen.helpers";
import {
  ManageSeriesScreenProps,
  SeriesDetails,
} from "./ManageSeriesScreen.interface";

export const ManageSeriesScreen = ({
  navigation,
  route,
}: ManageSeriesScreenProps<"ManageSeriesScreen">) => {
  const { mode, type, seriesId, divisionId } = route?.params ?? {};

  let submitButtonTitle = "";
  if (mode === "Add" && type === "standard")
    submitButtonTitle = t("CREATE_STANDARD_SERIES");
  if (mode === "Edit" && type === "standard")
    submitButtonTitle = t("EDIT_STANDARD_SERIES");
  if (mode === "Add" && type === "advanced")
    submitButtonTitle = t("CREATE_ADVANCED_SERIES");

  if (mode === "Edit" && type === "advanced")
    submitButtonTitle = t("EDIT_ADVANCED_SERIES");

  if (mode === "Add" && type === "division")
    submitButtonTitle = t("ADD_DIVISION");
  if (mode === "Edit" && type === "division")
    submitButtonTitle = t("EDIT_DIVISION");

  const toast = useToast();
  const selectedLeague = useSelector(getSelectedLeague);

  const encryptedLeagueId = encrypt(String(selectedLeague?.clubId ?? ""));
  const encryptedSeriesId = encrypt(String(seriesId));
  const encryptedDivisionId = encrypt(String(divisionId));

  const [renderSquadSizeInput, setRenderSqaudSizeInput] = useState(false);

  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [values, setValues] = useState<SeriesDetails>();
  const tagsData = useRef([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [initialValues, setInitialValues] = useState<SeriesDetails>();
  const formRef = useRef<FormikProps<SeriesDetails>>(null);
  const [formInstance, setFormInstance] =
    useState<FormikProps<SeriesDetails>>();

  const onChangeTeamSquadSizeTab = useCallback((key: string) => {
    setRenderSqaudSizeInput(key === "2");
    setTimeout(() => {
      formInstance?.validateForm();
    }, 400);
  }, []);

  const getTagsDataHandler = useCallback(async () => {
    if (selectedLeague) {
      const response = await unwrapResult(
        await dispatch(
          getLeagueTagsThunk({
            leagueId: encryptedLeagueId,
          })
        )
      );

      tagsData.current = response?.data?.map((item: any) => ({
        id: item?.tagName,
        value: item?.tagName,
      }));
    }
  }, []);

  const createStandardSeriesHandler = useCallback(
    async (values: SeriesDetails) => {
      setIsSubmitting(true);
      const response = await unwrapResult(
        await dispatch(
          createStandardSeriesThunk({
            leagueId: encryptedLeagueId,
            payload: { leagueId: encryptedLeagueId, ...convertPayload(values) },
          })
        )
      );

      if (response?.error) {
        setIsButtonDisabled(false);
        ShowToast({ title: response?.message?.text, toast, variant: "Error" });
      } else {
        ShowToast({
          title: response?.message?.text,
          toast,
          variant: "Success",
        });
        navigation.goBack();
      }

      setIsSubmitting(false);
    },
    [encryptedLeagueId]
  );

  const updateStandardSeriesHandler = useCallback(
    async (values: SeriesDetails) => {
      setIsSubmitting(true);
      const response = await unwrapResult(
        await dispatch(
          updateStandardSeriesThunk({
            seriesId: encryptedSeriesId,
            payload: { leagueId: encryptedLeagueId, ...convertPayload(values) },
          })
        )
      );

      if (response?.error) {
        setIsButtonDisabled(false);
        ShowToast({ title: response?.message?.text, toast, variant: "Error" });
      } else {
        ShowToast({
          title: response?.message?.text,
          toast,
          variant: "Success",
        });
        navigation.goBack();
      }
      setIsSubmitting(false);
    },
    [encryptedLeagueId]
  );

  const createProSeriesHandler = useCallback(
    async (values: SeriesDetails) => {
      setIsSubmitting(true);
      const clonedValues = { ...values };
      delete clonedValues?.name;
      delete clonedValues?.startDate;

      const response = await unwrapResult(
        await dispatch(
          createProSeriesDivisionsThunk({
            seriesId: encryptedSeriesId,
            leagueId: encryptedLeagueId,
            data: {
              ...convertPayload(clonedValues),
            },
          })
        )
      );

      if (response?.error) {
        setIsButtonDisabled(false);
        ShowToast({ title: response?.message?.text, toast, variant: "Error" });
      } else {
        ShowToast({
          title: response?.message?.text,
          toast,
          variant: "Success",
        });
        navigation.goBack();
      }
      setIsSubmitting(false);
    },
    [encryptedSeriesId]
  );

  const createDivisionHandler = useCallback(async (values: SeriesDetails) => {
    setIsSubmitting(true);

    const response = await unwrapResult(
      await dispatch(
        createDivisionThunk({
          seriesId: encryptedSeriesId,
          leagueId: encryptedLeagueId,
          data: {
            ...convertPayload(values),
          },
        })
      )
    );

    if (response?.error) {
      setIsButtonDisabled(false);
      ShowToast({ title: response?.message?.text, toast, variant: "Error" });
    } else {
      ShowToast({
        title: response?.message?.text,
        toast,
        variant: "Success",
      });
      navigation.goBack();
    }
    setIsSubmitting(false);
  }, []);

  const updateDivisionHandler = useCallback(async (values: SeriesDetails) => {
    setIsSubmitting(true);

    const response = await unwrapResult(
      await dispatch(
        updateDivisionThunk({
          seriesId: encryptedSeriesId,
          leagueId: encryptedLeagueId,
          divisionId: encryptedDivisionId,
          data: {
            ...convertPayload({ ...values, name: values?.name }),
          },
        })
      )
    );

    if (response?.error) {
      setIsButtonDisabled(false);
      ShowToast({ title: response?.message?.text, toast, variant: "Error" });
    } else {
      ShowToast({
        title: response?.message?.text,
        toast,
        variant: "Success",
      });
      navigation.goBack();
    }
    setIsSubmitting(false);
  }, []);

  const onSubmitHandler = useCallback(async (values: SeriesDetails) => {
    if (mode === "Add" && type === "standard") {
      createStandardSeriesHandler(values);
    }
    if (mode === "Edit" && type === "standard") {
      updateStandardSeriesHandler(values);
    }
    if (mode === "Add" && type === "advanced") {
      createProSeriesHandler(values);
    }
    if (mode === "Add" && type === "division") {
      createDivisionHandler(values);
    }
    if (mode === "Edit" && type === "division") {
      updateDivisionHandler(values);
    }
  }, []);

  const getStandardSeriesDetails = async () => {
    setLoading(true);
    const response = await unwrapResult(
      await dispatch(
        getSeriesDetailsThunk({
          leagueId: encryptedLeagueId,
          seriesId: encryptedSeriesId,
        })
      )
    );
    await getTagsDataHandler();
    if (response?.squadSize) {
      setRenderSqaudSizeInput(true);
    }
    const modifiedData = mapApiToFormValues(response);
    setInitialValues(modifiedData);
    setTimeout(() => {
      setLoading(false);
    }, 400);
  };

  const getDivisionDetailsHandler = async () => {
    setLoading(true);
    const response = await unwrapResult(
      await dispatch(
        getDivisionDetailsThunk({
          leagueId: encryptedLeagueId,
          seriesId: encryptedSeriesId,
          divisionId: encryptedDivisionId,
        })
      )
    );
    await getTagsDataHandler();
    const modifiedData = mapApiToFormValues(response);
    setInitialValues(modifiedData);
    setTimeout(() => {
      setLoading(false);
    }, 400);
  };

  const deletePowerplayHandler = useCallback(async (id: string) => {
    // setIsSubmitting(true);
    const response = await unwrapResult(
      await dispatch(
        deletePoweplayThunk({
          powerplayId: id,
          leagueId: encryptedLeagueId,
          seriesId: encryptedSeriesId,
        })
      )
    );
    if (response?.error) {
      ShowToast({ title: response?.message?.text, toast, variant: "Error" });
    } else {
      ShowToast({ title: response?.message?.text, toast, variant: "Success" });
    }
  }, []);

  useEffect(() => {
    if (mode === "Edit" && type === "standard") {
      getStandardSeriesDetails();
    } else if (mode === "Edit" && type === "division") {
      getDivisionDetailsHandler();
    } else {
      setInitialValues(formInitialValues);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      if (mode === "Add") {
        setLoading(true);
        await getTagsDataHandler();
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    setTimeout(() => {
      formInstance?.validateField("powerPlaySections");
    }, 400);
  }, [values?.powerPlay]);

  const validationSchema = Yup.object().shape({
    name:
      type === "advanced"
        ? Yup.string().optional()
        : Yup.string().required("Series Name is required"),
    startDate:
      type === "advanced"
        ? Yup.string().optional()
        : Yup.string().required("Start Date is required"),
    groups: Yup.string().required("Groups is required"),
    ballType: Yup.string().required("Ball Type is required"),
    maximumPlayers: Yup.string().required("Maximum Players is required"),
    teamLimit: renderSquadSizeInput
      ? Yup.string().required("TeamLimit is required")
      : Yup.string().notRequired(),
    seriesType: Yup.string().required("Series Type is required"),
    pairOvers: Yup.number().optional(),
    startScore: Yup.number().optional(),
    teamRunsLost: Yup.number().optional(),
    teamRunsGain: Yup.number().optional(),
    strikeChange: Yup.boolean().optional(),
    powerPlay: Yup.boolean(),
    maxOvers: Yup.number()
      .required("Max Overs is required")
      .min(1, "Max Overs must be at least 1"),
    powerPlaySections: Yup.lazy((_, context) =>
      values?.powerPlay
        ? Yup.array()
            .min(1)
            .of(
              Yup.object().shape({
                from: Yup.number()
                  .required("Start over is required")
                  .min(1, "Start over must be at least 1")
                  .test(
                    "max-overs-check",
                    "Start over must not exceed Max Overs",
                    function (value) {
                      const { maxOvers } = this.options
                        ?.context as SeriesDetails;
                      return Number(value) <= Number(maxOvers);
                    }
                  ),
                to: Yup.number()
                  .required("End over is required")
                  .test(
                    "is-after-start",
                    "End over must be greater than Start over",
                    function (value) {
                      const { from } = this.parent;
                      return Number(value) > Number(from);
                    }
                  )
                  .test(
                    "max-overs-check",
                    "End over must not exceed Max Overs",
                    function (value) {
                      const { maxOvers } = this.options
                        .context as SeriesDetails;
                      return Number(value) <= Number(maxOvers);
                    }
                  ),
              })
            )
            .test(
              "no-overlapping-sections",
              "Power Play sections must not overlap",
              function (sections) {
                if (!sections || sections.length === 0) return true;

                const maxOvers = Number(this.options?.context?.maxOvers);

                for (let i = 0; i < sections.length; i++) {
                  const currentSection = sections[i];

                  // Check if `to` exceeds `maxOvers`
                  if (
                    Number(currentSection.from) > maxOvers ||
                    Number(currentSection.to) > maxOvers
                  ) {
                    return this.createError({
                      message: `Cannot be beyond max. overs per innings (${maxOvers})`,
                    });
                  }

                  if (i > 0) {
                    const prevSection = sections[i - 1];
                    if (
                      isBetween({
                        num: Number(currentSection?.from),
                        lower: Number(prevSection?.from),
                        upper: Number(prevSection?.to),
                      })
                    ) {
                      return this.createError({
                        path: `${this.path}[${i}].from`,
                        message: `Power plays cannot overlap`,
                      });
                    }

                    if (
                      isBetween({
                        num: Number(currentSection?.to),
                        lower: Number(prevSection?.from),
                        upper: Number(prevSection?.to),
                      })
                    ) {
                      return this.createError({
                        path: `${this.path}[${i}].to`,
                        message: `Power plays cannot overlap`,
                      });
                    }
                  }
                }

                return true; // No overlaps and all conditions satisfied
              }
            )
        : Yup.array().notRequired()
    ),
    sqaudSize: Yup.string().required("SqaudSize is required"),
    winPoints: Yup.string().required("WinPoints is required"),
    lostPoints: Yup.string().required("LostPoints is required"),
    abandonedPoints: Yup.string().required("AbandonedPoints is required"),
    tiePoints: Yup.string().required("TiePoints is required"),
    bonusPoints: Yup.string().required("BonusPoints is required"),
    rankingOrder: Yup.array().of(
      Yup.object().shape({
        id: Yup.string(),
        value: Yup.string(),
      })
    ),
    description: Yup.string(),
    tags: Yup.array().of(Yup.string()),
  });

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <>
          {isSubmitting && <LoaderComponent isFullScreen={true} />}
          <FormComponent<SeriesDetails>
            validationSchema={validationSchema}
            initialValues={initialValues}
            onValuesChange={setValues}
            formConfig={[
              {
                renderType: "dropdown",
                renderTypeTitle: "Series Format",
                innerConfig: [
                  {
                    type: "selectModal",
                    options: seriesFormatData,
                    identifier: "seriesType",
                    label: "Format",
                  },
                  {
                    type: "textInput",
                    identifier: "maxOvers",
                    label: "Max. overs per innings",
                    fieldProps: { keyboardType: "decimal-pad" },
                  },
                  values?.seriesType === "Pair Cricket" && {
                    type: "textInput",
                    identifier: "pairOvers",
                    label: "Max. overs per pair",
                    fieldProps: { keyboardType: "decimal-pad" },
                  },
                  values?.seriesType === "Pair Cricket" && {
                    type: "textInput",
                    identifier: "startScore",
                    label: "Team starting score",
                    fieldProps: { keyboardType: "decimal-pad" },
                  },
                  values?.seriesType === "Pair Cricket" && {
                    type: "textInput",
                    identifier: "teamRunsLost",
                    label: "Runs lost per wicket (Batting team)",
                    fieldProps: { keyboardType: "decimal-pad" },
                  },
                  values?.seriesType === "Pair Cricket" && {
                    type: "textInput",
                    identifier: "teamRunsGain",
                    label: "Runs gained per wicket (Bowling Team)",
                    fieldProps: { keyboardType: "decimal-pad" },
                  },
                  values?.seriesType === "Pair Cricket" && {
                    type: "switch",
                    identifier: "strikeChange",
                    label: "Change strike after Batter gets out?",
                  },
                  values?.seriesType !== "100 Ball" &&
                    values?.seriesType !== "Test" &&
                    values?.seriesType !== "2X Innings" && {
                      renderType: "section",
                      innerConfig: [
                        {
                          type: "switch",
                          label: "Power Play",
                          identifier: "powerPlay",
                        },
                        {
                          type: values?.powerPlay ? "fieldArray" : "empty",
                          formArrayProps: {
                            showAddButton: true,
                            addButtonTitle: "Add Power play",
                            objectToBeAdded: { from: "", to: "" },
                            enableDelete: true,
                            enableDeleteConfirmation: true,
                            deleteConfirmationModalDescription:
                              "Are you sure want to delete power play",
                            deletableIds: values?.powerPlaySections?.map(
                              (item) => item?.id
                            ),
                            deleteCallback: deletePowerplayHandler,
                          },
                          fields: values?.powerPlaySections?.map(
                            (item, index) => {
                              const data: FormConfigProps<SeriesDetails>[] = [];
                              const clonedItem = { ...item };
                              delete clonedItem?.id;
                              Object?.keys?.(clonedItem).map((item1) => {
                                data.push({
                                  type: "textInput",
                                  label: powerPlaySectionsLabels?.[item1],
                                  identifier:
                                    `powerPlaySections.${index}.${item1}` as keyof SeriesDetails,
                                  fieldProps: { keyboardType: "decimal-pad" },
                                });
                              });
                              return data;
                            }
                          ),
                          identifier: "powerPlaySections",
                        },
                      ],
                    },
                ].filter(Boolean),
                defalutDropdownOpen: true,
              },
              {
                renderType: "dropdown",
                renderTypeTitle: "Basic Details",
                innerConfig: [
                  {
                    type: type === "advanced" ? "empty" : "textInput",
                    identifier: "name",
                    label:
                      type === "division" ? "Division Name" : "Series Name",
                  },
                  {
                    type: type === "advanced" ? "empty" : "datePicker",
                    identifier: "startDate",
                    label: "Start Date",
                  },
                  {
                    renderType: "section",
                    renderTypeTitle: "Number of groups",
                    renderTypeDescription:
                      "Teams can be divided into multiple groups like ICC T20 World Cup. Default is 1 Group",
                    innerConfig: [
                      {
                        type: "selectModal",
                        label: "Groups",
                        identifier: "groups",
                        options: getNumbersStartWith({
                          startWith: 0,
                          length: 8,
                        }),
                      },
                    ],
                  },
                  {
                    type: "selectModal",
                    identifier: "ballType",
                    label: "Ball Type",
                    options: ballTypesData,
                  },
                  {
                    type: "textInput",
                    identifier: "maximumPlayers",
                    label: "Max. Players per side",
                    fieldProps: { keyboardType: "decimal-pad" },
                  },
                  {
                    type: "pill",
                    label: "Team Sqaud size",
                    identifier: "sqaudSize",
                    fieldProps: {
                      data: [
                        { title: "No Limit", children: <></>, key: "1" },
                        { title: "Limited", children: <></>, key: "2" },
                      ],
                      onChangeTab: onChangeTeamSquadSizeTab,
                    },
                  },
                  {
                    type: renderSquadSizeInput ? "textInput" : "empty",
                    identifier: "teamLimit",
                    label: "How many?",
                    fieldProps: { keyboardType: "decimal-pad" },
                  },
                ],
              },

              {
                renderType: "dropdown",
                renderTypeTitle: "Points Table",
                innerConfig: [
                  [
                    {
                      type: "textInput",
                      label: "Win",
                      identifier: "winPoints",
                      fieldProps: { keyboardType: "decimal-pad" },
                    },
                    {
                      type: "textInput",
                      label: "Lost",
                      identifier: "lostPoints",
                      fieldProps: { keyboardType: "decimal-pad" },
                    },
                  ],
                  [
                    {
                      type: "textInput",
                      label: "Tie",
                      identifier: "tiePoints",
                      fieldProps: { keyboardType: "decimal-pad" },
                    },
                    {
                      type: "textInput",
                      label: "Abandoned",
                      identifier: "abandonedPoints",
                      fieldProps: { keyboardType: "decimal-pad" },
                    },
                  ],
                  {
                    renderType: "section",
                    renderTypeTitle: "Bonus",
                    renderTypeDescription:
                      "Bonus point will be awarded to the winning team if they win by run rate greater than 1.25.",
                    innerConfig: [
                      {
                        type: "textInput",
                        label: "Bonus",
                        identifier: "bonusPoints",
                        fieldProps: { keyboardType: "decimal-pad" },
                      },
                    ],
                  },
                  {
                    renderType: "section",
                    renderTypeTitle: "Point table ranking order",
                    renderTypeDescription:
                      "Choose the tie-braker rules to rank teams. Drag and drop criteria to change the order.",
                    innerConfig: [
                      {
                        type: "dragger",
                        label: "",
                        identifier: "rankingOrder",
                        options: [
                          { id: "nrr", value: "NRR" },
                          { id: "points", value: "Most Point" },
                          { id: "wins", value: "No of wins" },
                          { id: "winpercent", value: "Win percentage" },
                          { id: "H2H", value: "Head to Head" },
                        ],
                        required: false,
                      },
                    ],
                  },
                ],
              },
              {
                renderType: "dropdown",
                renderTypeTitle: "Other",
                innerConfig: [
                  {
                    renderType: "section",
                    renderTypeTitle: "Series Description",
                    renderTypeDescription:
                      "Enter more details about your series like history, rules & others.",
                    innerConfig: [
                      {
                        identifier: "description",
                        type: "textarea",
                        label: "Description",
                        required: false,
                      },
                    ],
                  },
                  {
                    renderType: "section",
                    renderTypeTitle: "Tags",
                    renderTypeDescription:
                      "you can add multiple tags, Tags can be used to filter players, statistics, performance & others across all series",
                    innerConfig: [
                      {
                        identifier: "tags",
                        type: "multiSelectDropdown",
                        label: "Select",
                        options: tagsData.current ?? [],
                        required: false,
                      },
                    ],
                  },
                ],
              },
            ]}
            isButtonDisabled={isButtonDisabled}
            setIsButtonDisabled={setIsButtonDisabled}
            onSubmit={onSubmitHandler}
            submitButtonTitle={submitButtonTitle}
            getFormRef={setFormInstance}
            showErrorsInToast={true}
          />
        </>
      }
    />
  );
};
