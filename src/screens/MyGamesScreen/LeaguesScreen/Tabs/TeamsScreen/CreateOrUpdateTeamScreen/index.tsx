import { useToast, View } from "@gluestack-ui/themed";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { FormikProps } from "formik";
import { t } from "i18next";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import {
  createTeamThunk,
  editTeamThunk,
  getSeriesInTeamsThunk,
  getTeamsListThunk,
} from "../../../../../../api/thunks/teamsThunk";
import { BgLoader } from "../../../../../../components/BgLoader";
import { FormComponent } from "../../../../../../components/FormComponent";
import LoaderComponent from "../../../../../../components/LoaderComponent";
import { ShowToast } from "../../../../../../components/ShowToast";
import { StackParamsList } from "../../../../../../interfaces/NavigationInterface";
import { IdValue } from "../../../../../../interfaces/ScoringInterface";
import { AppStackParamList } from "../../../../../../routes/AppStack";
import {
  getLeaguesSeriesList,
  getSelectedLeague,
  getSelectedTeamDetailsData,
} from "../../../../../../store/selector";
import { dispatch, ReducerState } from "../../../../../../store/store";
import { encrypt } from "../../../../../../utils/common";
import { CREATE_TEAM } from "../../../../../../utils/strings";
import { SeriesList, TeamsData } from "./CreateOrUpdateTeamScreen.interface";

interface CreateOrUpdateTeamScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<
    {
      params: {
        screenTitle: string;
        teamName?: string | undefined;
        seriesName?: string;
        seriesDetails?: IdValue;
        groupId?: number;
        showAllSeries?: boolean;
      };
    },
    "params"
  >;
}

export const CreateOrUpdateTeamScreen = ({
  route,
}: CreateOrUpdateTeamScreenProps<"CreateOrUpdateTeamScreen">) => {
  const {
    screenTitle,
    seriesName = "",
    teamName = "",
    seriesDetails,
    groupId,
    showAllSeries,
  } = route.params;

  const navigation = useNavigation();

  const toast = useToast();

  const selectedLeague = useSelector(getSelectedLeague);
  const seriesList = useSelector(getLeaguesSeriesList) || [];

  const seriesId = useSelector(
    (state: ReducerState) => state?.leagueSeries?.selectedSeriesId
  );

  const teamId = useSelector(
    (state: ReducerState) => state.leagueTeam.selectedTeam
  );
  const teamDetails = useSelector(getSelectedTeamDetailsData);

  const [values, setValues] = useState<FormikProps>();
  const [series, setSeries] = useState<SeriesList[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [seriesOptions, setSeriesOptions] = useState<IdValue[]>([]);
  const [teamsList, setTeamsList] = useState<TeamsData | null>();
  const [selectedSeries, setSelectedSeries] = useState<SeriesList>();
  const [bgLoading, setBgLoading] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const initialRender = useRef(true);

  const seriesData = seriesList?.map((item) => ({
    id: item?.seriesID,
    value: item?.seriesName,
  }));

  const getData = async (seriesId: number) => {
    if (initialRender.current) setIsLoading(true);
    else setBgLoading(true);

    const teamsRes = unwrapResult(
      await dispatch(
        getTeamsListThunk({
          leagueId: Number(selectedLeague?.clubId),
          seriesId: Number(seriesId),
        })
      )
    );

    setTeamsList(teamsRes?.data);

    const res = unwrapResult(
      await dispatch(
        getSeriesInTeamsThunk({
          leagueId: Number(selectedLeague?.clubId),
          seriesId: Number(seriesId),
        })
      )
    );

    if (res?.status) {
      setSeries(res?.data?.seriesList);

      const selectedSeries = res?.data?.seriesList?.find(
        (series: SeriesList) => series?.name == seriesName
      );

      setSelectedSeries(selectedSeries);

      const result = res?.data?.seriesList?.map((series: SeriesList) => ({
        id: series.id,
        value: series.name,
      }));

      setSeriesOptions(result);
    }
    initialRender.current = false;
    setIsLoading(false);
    setBgLoading(false);
  };

  useEffect(() => {
    getData(showAllSeries ? seriesData[0]?.id : seriesId ?? 0);
  }, []);

  useEffect(() => {
    navigation.setOptions({
      title: screenTitle,
    });
  }, [navigation, screenTitle]);

  const handleSubmit = async () => {
    // setIsLoading(true);
    setBgLoading(true);

    const encryptedLeagueId = encrypt(String(selectedLeague?.clubId ?? ""));

    const data = {
      // groupId:
      //   !!values?.groupId && values?.groupId !== ""
      //     ? encrypt(String(values?.groupId))
      //     : teamsList?.groups?.[0]?.groupId &&
      //       teamsList?.groups?.[0]?.groupId !== ""
      //     ? encrypt(String(teamsList?.groups?.[0]?.groupId))
      //     : "",
      lang: "en",
      leagueId: encryptedLeagueId,
      teamCode: values?.teamCode,
      teamDescription: values?.description,
      teamLogo: values?.teamLogo?.[0],
      teamName: values?.teamName,
    };

    if (!!values?.groupId && values?.groupId !== "") {
      data.groupId = values?.groupId;
    } else if (
      teamsList?.groups?.[0]?.groupId &&
      teamsList?.groups?.[0]?.groupId !== ""
    ) {
      data.groupId = teamsList?.groups?.[0]?.groupId;
    }

    let res;

    if (screenTitle === CREATE_TEAM) {
      res = unwrapResult(
        await dispatch(
          createTeamThunk({
            data,
            seriesId: encrypt(String(values?.series)),
            divisionId: values?.division,
          })
        )
      );
    } else {
      const encryptedTeamId = teamId ? encrypt(String(teamId ?? "")) : "";
      const encryptedSeriesId = seriesDetails?.id
        ? encrypt(String(seriesDetails?.id ?? ""))
        : "";

      res = unwrapResult(
        await dispatch(
          editTeamThunk({
            data,
            seriesId:
              values?.series && values?.series !== ""
                ? encrypt(String(values?.series))
                : encryptedSeriesId,
            divisionId: values?.division,
            teamId: encryptedTeamId,
          })
        )
      );
    }

    if (res?.status === "Success") {
      ShowToast({
        title:
          screenTitle === CREATE_TEAM
            ? t("TEAM_CREATED_SUCCESSFULLY")
            : t("TEAM_UPDATED_SUCCESSFULLY"),
        variant: "Success",
        toast,
      });

      navigation.goBack();
    } else {
      ShowToast({ title: res?.message?.text, variant: "Error", toast });
      setIsButtonDisabled(false);
    }
    setBgLoading(false);
  };

  const validationSchema = Yup.object().shape({
    teamName: Yup.string().required("Team Name is required"),
    teamCode: Yup.string().required("Team Code is required"),
    description: Yup.string().optional().nullable(),
    series: Yup.string(),
    division: Yup.string(),
    groupId:
      teamsList && teamsList?.groups?.length > 1
        ? Yup.string().required("Group is required")
        : Yup.string().optional(),
  });

  return isLoading ? (
    <LoaderComponent />
  ) : (
    // <ScrollView px={13} keyboardShouldPersistTaps="handled">
    //   <VStack
    //     mt={5}
    //     flex={1}
    //     borderWidth={1}
    //     borderRadius={10}
    //     bg={newDesignColors.white}
    //     borderColor={newDesignColors.borderColor}>
    <View flex={1}>
      {bgLoading && <BgLoader />}
      <FormComponent
        validationSchema={validationSchema}
        initialValues={{
          series: !showAllSeries ? seriesDetails?.id : seriesData?.[0]?.id,
          division: "",
          teamName: screenTitle === CREATE_TEAM ? "" : teamDetails?.teamName,
          teamCode: screenTitle === CREATE_TEAM ? "" : teamDetails?.teamCode,
          description:
            screenTitle === CREATE_TEAM ? "" : teamDetails?.teamDescription,
          groupId: groupId ? groupId : "",
          teamLogo:
            screenTitle === CREATE_TEAM
              ? []
              : teamDetails?.logo_file_path
              ? [teamDetails?.logo_file_path]
              : [],
        }}
        onValuesChange={setValues}
        formConfig={[
          {
            type: "upload",
            identifier: "teamLogo",
            entityType: "team",
            uploadType: "profile",
          },
          {
            type: "selectModal",
            identifier: "series",
            label: t("SERIES_NAME"),
            options: !showAllSeries ? [seriesDetails] : seriesData,
            readonly: !showAllSeries,
            required: false,
            onChange: (value) => {
              getData(Number(value));
            },
          },
          {
            type:
              (series?.find((item) => item?.id === values?.series)
                ?.divisionsList?.length ?? 0) > 0
                ? "selectModal"
                : "empty",
            identifier: "division",
            label: t("DIVISION"),
            options: series
              ?.find((item) => item?.id === values?.series)
              ?.divisionsList?.map((item) => ({
                id: item?.id,
                value: item?.name,
              })),
          },
          {
            type: "textInput",
            identifier: "teamName",
            label: t("TEAM_NAME"),
          },
          {
            type: "textInput",
            identifier: "teamCode",
            label: t("TEAM_CODE"),
          },
          {
            type: "textarea",
            identifier: "description",
            label: t("DESCRIPTION"),
            required: false,
          },
          {
            type:
              teamsList && teamsList?.groups?.length > 1
                ? "selectModal"
                : "empty",
            identifier: "groupId",
            label: t("GROUP"),
            options: teamsList?.groups?.map((item) => ({
              id: item?.groupId,
              value: item?.groupName,
            })),
          },
        ]}
        onSubmit={handleSubmit}
        submitButtonTitle={screenTitle}
        isButtonDisabled={isButtonDisabled}
        setIsButtonDisabled={setIsButtonDisabled}
      />
    </View>
    //   {/* </VStack>
    // </ScrollView> */}
  );
};
