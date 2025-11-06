import { Image, useToast, VStack } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { FormikProps } from "formik";
import { capitalize } from "lodash";
import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import { getUmpiresForSeriesThunk } from "../../api/thunks/createMatchThunk";
import { getTeamsListThunk } from "../../api/thunks/leaguesThunk";
import { getTeamPlayersThunk } from "../../api/thunks/leagueTeamsThunk";
import {
  createMatchThunk,
  getGroundsThunk,
  getScorersThunk,
  updateMatchThunk,
} from "../../api/thunks/ManageFixtureThunk";
import { ConditionalRender } from "../../components/ConditionalRender";
import { FormComponent } from "../../components/FormComponent";
import LoaderComponent from "../../components/LoaderComponent";
import { ShowToast } from "../../components/ShowToast";
import { IdValue } from "../../interfaces/ScoringInterface";
import {
  getGrounds,
  getLeaguesSeriesList,
  getScorers,
  getSelectedLeague,
  getTeamsList,
} from "../../store/selector";
import { dispatch } from "../../store/store";
import {
  encrypt,
  getTransformedTeamsList,
  roundUpToNextQuarter,
} from "../../utils/common";
import {
  convertPayload,
  formInitialValues,
  getInitialValues,
  matchTypesData,
  officiatersData,
} from "./ManageFixtureScreen.helpers";
import {
  ManageFixtureScreenProps,
  MatchDetails,
} from "./ManageFixtureScreen.interface";

export const ManageFixtureScreen = ({
  navigation,
  route,
}: ManageFixtureScreenProps<"ManageFixtureScreen">) => {
  const { mode, fixtureData, seriesId } = route?.params ?? {};

  const seriesList = useSelector(getLeaguesSeriesList) || [];
  const teamsList = useSelector(getTeamsList) || [];
  const selectedLeague = useSelector(getSelectedLeague);
  const groundsList = useSelector(getGrounds);
  const scorersList = useSelector(getScorers);

  const toast = useToast();

  const encryptedLeagueId = encrypt(String(selectedLeague?.clubId ?? "") ?? "");

  const [formInstance, setFormInstance] =
    useState<FormikProps<MatchDetails>>(null);
  const [values, setValues] = useState<MatchDetails>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [umpiresList, setUmpiresList] = useState<IdValue[]>();
  const [teamPlayersList, setTeamPlayersList] = useState<IdValue[]>();
  const [loading, setLoading] = useState(true);
  const [initialValues, setInitialValues] = useState<MatchDetails>();
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const seriesData = seriesList?.map((item) => ({
    id: item?.seriesID,
    value: item?.seriesName,
  }));

  const teamsData = [
    ...(getTransformedTeamsList(teamsList) ?? []),
    { id: "TBD", value: "TBD" },
  ];

  const groundsData = [
    { id: "TBD", value: "No Ground" },
    ...(groundsList?.map((item) => ({
      id: String(item?.groundId),
      value: item?.name,
    })) ?? []),
  ];

  const scorersData = [
    // { id: "TBD", value: "TBD" },
    ...(Object?.keys(scorersList ?? {})?.map((item) => ({
      id: String(scorersList?.[item]),
      value: item,
    })) ?? []),
  ];

  const onChangeSeriesHandler = useCallback(async (id: string) => {
    setIsSubmitting(true);
    formInstance?.setFieldValue("teamOneId", undefined);
    formInstance?.setFieldValue("teamTwoId", undefined);
    // formInstance?.setFieldValue(
    //   "umpires",
    //   values?.umpires?.map((item) => ({ ...item, umpireOptions: [] }))
    // );
    await dispatch(
      getTeamsListThunk({ seriesID: id, clubId: selectedLeague?.clubId })
    );
    setIsSubmitting(false);
  }, []);

  const getUmpiresHandler = async ({
    inputText,
    index,
    values,
    officiater,
  }: {
    inputText: string;
    index: number;
    values: MatchDetails;
    officiater?: string;
  }): Promise<IdValue[]> => {
    const response = await dispatch(
      getUmpiresForSeriesThunk({
        clubId: Number(selectedLeague?.clubId),
        searchString: inputText,
        searchType: officiater
          ? capitalize(officiater)
          : capitalize(values?.officiater),
        seriesId: values?.series,
      })
    );

    if (response?.payload?.responseState) {
      const dataSet = Object.entries(response?.payload?.data).map(
        ([key, value]) => ({
          id: String(key),
          value: value as string,
        })
      );

      setValues((prev) => {
        let previousValues = { ...prev };
        if (previousValues?.umpires?.[index]) {
          previousValues.umpires[index].umpireOptions = dataSet;
        }
        return previousValues;
      });

      return dataSet;
      // setUmpiresList(dataSet);
    }
  };

  const getTeamPlayersHandler = async (teamId: number, index: number) => {
    // setIsSubmitting(true);
    const response = await unwrapResult(
      await dispatch(
        getTeamPlayersThunk({
          clubId: Number(selectedLeague?.clubId),
          teamId: teamId,
        })
      )
    );

    const dataSet = response?.data?.teamPlayers?.map((item) => ({
      id: String(item?.playerID),
      value: `${item?.firstName} ${item?.lastName}`,
    }));

    setValues((prev) => {
      let previousValues = { ...prev };
      if (previousValues?.umpires?.[index]) {
        previousValues.umpires[index].teamPlayerOptions = dataSet;
      }
      return previousValues;
    });

    return dataSet;
  };

  const getDataHandler = async () => {
    await Promise.all([
      dispatch(getGroundsThunk({ clubId: String(selectedLeague?.clubId) })),
      dispatch(getScorersThunk({ clubId: String(selectedLeague?.clubId) })),
    ]);

    mode === "Add" && setLoading(false);
  };

  const createMatchHandler = async (values: MatchDetails) => {
    setIsSubmitting(true);
    const response = await unwrapResult(
      await dispatch(
        createMatchThunk({
          data: convertPayload(values),
          leagueId: encryptedLeagueId,
          seriesId: encrypt(String(values?.series)),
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
    setIsSubmitting(false);
  };

  const updateMatchHandler = async (values: MatchDetails) => {
    setIsSubmitting(true);
    const response = await unwrapResult(
      await dispatch(
        updateMatchThunk({
          data: convertPayload(values),
          leagueId: encryptedLeagueId,
          seriesId: encrypt(String(values?.series)),
          fixtureId: encrypt(String(fixtureData?.fixtureId)),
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
    setIsSubmitting(false);
  };

  const onSubmitHandler = async (values: MatchDetails) => {
    if (mode === "Add") createMatchHandler(values);
    else updateMatchHandler(values);
  };

  const editFixtureHandler = async () => {
    if (fixtureData) {
      let modifiedData = getInitialValues(fixtureData);

      await onChangeSeriesHandler(String(modifiedData?.series));

      await Promise.all(
        modifiedData?.umpires?.map(async (item, index) => {
          let umpires: IdValue[] = [];
          if (item?.entityType === "team") {
            umpires = await getUmpiresHandler({
              inputText: item?.entityText,
              index,
              values: modifiedData,
              officiater: "team",
            });

            if (modifiedData?.umpires?.[index]) {
              modifiedData.umpires[index].umpireOptions = umpires ?? [];
            }

            const reponse = await getTeamPlayersHandler(item?.teamId, index);

            if (modifiedData?.umpires?.[index]) {
              modifiedData.umpires[index].teamPlayerOptions = reponse;
            }
          } else {
            let umpires: IdValue[] = [];
            umpires = await getUmpiresHandler({
              inputText: item?.entityText,
              index,
              values: modifiedData,
              officiater: "umpire",
            });

            if ((umpires?.length ?? 0) === 0) {
              umpires = await getUmpiresHandler({
                inputText: item?.entityText,
                index,
                values: modifiedData,
                officiater: "player",
              });
            }

            if (modifiedData?.umpires?.[index]) {
              modifiedData.umpires[index].umpireOptions =
                umpires ?? ([] as IdValue[]);
              modifiedData.umpires[index].entityType = "player";
            }
          }
        })
      );

      setInitialValues(modifiedData);

      setTimeout(() => {
        setLoading(false);
      }, 400);
    }
  };

  useEffect(() => {
    getDataHandler();
  }, []);

  useEffect(() => {
    if (mode === "Edit" && fixtureData) {
      setLoading(true);
      editFixtureHandler();
    } else {
      onChangeSeriesHandler(seriesId ?? seriesData?.[0]?.id);

      const now = new Date();

      setInitialValues({
        ...formInitialValues,
        series: seriesId ?? seriesData?.[0]?.id,
        startDate: `${now}`,
        startTime: roundUpToNextQuarter(now) || "",
      });
    }
  }, [fixtureData]);

  const validationSchema = Yup.object().shape({
    series: Yup.string().required("Series is required"),
    teamOneId: Yup.string().optional(),
    teamTwoId: Yup.string().optional(),
    matchType: Yup.string().required("Match Type is required"),
    startDate: Yup.date().optional(),
    startTime: Yup.string().optional(),
    groundId: Yup.string().optional(),
    officiater: Yup.string().optional(),
    umpires: Yup.array().of(
      Yup.object().shape({
        entityType: Yup.string().optional(),
        entityId: Yup.string().optional(),
        teamId: Yup.string().optional(),
      })
    ),
    scorers: Yup.array().of(Yup.string().optional()),
    matchManager: Yup.string().optional(),
    publicNotes: Yup.string().optional(),
    privateNotes: Yup.string().optional(),
    sendNotifications: Yup.string().optional(),
  });

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack flex={1}>
          {isSubmitting && <LoaderComponent isFullScreen={true} />}
          <FormComponent<MatchDetails>
            getFormRef={setFormInstance}
            initialValues={initialValues}
            formConfig={[
              {
                renderType: "dropdown",
                renderTypeTitle: "Basic Details",
                innerConfig: [
                  {
                    type: seriesId ? "empty" : "selectModal",
                    identifier: "series",
                    label: "Series",
                    options: seriesData,
                    onChange: onChangeSeriesHandler,
                  },
                  [
                    {
                      type: "selectModal",
                      identifier: "teamOneId",
                      label: "Team 1",
                      options: teamsData,
                      required: false,
                    },
                    {
                      type: "selectModal",
                      identifier: "teamTwoId",
                      label: "Team 2",
                      options: teamsData,
                      required: false,
                    },
                  ],
                  {
                    type: "selectModal",
                    identifier: "matchType",
                    label: "Match Type",
                    options: matchTypesData,
                  },
                  [
                    {
                      type: "datePicker",
                      identifier: "startDate",
                      label: "Start Date",
                      required: false,
                      convertDateToUtc: true,
                    },
                    {
                      type: "timePicker",
                      identifier: "startTime",
                      label: "Start Time",
                      required: false,
                    },
                  ],
                  {
                    type: "selectModal",
                    identifier: "groundId",
                    label: "Ground",
                    options: groundsData,
                    required: false,
                  },
                ],
                defalutDropdownOpen: true,
              },
              {
                renderType: "dropdown",
                renderTypeTitle: "Match Officials",
                innerConfig: [
                  {
                    type: "radio",
                    identifier: "officiater",
                    label: "Who is Officiating the match?",
                    options: officiatersData,
                    required: false,
                  },
                  {
                    type: "fieldArray",
                    identifier: "umpires",
                    formArrayProps: {
                      showAddButton: (values?.umpires?.length ?? 0) < 4,
                      addButtonTitle: "Add Umpire",
                      enableDelete: true,
                      objectToBeAdded: {
                        entityType: "",
                        entityId: "",
                        teamId: "",
                        entityText: "",
                        options: [],
                      },
                    },
                    fields: values?.umpires?.map((item, index) =>
                      [
                        {
                          type: "autoCompleteDropdown",
                          label: `Umpire ${index + 1}`,
                          identifier: `umpires.${index}.entityId`,
                          // item?.teamId !== ""
                          //   ? `umpires.${index}.teamId`
                          //   : `umpires.${index}.entityId`,
                          prefix: (
                            <Image
                              source={require("../../../assets/icons/search-normal.png")}
                              h={15}
                              w={15}
                              alt=""
                            />
                          ),
                          required: false,
                          onChange: (text: string) =>
                            getUmpiresHandler({
                              inputText: text,
                              index,
                              values,
                            }),
                          options: item?.umpireOptions ?? [],
                          onSelect: (value: string) => {
                            formInstance?.setFieldValue(
                              `umpires.${index}.teamId`,
                              values?.officiater === "team" ? value : ""
                            );
                            formInstance?.validateForm();
                            formInstance?.setFieldValue(
                              `umpires.${index}.entityType`,
                              values?.officiater
                            );

                            values?.officiater === "team" &&
                              getTeamPlayersHandler(value, index);
                          },
                          initialValue: item?.entityText,
                        },

                        values?.umpires?.[index]?.teamId &&
                          index < 2 && {
                            type: values?.umpires?.[index]?.teamId
                              ? "selectModal"
                              : "empty",
                            label: `Select Player ${index + 1}`,
                            options: item?.teamPlayerOptions ?? [],
                            identifier: `umpires.${index}.teamPlayerId`,
                            required: false,
                            onChange: (value) => {
                              formInstance?.setFieldValue(
                                `umpires.${index}.teamPlayerId`,
                                value
                              );
                            },
                          },
                      ].filter(Boolean)
                    ),
                  },
                  {
                    type: "fieldArray",
                    identifier: "scorers",
                    formArrayProps: {
                      showAddButton: (values?.scorers?.length ?? 0) < 2,
                      addButtonTitle: "Add Scorer",
                      enableDelete: true,
                      objectToBeAdded: "",
                    },
                    fields: values?.scorers?.map((item, index) => [
                      {
                        type: "selectModal",
                        label: `Scorer ${index + 1}`,
                        identifier: `scorers.${index}`,
                        required: false,
                        options: scorersData,
                      },
                    ]),
                  },
                  {
                    type: "textInput",
                    identifier: "matchManager",
                    label: "Match Manager",
                    required: false,
                  },
                ],
              },
              {
                renderType: "dropdown",
                renderTypeTitle: "Others",

                innerConfig: [
                  {
                    type: "textarea",
                    identifier: "publicNotes",
                    label: "Public Notes",
                    required: false,
                  },
                  {
                    type: "textarea",
                    identifier: "privateNotes",
                    label: "Private Notes",
                    required: false,
                  },
                  {
                    type: "radio",
                    identifier: "sendNotifications",
                    label:
                      "Do you want to send updates to all players, umpire and scorers?",
                    required: false,
                    options: [
                      { id: 1, value: "Yes" },
                      { id: 0, value: "No" },
                    ],
                  },
                ],
              },
            ]}
            validationSchema={validationSchema}
            onValuesChange={setValues}
            submitButtonTitle={`${
              mode === "Add" ? "Create" : "Update"
            } Schedule`}
            isButtonDisabled={isButtonDisabled}
            setIsButtonDisabled={setIsButtonDisabled}
            onSubmit={onSubmitHandler}
            showErrorsInToast={true}
          />
        </VStack>
      }
    />
  );
};
