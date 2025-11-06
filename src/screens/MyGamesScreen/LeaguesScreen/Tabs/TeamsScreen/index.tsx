import {
  FlatList,
  HStack,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import {
  NavigationProp,
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import {
  deleteTeamThunk,
  getTeamsListThunk,
} from "../../../../../api/thunks/leaguesThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../../../../components/ActionSheetComponent";
import { Avatar } from "../../../../../components/Avatar";
import CustomButton from "../../../../../components/CustomButton";
import { LeagueFilterComponent } from "../../../../../components/LeagueFilterComponent";
import LoaderComponent from "../../../../../components/LoaderComponent";
import ModalComponent from "../../../../../components/ModalComponent";
import {
  SeriesList,
  TeamListTeam,
} from "../../../../../interfaces/LeaguesInterface";
import { IdValue } from "../../../../../interfaces/ScoringInterface";
import { AppStackParamList } from "../../../../../routes/AppStack";
import { AddIcon } from "../../../../../routes/LeagueTabs";
import {
  getCanCreateTeam,
  getLeagueDetails,
  getLeaguesSeriesList,
  getLeagueTeamFilter,
  getSelectedGlobalSeries,
  getSelectedGlobalYear,
  getSelectedLeague,
  getSkipLogin,
  getTeamsList,
} from "../../../../../store/selector";
import {
  setError,
  setIsErrorModalOpen,
} from "../../../../../store/slices/errorSlice";
import {
  setSelectedSeries,
  setSelectedYear,
} from "../../../../../store/slices/filterSlice";
import { setSelectedSeriesId } from "../../../../../store/slices/leagueSeriesSlice";
import {
  setLeagueTeamFilter,
  setMatchesResultFilter,
} from "../../../../../store/slices/leaguesSlice";
import {
  setSelectedSeries as setSelectedSeriesForTeam,
  setSelectedTeam,
  setSelectedTeamDetails,
} from "../../../../../store/slices/leagueTeamSlice";
import { dispatch } from "../../../../../store/store";
import { newDesignColors } from "../../../../../styles/colors";
import { getParentSeriesIds, width } from "../../../../../utils/common";
import {
  getUniqueYears,
  transformSeriesList,
} from "../HomeScreen/LeagueHomeScreen.helpers";
import { TeamsScreenProps } from "./TeamsScreen.interfaces";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const TeamsScreen = forwardRef(
  (
    {
      seriesId = "",
      showFilter = true,
      getCreateTeamProps,
      emptyDataString,
    }: TeamsScreenProps,
    ref
  ) => {
    const { t } = useTranslation();

    const navigation = useNavigation<NavigationProp<AppStackParamList>>();

    const leagueDetails = useSelector(getLeagueDetails);
    const seriesList = useSelector(getLeaguesSeriesList) ?? [];
    const selectedLeague = useSelector(getSelectedLeague);
    const teamsList = useSelector(getTeamsList) || [];
    const leagueTeamFilter = useSelector(getLeagueTeamFilter);
    const skipLogin = useSelector(getSkipLogin);
    const canCreateTeam = useSelector(getCanCreateTeam);
    const selectedYearGlobal = useSelector(getSelectedGlobalYear);
    const selectedSeriesGlobal = useSelector(getSelectedGlobalSeries);

    const [isLoading, setIsLoading] = useState(!leagueDetails);
    const [isYearsModalOpen, setIsYearsModalOpen] = useState(false);
    const [isSeriesModalOpen, setIsseriesModalOpen] = useState(false);
    // const [selectedYear, setSelectedYear] = useState<IdValue>({
    //   id: "All Years",
    //   value: "All Years",
    // });
    const [selectedLocalSeries, setLocalSelectedSeries] = useState<IdValue>(
      leagueTeamFilter?.seriesId ?? {
        id: "All Series",
        value: "All Series",
      }
    );
    const [showDeleteTeamModal, setShowDeleteTeamModal] = useState(false);
    const actionSheetRef = useRef<ActionSheetComponentRefProps>();

    // const seriesRef = useRef<IdValue>();
    const selectedTeamRef = useRef<TeamListTeam | null>();
    const selectedGroup = useRef<number>();
    const initialRender = useRef(true);

    const isFocused = useIsFocused();

    const actionSheetItems = [
      {
        title: t("TEAM_DETAILS"),
        action: () => {
          dispatch(
            setSelectedSeriesForTeam(
              selectedSeriesGlobal?.id !== "All Series"
                ? selectedSeriesGlobal?.id
                : selectedLocalSeries.id
            )
          );
          dispatch(setSelectedTeam(selectedTeamRef.current?.teamID));
          dispatch(setSelectedTeamDetails(selectedTeamRef.current));
          navigation.navigate("LeagueTeamTabs", {
            seriesId: !!seriesId
              ? seriesId
              : selectedSeriesGlobal?.id !== "All Series"
              ? Number(selectedSeriesGlobal?.id)
              : Number(selectedLocalSeries.id),
          });
        },
        imageSource: "",
      },
      ...(selectedTeamRef.current?.canUpdate && !skipLogin
        ? [
            {
              title: t("EDIT_TEAM"),
              action: () => {
                dispatch(
                  setSelectedSeriesForTeam(
                    selectedSeriesGlobal?.id !== "All Series"
                      ? selectedSeriesGlobal?.id
                      : selectedLocalSeries.id
                  )
                );
                dispatch(setSelectedTeam(selectedTeamRef.current?.teamID));
                dispatch(setSelectedTeamDetails(selectedTeamRef.current));

                navigation.navigate("CreateOrUpdateTeamScreen", {
                  screenTitle: t("UPDATE_TEAM"),
                  seriesName:
                    selectedSeriesGlobal?.name !== "All Series"
                      ? selectedSeriesGlobal?.name
                      : selectedLocalSeries?.value,
                  teamName: selectedTeamRef.current?.teamName,
                  seriesDetails: {
                    id:
                      selectedSeriesGlobal?.id !== "All Series"
                        ? selectedSeriesGlobal?.id
                        : selectedLocalSeries.id,
                    value:
                      selectedSeriesGlobal?.name !== "All Series"
                        ? selectedSeriesGlobal?.name
                        : selectedLocalSeries?.value,
                  },
                  groupId: selectedGroup.current,
                });
              },
              imageSource: "",
            },
          ]
        : []),
      ...(selectedTeamRef.current?.canDelete && !skipLogin
        ? [
            {
              title: t("DELETE_TEAM"),
              action: () => {
                setShowDeleteTeamModal(true);
              },
              imageSource: "",
            },
          ]
        : []),
    ];

    const matchingSeries = useMemo(
      () =>
        seriesList?.find(
          (series: SeriesList) =>
            series?.seriesName === leagueDetails?.currentSeries
        ),
      [seriesList, leagueDetails]
    );

    // const filteredSeriesList = useMemo(() => {
    //   let tempSeriesList = [];

    //   if (selectedYear?.id === "All Years") {
    //     tempSeriesList = seriesList;
    //   } else {
    //     tempSeriesList = seriesList.filter(
    //       (series) => Number(series.year) === Number(selectedYear.id)
    //     );
    //   }

    //   return tempSeriesList;
    // }, [seriesList, selectedYear]);
    const filteredSeriesList = useMemo(() => {
      if (!selectedYearGlobal || selectedYearGlobal === "All Years") {
        return seriesList;
      }

      return seriesList.filter(
        (series: SeriesList) =>
          Number(series.year) === Number(selectedYearGlobal)
      );
    }, [seriesList, selectedYearGlobal]);

    const formattedData = useMemo(
      () =>
        teamsList
          ?.filter((item) => item?.teams)
          ?.map((item) => ({
            groupName: item?.groupName,
            groupId: item?.groupId,
            teams: item?.teams,
          })),
      [teamsList]
    );

    const getTeamsData = async ({ seriesId }: { seriesId: number }) => {
      setIsLoading(true);

      await dispatch(
        getTeamsListThunk({
          clubId: Number(selectedLeague?.clubId),
          seriesID: Number(seriesId),
        })
      );
      initialRender.current = false;
      setIsLoading(false);
    };

    const getCreateTeamPropsCallbackHandler = () => {
      getCreateTeamProps?.({
        seriesDetails: leagueTeamFilter?.seriesId,
        teamName: selectedTeamRef.current?.teamName ?? "",
      });
    };

    useEffect(() => {
      if (isFocused) {
        if (
          filteredSeriesList &&
          filteredSeriesList.length > 0 &&
          selectedSeriesGlobal?.id === "All Series"
        ) {
          (async () => {
            let firstSeries;

            if (leagueTeamFilter?.seriesId) {
              let tempSeriesList = seriesList.find(
                (series) =>
                  Number(series.seriesID) ===
                  Number(leagueTeamFilter?.seriesId?.id)
              );

              firstSeries = tempSeriesList;
            } else {
              firstSeries = filteredSeriesList[0];
            }

            await getTeamsData({ seriesId: firstSeries?.seriesID });

            dispatch(
              setLeagueTeamFilter({
                seriesId: {
                  id: firstSeries && firstSeries.seriesID,
                  value:
                    firstSeries && firstSeries.parentSeriesName
                      ? `${firstSeries.seriesName} (${firstSeries.parentSeriesName})`
                      : firstSeries.seriesName,
                },
              })
            );

            getCreateTeamPropsCallbackHandler();

            setLocalSelectedSeries({
              id: firstSeries && firstSeries.seriesID,
              value:
                firstSeries && firstSeries.parentSeriesName
                  ? `${firstSeries.seriesName} (${firstSeries.parentSeriesName})`
                  : firstSeries.seriesName,
            });

            dispatch(
              setSelectedSeries({
                id: String(firstSeries.seriesID),
                seriesName: String(firstSeries.seriesName),
              })
            );
          })();
        }
      }
    }, [isFocused, filteredSeriesList]);

    useFocusEffect(
      useCallback(() => {
        if (isFocused && selectedSeriesGlobal?.id === "All Series") {
          if (showFilter) {
            if (matchingSeries && !leagueTeamFilter?.seriesId) {
              (async () => {
                await getTeamsData({ seriesId: matchingSeries?.seriesID });

                setLocalSelectedSeries({
                  id: matchingSeries?.seriesID,
                  value: matchingSeries?.parentSeriesName
                    ? `${matchingSeries?.seriesName} (${matchingSeries?.parentSeriesName})`
                    : matchingSeries?.seriesName,
                });

                dispatch(
                  setLeagueTeamFilter({
                    seriesId: {
                      id: matchingSeries?.seriesID,
                      value: matchingSeries?.parentSeriesName
                        ? `${matchingSeries?.seriesName} (${matchingSeries?.parentSeriesName})`
                        : matchingSeries?.seriesName,
                    },
                  })
                );

                getCreateTeamPropsCallbackHandler();
              })();
            }
          } else {
            getTeamsData({ seriesId: Number(seriesId) });
          }
        }
      }, [isFocused, matchingSeries])
    );

    useFocusEffect(
      useCallback(() => {
        if (
          isFocused &&
          selectedSeriesGlobal?.id &&
          selectedSeriesGlobal?.id !== "All Series"
        ) {
          getTeamsData({ seriesId: Number(selectedSeriesGlobal.id) });
        }
        getCreateTeamPropsCallbackHandler();
      }, [isFocused, selectedSeriesGlobal?.id])
    );

    const renderItem = useCallback(
      ({
        item,
        index,
      }: {
        item: { groupName: string; groupId: number; teams: TeamListTeam[] };
        index: number;
      }) => {
        return (
          <VStack key={index}>
            {formattedData?.length > 0 && item?.groupName && (
              <Text mb={10} variant="semiBoldText12Black">
                {item?.groupName}
              </Text>
            )}

            {(item?.teams || []).map(
              (team: TeamListTeam, teamIndex: number) => (
                <Pressable
                  p={10}
                  mb={10}
                  rounded={15}
                  key={teamIndex}
                  borderWidth={1}
                  bg={newDesignColors.white}
                  borderColor={newDesignColors.borderColor}
                  onPress={() => {
                    actionSheetRef.current?.open();
                    selectedTeamRef.current = team;
                    selectedGroup.current = item?.groupId;
                    dispatch(
                      setSelectedSeriesId(
                        !!seriesId ? seriesId : leagueTeamFilter?.seriesId?.id
                      )
                    );
                    getCreateTeamPropsCallbackHandler();
                  }}
                >
                  <HStack alignItems="center" justifyContent="space-between">
                    <HStack gap={10} alignItems="center">
                      <Avatar
                        size={45}
                        fontSize={14}
                        title={team?.teamName}
                        logoFilePath={team?.logo_file_path}
                      />

                      <VStack gap={7}>
                        <Text
                          maxWidth={width - 134}
                          variant="semiBoldText12Black"
                        >
                          {team?.teamName}
                        </Text>
                        <HStack alignItems="center">
                          <Text variant="mediumText11DotColor">
                            {t("CAPTAIN")}:{" "}
                          </Text>
                          <Text maxWidth={width - 207} variant="mediumText11">
                            {!!team?.captainName ? team?.captainName : "N/A"}
                          </Text>
                        </HStack>
                        <HStack alignItems="center">
                          <Text variant="mediumText11DotColor">
                            {t("VICE_CAPTAIN")}:
                          </Text>
                          <Text maxWidth={width - 207} variant="mediumText11">
                            {!!team?.viceCaptainName
                              ? team?.viceCaptainName
                              : "N/A"}
                          </Text>
                        </HStack>
                      </VStack>
                    </HStack>

                    <Image
                      source={require("../../../../../../assets/icons/more.png")}
                      style={{ height: 18, width: 16 }}
                    />
                  </HStack>
                </Pressable>
              )
            )}
          </VStack>
        );
      },
      [teamsList, leagueTeamFilter, formattedData]
    );

    const onClickOk = useCallback(async () => {
      setShowDeleteTeamModal(false);
      setIsLoading(true);

      const res = unwrapResult(
        await dispatch(
          deleteTeamThunk({
            clubId: Number(selectedLeague?.clubId),
            teamId: Number(selectedTeamRef.current?.teamID),
          })
        )
      );

      if (res?.responseState) {
        if (showFilter) {
          if (matchingSeries) {
            getTeamsData({ seriesId: matchingSeries?.seriesID });
            // setLocalSelectedSeries({
            //   id: matchingSeries?.seriesID,
            //   value: matchingSeries?.parentSeriesName
            //     ? `${matchingSeries?.seriesName} (${matchingSeries?.parentSeriesName})`
            //     : matchingSeries?.seriesName,
            // });

            dispatch(
              setLeagueTeamFilter({
                seriesId: {
                  id: matchingSeries?.seriesID,
                  value: matchingSeries?.parentSeriesName
                    ? `${matchingSeries?.seriesName} (${matchingSeries?.parentSeriesName})`
                    : matchingSeries?.seriesName,
                },
              })
            );

            getCreateTeamPropsCallbackHandler();
          }
        } else {
          getTeamsData({ seriesId: Number(seriesId) });
        }
      } else {
        dispatch(setError(res?.errorMessage));
        dispatch(setIsErrorModalOpen(true));
      }

      setIsLoading(false);
    }, [selectedLeague, matchingSeries]);

    useImperativeHandle(
      ref,
      () => {
        return {
          onRefresh: () => {},
        };
      },
      []
    );

    return (
      <>
        {/* <ConditionalRender
          condition={isFocused}
          ifTrue={ */}
        {isLoading ? (
          <View h={200}>
            <LoaderComponent />
          </View>
        ) : (
          <>
            <VStack flex={1} position="relative">
              {showFilter && (
                <HStack mx={13} mb={15} gap={10} alignItems="center">
                  <LeagueFilterComponent
                    open={isYearsModalOpen}
                    // value={selectedYear}
                    value={{
                      id: selectedYearGlobal || "All Years",
                      value: selectedYearGlobal || "All Years",
                    }}
                    title={t("SELECT_YEAR")}
                    onClose={setIsYearsModalOpen}
                    // onClickSelectedValue={(value) => {
                    //   if (value?.id !== selectedYear?.id) {
                    //     setSelectedYear(value);

                    //     let tempSeriesList = [];

                    //     if (selectedYear?.id === "All Years") {
                    //       tempSeriesList = seriesList;
                    //     } else {
                    //       tempSeriesList = seriesList.filter(
                    //         (series) =>
                    //           Number(series.year) === Number(selectedYear.id)
                    //       );
                    //     }

                    //     setLocalSelectedSeries({
                    //       id: tempSeriesList?.[0]?.seriesID,
                    //       value: tempSeriesList?.[0]?.parentSeriesId
                    //         ? `${tempSeriesList?.[0]?.seriesName} (${tempSeriesList?.[0]?.parentSeriesName})`
                    //         : tempSeriesList?.[0]?.seriesName,
                    //     });

                    //     dispatch(
                    //       setLeagueTeamFilter({
                    //         seriesId: {
                    //           id: tempSeriesList?.[0]?.seriesID,
                    //           value: tempSeriesList?.[0]?.parentSeriesId
                    //             ? `${tempSeriesList?.[0]?.seriesName} (${tempSeriesList?.[0]?.parentSeriesName})`
                    //             : tempSeriesList?.[0]?.seriesName,
                    //         },
                    //       })
                    //     );
                    //   }
                    // }}
                    // onClickSelectedValue={(value) => {
                    //   if (value?.id !== selectedYearGlobal) {
                    //     dispatch(setSelectedYear(String(value.id)));

                    //     let tempSeriesList =
                    //       value.id === "All Years"
                    //         ? seriesList
                    //         : seriesList.filter(
                    //             (series) =>
                    //               Number(series.year) === Number(value.id)
                    //           );

                    //     if (tempSeriesList?.[0]) {
                    //       dispatch(
                    //         setSelectedSeries({
                    //           id: tempSeriesList[0].seriesID,
                    //           seriesName: tempSeriesList[0].seriesName,
                    //         })
                    //       );
                    //     }
                    //   }
                    // }}

                    onClickSelectedValue={(value) => {
                      if (value?.id !== selectedYearGlobal) {
                        dispatch(setSelectedYear(String(value.id)));

                        let tempSeriesList =
                          value.id === "All Years"
                            ? seriesList
                            : seriesList.filter(
                                (series) =>
                                  Number(series.year) === Number(value.id)
                              );

                        const firstSeries = tempSeriesList?.[0];
                        if (firstSeries) {
                          dispatch(
                            setSelectedSeries({
                              id: firstSeries.seriesID,
                              seriesName: firstSeries.seriesName,
                            })
                          );

                          dispatch(
                            setMatchesResultFilter({
                              year: String(value.id),
                              seriesId: firstSeries.seriesID,
                            })
                          );

                          dispatch(
                            setLeagueTeamFilter({
                              seriesId: {
                                id: firstSeries.seriesID,
                                value: firstSeries.parentSeriesName
                                  ? `${firstSeries.seriesName} (${firstSeries.parentSeriesName})`
                                  : firstSeries.seriesName,
                              },
                            })
                          );

                          getTeamsData({ seriesId: firstSeries.seriesID });
                        }
                      }
                    }}
                    data={getUniqueYears(seriesList)}
                  />
                  <LeagueFilterComponent
                    // value={selectedSeries}
                    value={{
                      id:
                        selectedSeriesGlobal?.id !== "All Series"
                          ? selectedSeriesGlobal?.id
                          : selectedLocalSeries.id,
                      value:
                        selectedSeriesGlobal?.name !== "All Series"
                          ? selectedSeriesGlobal?.name
                          : selectedLocalSeries?.value,
                    }}
                    title={t("SELECT_SERIES")}
                    open={isSeriesModalOpen}
                    pressableStyle={{ flex: 1 }}
                    onClose={setIsseriesModalOpen}
                    data={transformSeriesList({
                      seriesList: filteredSeriesList,
                      includeAllSeries: false,
                    })}
                    // onClickSelectedValue={(value) => {
                    //   if (value?.id !== selectedSeries?.id) {
                    //     dispatch(setLeagueTeamFilter({ seriesId: value }));
                    //     dispatch(
                    //       setMatchesResultFilter({
                    //         seriesId: value?.id,
                    //       })
                    //     );
                    //     getCreateTeamPropsCallbackHandler();
                    //     setLocalSelectedSeries(value);
                    //     getTeamsData({
                    //       seriesId: Number(value?.id),
                    //     });
                    //   }
                    // }}

                    // onClickSelectedValue={(value) => {
                    //   if (value?.id !== selectedSeriesGlobal?.id) {
                    //     dispatch(
                    //       setSelectedSeries({
                    //         id: value.id,
                    //         seriesName: String(value.value),
                    //       })
                    //     );
                    //     dispatch(
                    //       setMatchesResultFilter({
                    //         seriesId: value?.id,
                    //         year: selectedYearGlobal,
                    //       })
                    //     );
                    //     getTeamsData({ seriesId: Number(value.id) });
                    //   }
                    // }}
                    onClickSelectedValue={(value) => {
                      if (value?.id !== selectedSeriesGlobal?.id) {
                        dispatch(
                          setSelectedSeries({
                            id: value.id,
                            seriesName: String(value.value),
                          })
                        );

                        dispatch(
                          setMatchesResultFilter({
                            year: selectedYearGlobal ?? "All Years",
                            seriesId: value.id,
                          })
                        );

                        dispatch(
                          setLeagueTeamFilter({
                            seriesId: {
                              id: value.id,
                              value: String(value.value),
                            },
                          })
                        );

                        getTeamsData({ seriesId: Number(value.id) });
                      }
                    }}
                    innerContainerStyle={{
                      justifyContent: "space-between",
                    }}
                  />
                </HStack>
              )}

              {formattedData?.length > 0 ? (
                <FlatList
                  px={13}
                  contentContainerStyle={{ gap: 10, paddingBottom: 70 }}
                  data={formattedData}
                  renderItem={renderItem}
                  keyExtractor={(item, index) => `${index}`}
                  // refreshControl={
                  //   <RefreshControl
                  //     refreshing={isLoading}
                  //     onRefresh={() =>
                  //       getTeamsData({seriesId: Number(matchingSeries?.seriesID)})
                  //     }
                  //     colors={[newDesignColors?.primaryColor]}
                  //   />
                  // }
                />
              ) : (
                <ScrollView
                  contentContainerStyle={{
                    flex: 1,
                    marginTop: 50,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  refreshControl={
                    <RefreshControl
                      refreshing={isLoading}
                      onRefresh={() =>
                        getTeamsData({
                          seriesId: Number(matchingSeries?.seriesID),
                        })
                      }
                      colors={[newDesignColors?.primaryColor]}
                    />
                  }
                >
                  <Text variant="mediumText12Black">{emptyDataString}</Text>
                  {canCreateTeam === 1 &&
                    !getParentSeriesIds(seriesList)?.includes(
                      leagueTeamFilter?.seriesId?.id
                    ) && (
                      <CustomButton
                        title={t("CREATE_TEAM")}
                        onPress={() => {
                          const seriesDetails = leagueTeamFilter?.seriesId;
                          if (seriesDetails) {
                            dispatch(
                              setSelectedSeries({
                                id: leagueTeamFilter?.seriesId?.id,
                                seriesName: leagueTeamFilter?.seriesId?.value,
                              })
                            );
                            dispatch(
                              setSelectedSeriesId(
                                leagueTeamFilter?.seriesId?.id
                              )
                            );
                            navigation.navigate("CreateOrUpdateTeamScreen", {
                              screenTitle: t("CREATE_TEAM"),
                              seriesDetails: leagueTeamFilter?.seriesId,
                              teamName: selectedTeamRef.current?.teamName ?? "",
                            });
                          }
                        }}
                        pressableStyle={{
                          marginTop: 20,
                        }}
                        textVariant="semiBoldText12White"
                        prefix={<AddIcon />}
                      />
                    )}
                </ScrollView>
              )}
            </VStack>
            {/* {canCreateTeam === 1 && (
                <CustomButton
                  title={CREATE_TEAM}
                  onPress={() => {
                    navigation.navigate('CreateOrUpdateTeamScreen', {
                      screenTitle: CREATE_TEAM,
                      seriesDetails: seriesRef.current,
                      teamName: selectedTeamRef.current?.teamName,
                    });
                  }}
                  pressableStyle={{
                    right: 0,
                    bottom: 100,
                    marginRight: 13,
                    paddingVertical: 12,
                    position: 'absolute',
                    paddingHorizontal: 20,
                  }}
                  textVariant="semiBoldText12White"
                />
              )} */}
          </>
        )}
        {/* //   }
        //   ifFalse={<LoaderComponent />}
        // /> */}

        <ActionSheetComponent
          actionSheetItems={actionSheetItems}
          title={selectedTeamRef.current?.teamName}
          ref={actionSheetRef}
        />

        <ModalComponent
          rightButtonTitle={t("OK")}
          showModal={showDeleteTeamModal}
          onClose={() => {
            setShowDeleteTeamModal(false);
          }}
          onClickOk={onClickOk}
          onClickCancel={() => {
            setShowDeleteTeamModal(false);
          }}
          headerTitle={t("DELETE_TEAM")}
        >
          <Text variant="mediumText15DotColor">
            {t("ARE_YOU_SURE_YOU_WANT_TO_DELETE_TEAM")}
          </Text>
        </ModalComponent>
      </>
    );
  }
);
