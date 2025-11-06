import {
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import Check from "../../../../../../../../assets/svgs/check.svg";
import {
  getLeagueSchedulesThunk,
  getTeamsListThunk,
} from "../../../../../../../api/thunks/leaguesThunk";
import {
  mySchedulesThunk,
  updatePlayerAvailableStatusThunk,
} from "../../../../../../../api/thunks/mySchedulesThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../../../../../../components/ActionSheetComponent";
import { ConditionalRender } from "../../../../../../../components/ConditionalRender";
import { EmptyDataComponent } from "../../../../../../../components/EmptyDataComponent";
import { InfoCardDropdown } from "../../../../../../../components/InfoCardDropdown";
import { LeagueFilterComponent } from "../../../../../../../components/LeagueFilterComponent";
import { LiveScoringCardComponent } from "../../../../../../../components/LiveScoringCardComponent";
import LoaderComponent from "../../../../../../../components/LoaderComponent";
import ModalComponent from "../../../../../../../components/ModalComponent";
import { Radio } from "../../../../../../../components/Radio";
import { SelectModalComponent } from "../../../../../../../components/SelectModalComponent";
import { SubmitButton } from "../../../../../../../components/SubmitButton";
import { TeamComponent } from "../../../../../../../components/TeamComponent";
import {
  LeagueMatches,
  SeriesList,
} from "../../../../../../../interfaces/LeaguesInterface";
import { IdValue } from "../../../../../../../interfaces/ScoringInterface";
import { AddIcon } from "../../../../../../../routes/LeagueTabs";
import {
  getCanCreateMatch,
  getLeagueDetails,
  getLeagueSchedule,
  getLeaguesSeriesList,
  getMatchesResultFilter,
  getSelectedClubId,
  getSelectedGlobalSeries,
  getSelectedGlobalYear,
  getSelectedLeague,
  getSelectedScheduleData,
  getTeamsList,
  getUserLoginDetails,
} from "../../../../../../../store/selector";
import {
  setSelectedSeries,
  setSelectedYear,
} from "../../../../../../../store/slices/filterSlice";
import {
  clearSchedulesList,
  setMatchesResultFilter,
} from "../../../../../../../store/slices/leaguesSlice";
import {
  MySchedulesDataProps,
  setSelectedSchedule,
} from "../../../../../../../store/slices/mySchedulesSlice";
import { dispatch } from "../../../../../../../store/store";
import { newDesignColors } from "../../../../../../../styles/colors";
import {
  formatDate,
  getTransformedTeamsList,
} from "../../../../../../../utils/common";
import { glReduxMeta } from "../../../../../../../utils/perf-improvement/gl-redux/gl-redux";
import {
  calculateTimeDifference,
  isToday,
  ScheduleStats,
} from "../../../../../ScheduleScreen";
import { availablityData } from "../../../../../ScheduleScreen/ScheduleScreen.helpers";
import {
  getUniqueYears,
  transformSeriesList,
} from "../../../HomeScreen/LeagueHomeScreen.helpers";

export const ScheduleScreen = forwardRef(({ route }, ref) => {
  const {
    teamId,
    seriesId,
    hideFilters = true,
    showOnlyTeamsFilters = false,
    onPressCard,
    showTeamAvailability = false,
    type,
  } = route.params;

  const navigation = useNavigation();
  const dispatchRedux = useDispatch();
  const teamsList = useSelector(getTeamsList) || [];
  const leagueDetails = useSelector(getLeagueDetails);
  const scheduleList = useSelector(getLeagueSchedule);
  const selectedLeague = useSelector(getSelectedLeague);
  const selectedClubId = useSelector(getSelectedClubId);
  const seriesList = useSelector(getLeaguesSeriesList) || [];
  const filtersData = useSelector(getMatchesResultFilter);
  const selectedSchedule = useSelector(getSelectedScheduleData);
  const loggedInUserDetails = useSelector(getUserLoginDetails);
  const canCreateMatch = useSelector(getCanCreateMatch);
  const selectedYearGlobal = useSelector(getSelectedGlobalYear);
  const selectedSeriesGlobal = useSelector(getSelectedGlobalSeries);

  const [loading, setLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isYearsModalOpen, setIsYearsModalOpen] = useState(false);
  const [isSeriesModalOpen, setIsseriesModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [openAvailablityModal, setOpenAvailibilityModal] = useState(false);
  const [selectedAvailibilityStatus, setSelectedAvailibilityStatus] =
    useState<string>();

  // const selectedYear = useRef<IdValue>({
  //   id: "All Years",
  //   value: "All Years",
  // });
  // const selectedSeries = useRef<IdValue>({
  //   id: "All Series",
  //   value: "All Series",
  // });
  const selectedTeam = useRef<IdValue>({
    id: "All Teams",
    value: "All Teams",
  });

  const actionSheetRef = useRef<ActionSheetComponentRefProps>(null);
  const isFirstRender = useRef(true);
  const isFocused = useIsFocused();

  const transformedTeamsList = getTransformedTeamsList(teamsList);

  const matchingSeries = useMemo(
    () =>
      seriesList?.find(
        (series: SeriesList) =>
          series?.seriesName === leagueDetails?.currentSeries
      ),
    [seriesList, leagueDetails]
  );

  const filteredSeriesList = useMemo(() => {
    let tempSeriesList = [];

    // if (selectedYear?.current?.id === "All Years") {
    if (!selectedYearGlobal || selectedYearGlobal === "All Years") {
      tempSeriesList = seriesList;
    } else {
      tempSeriesList = seriesList.filter(
        (series: SeriesList) =>
          Number(series.year) === Number(selectedYearGlobal)
      );
    }

    return tempSeriesList;
  }, [seriesList, selectedYearGlobal]);

  const actionSheetItems = useMemo(() => {
    return [
      {
        title: "View Team Members Availability",
        action: () => {
          navigation.navigate("TeamMembersAvailabiltyScreen");
        },
      },
      {
        title: "Give your availability",
        action: () => {
          setOpenAvailibilityModal(true);
        },
      },
    ];
  }, []);

  const getMatchesData = async ({
    seriesId,
    teamId,
    year,
    isRefresh = false,
    offSet,
  }: {
    seriesId: number | string;
    teamId?: number;
    year?: number;
    isRefresh?: boolean;
    offSet: number;
  }) => {
    if (!isRefresh) {
      setIsLoading(true);
    }

    await dispatch(
      getLeagueSchedulesThunk({
        clubId: !!selectedClubId
          ? selectedClubId
          : Number(selectedLeague?.clubId),
        seriesId: seriesId ? Number(seriesId) : "",
        teamId: teamId,
        year: year,
        offSet,
      })
    );

    isFirstRender.current = false;

    setTimeout(() => {
      setIsLoading(false);
    }, 300);
  };

  const getDataHandler = () => {
    dispatch(clearSchedulesList({}));
    getMatchesData({
      seriesId:
        filtersData?.seriesId === "All Series" ? "" : filtersData?.seriesId,
      teamId: filtersData?.teamId === "All Teams" ? "" : filtersData?.teamId,
      year: filtersData?.year === "All Years" ? "" : filtersData?.year,
      offSet: 0,
    });
  };

  const scheduleEmptyString = useMemo(() => {
    if (type === "league" && canCreateMatch === 1) {
      return t("LEAGUE_SCHEDULE_EMPTY");
    } else if (type === "league" && (!canCreateMatch || canCreateMatch === 0)) {
      return t("LEAGUE_SCHEDULE_EMPTY_NORMAL");
    } else if (type === "series" && canCreateMatch === 1) {
      return t("SERIES_SCHEDULE_EMPTY");
    } else if (type === "series" && (!canCreateMatch || canCreateMatch === 0)) {
      return t("SERIES_SCHEDULE_EMPTY_NORMAL");
    } else {
      return t("TEAM_SCHEDULE_EMPTY");
    }
  }, [type]);

  const selectAvailabilityStatusHandler = useCallback((status?: string) => {
    setSelectedAvailibilityStatus(status);
  }, []);

  const actionSheetOpenHandler = useCallback((item: MySchedulesDataProps) => {
    actionSheetRef.current?.open();
    dispatch(setSelectedSchedule({ ...item, clubId: selectedLeague?.clubId }));
  }, []);

  const availabilityModalCloseHandler = useCallback(() => {
    setOpenAvailibilityModal(false);
  }, []);

  const updatePlayerAvailableStatusHandler = useCallback(async () => {
    if (selectedSchedule) {
      await Promise.all([
        dispatch(
          updatePlayerAvailableStatusThunk({
            clubId: Number(selectedLeague?.clubId),
            fixtureId: selectedSchedule?.fixtureId,
            playerAvailabilityStatus: selectedAvailibilityStatus ?? "",
            playerId: loggedInUserDetails?.playerId,
          })
        ),
        dispatch(mySchedulesThunk({})),
        availabilityModalCloseHandler(),
        selectAvailabilityStatusHandler(),
      ]);
      getDataHandler();
    }
  }, [selectedSchedule, selectedAvailibilityStatus, loggedInUserDetails]);

  useEffect(() => {
    if (filtersData) {
      if (filtersData?.seriesId) {
        const seriesData = transformSeriesList({
          seriesList: filteredSeriesList,
        });
        // selectedSeries.current = seriesData?.find(
        //   (item) => item?.id == filtersData?.seriesId
        // ) ?? { id: "All Series", value: "All Series" };
      }
      if (filtersData?.teamId && filtersData?.teamId !== "All Teams") {
        selectedTeam.current = transformedTeamsList?.find(
          (item) => item?.id == filtersData?.teamId
        ) ?? {
          id: "All Teams",
          value: "All Teams",
        };
      }
      // if (filtersData?.year && filtersData?.year !== "All Years") {
      //   selectedYear.current = getUniqueYears(seriesList)?.find(
      //     (item) => item?.id == filtersData?.year
      //   ) ?? {
      //     id: "All Years",
      //     value: "All Years",
      //   };
      // }
    }
    // }, []);
  }, [filtersData, transformedTeamsList]);
  // useEffect(() => {
  //   if (selectedSeriesGlobal?.id) {
  //     dispatch(
  //       setMatchesResultFilter({
  //         year: selectedYearGlobal,
  //         seriesId: selectedSeriesGlobal?.id,
  //       })
  //     );
  //   }
  // }, [selectedYearGlobal, selectedSeriesGlobal?.id]);

  useEffect(() => {
    getDataHandler();
  }, [isFocused, filtersData]);

  const handleLoadMore = async () => {
    setLoading(true);
    if (scheduleList?.length % 50 === 0) {
      await getMatchesData({
        seriesId:
          filtersData?.seriesId === "All Series" ? "" : filtersData?.seriesId,
        teamId: filtersData?.teamId === "All Teams" ? "" : filtersData?.teamId,
        year: filtersData?.year === "All Years" ? "" : filtersData?.year,
        offSet: scheduleList?.length,
      });
    }
    setLoading(false);
  };

  useImperativeHandle(
    ref,
    () => {
      return {
        onRefresh: () => {
          getDataHandler();
        },
      };
    },
    [filtersData]
  );

  return (
    // <ConditionalRender
    //   condition={isFocused}
    //   ifTrue={
    <ConditionalRender
      condition={isLoading}
      ifTrue={
        <View h={200}>
          <LoaderComponent />
        </View>
      }
      ifFalse={
        <View flex={1} mt={hideFilters ? 0 : 10}>
          {hideFilters && (
            <HStack mx={13} mt={15} mb={5} gap={10} alignItems="center">
              <LeagueFilterComponent
                open={isYearsModalOpen}
                // value={selectedYear?.current}
                value={{
                  id: selectedYearGlobal || "All Years",
                  value: selectedYearGlobal || "All Years",
                }}
                title={"Select Year"}
                onClose={setIsYearsModalOpen}
                onClickSelectedValue={async (value) => {
                  // if (value?.id !== selectedYear?.current?.id) {
                  //   selectedYear.current = value;
                  if (value?.id !== selectedYearGlobal) {
                    dispatchRedux(setSelectedYear(String(value.id)));

                    let tempSeriesList;

                    if (value?.id === "All Years") {
                      tempSeriesList = seriesList;
                    } else {
                      tempSeriesList = seriesList?.filter(
                        (series: SeriesList) =>
                          Number(series.year) === Number(value?.id)
                      );
                    }

                    // selectedSeries.current = {
                    //   id: tempSeriesList?.[0]?.seriesID,
                    //   value: tempSeriesList?.[0]?.parentSeriesName
                    //     ? `${tempSeriesList?.[0]?.seriesName} (${tempSeriesList?.[0]?.parentSeriesName})`
                    //     : tempSeriesList?.[0]?.seriesName,
                    // };
                    if (tempSeriesList?.[0]) {
                      dispatchRedux(
                        setSelectedSeries({
                          id: String(tempSeriesList[0].seriesID),
                          seriesName: tempSeriesList[0].seriesName,
                        })
                      );
                    }

                    dispatch(
                      setMatchesResultFilter({
                        year: value?.id,
                        seriesId: Number(tempSeriesList?.[0]?.seriesID),
                      })
                    );

                    await dispatch(
                      getTeamsListThunk({
                        clubId: !!selectedClubId
                          ? selectedClubId
                          : Number(selectedLeague?.clubId),
                        seriesID: Number(tempSeriesList?.[0]?.seriesID),
                      })
                    );
                  }
                  selectedTeam.current = {
                    id: "All Teams",
                    value: "All Teams",
                  };
                }}
                data={getUniqueYears(seriesList)}
              />
              <LeagueFilterComponent
                // value={selectedSeries?.current}
                value={{
                  id: selectedSeriesGlobal?.id || "All Series",
                  value: selectedSeriesGlobal?.name || "All Series",
                }}
                title={"Select Series"}
                open={isSeriesModalOpen}
                pressableStyle={{ flex: 1 }}
                onClose={setIsseriesModalOpen}
                data={transformSeriesList({
                  seriesList: filteredSeriesList,
                  // includeAllSeries: selectedYear?.current?.id === "All Years",
                  includeAllSeries: selectedYearGlobal === "All Years",
                })}
                onClickSelectedValue={async (value) => {
                  // if (value?.id !== selectedSeries?.current?.id) {
                  //   selectedSeries.current = value;
                  if (value?.id !== selectedSeriesGlobal?.id) {
                    dispatchRedux(
                      setSelectedSeries({
                        id: value.id,
                        seriesName: String(value.value),
                      })
                    );
                    selectedTeam.current = {
                      id: "All Teams",
                      value: "All Teams",
                    };

                    dispatch(
                      setMatchesResultFilter({
                        seriesId: value?.id,
                        teamId: "All Teams",
                      })
                    );

                    // getMatchesData({
                    //   seriesId:
                    //     value?.id === "All Series" ? "" : Number(value?.id),
                    //   year:
                    //     selectedYear?.current?.id === "All Years"
                    //       ? undefined
                    //       : Number(selectedYear?.current?.id),
                    //   teamId: Number(selectedTeam?.current?.id),
                    // });

                    if (value?.id !== "All Series") {
                      await dispatch(
                        getTeamsListThunk({
                          clubId: !!selectedClubId
                            ? selectedClubId
                            : Number(selectedLeague?.clubId),
                          seriesID: Number(value?.id),
                        })
                      );
                    }
                  }
                }}
                innerContainerStyle={{ justifyContent: "space-between" }}
              />
              <Pressable
                p={13}
                borderWidth={1}
                borderRadius={15}
                bg={newDesignColors.white}
                borderColor={newDesignColors.borderColor}
                onPress={() => {
                  setIsFilterModalOpen(true);
                }}
              >
                <Image
                  source={require("../../../../../../../../assets/icons/filterIcon.png")}
                  w={17}
                  h={17}
                  alt=""
                />
              </Pressable>
            </HStack>
          )}

          {showOnlyTeamsFilters && (
            <InfoCardDropdown
              style={{ marginHorizontal: 13, marginVertical: 10 }}
              title={selectedTeam?.current?.value as string}
              onPress={() => setIsFilterModalOpen(true)}
            />
          )}

          <FlatList
            data={scheduleList ?? []}
            renderItem={({
              item,
              index,
            }: {
              item: LeagueMatches;
              index: number;
            }) => {
              return item?.isPlaying &&
                item?.countOfPlayerStatus &&
                showTeamAvailability ? (
                <Pressable
                  bg={newDesignColors.white}
                  borderWidth={1}
                  borderColor={newDesignColors.borderColor}
                  p={15}
                  mb={15}
                  borderRadius={8}
                  onPress={() => actionSheetOpenHandler(item)}
                >
                  <HStack alignItems="center" justifyContent="space-between">
                    <VStack>
                      <Text variant="mediumText12Orange">
                        {item?.seriesName}
                      </Text>
                      {item?.location && (
                        <Text variant="mediumText11DotColor">{`${item?.location}`}</Text>
                      )}
                    </VStack>
                    <HStack alignItems="center" gap={5}>
                      <Image
                        source={require("../../../../../../../../assets/icons/user-octagon.png")}
                        h={20}
                        w={20}
                        alt=""
                      />
                      <Text
                        textTransform="capitalize"
                        variant="semiBoldMediumText10Black"
                      >
                        {item?.playerRole}
                      </Text>
                      <Pressable
                        onPress={() => {
                          onPressCard(item);
                          getDataHandler();
                        }}
                        pointerEvents="auto"
                      >
                        <Image
                          source={require("../../../../../../../../assets/icons/more.png")}
                          style={{
                            height: 18,
                            width: 16,
                          }}
                        />
                      </Pressable>
                    </HStack>
                  </HStack>
                  <HStack alignItems="center" justifyContent="space-between">
                    <VStack flex={1}>
                      <TeamComponent
                        logo={item?.t1_logo_file_path}
                        teamName={item?.teamOneName}
                        meta={glReduxMeta}
                      />
                      <TeamComponent
                        logo={item?.t2_logo_file_path}
                        teamName={item?.teamTwoName}
                        meta={glReduxMeta}
                      />
                    </VStack>
                    <VStack>
                      <Text variant="mediumText9" textAlign="right" mb={4}>
                        {item?.time}
                      </Text>
                      <Text variant="mediumText12Black">
                        {item?.date && item?.date !== "TBD"
                          ? formatDate({ dateString: item?.date })
                          : "TBD"}
                      </Text>
                    </VStack>
                  </HStack>
                  <HStack
                    pt={15}
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <HStack gap={10}>
                      <ScheduleStats
                        imageType="avaliable"
                        value={
                          item?.countOfPlayerStatus?.countOfAvailablePlayers
                        }
                      />
                      <ScheduleStats
                        imageType="not_available"
                        value={
                          item?.countOfPlayerStatus?.countOfNotAvailablePlayers
                        }
                      />
                      <ScheduleStats
                        imageType="not_sure"
                        value={item?.countOfPlayerStatus?.countOfNotSurePlayers}
                      />
                    </HStack>

                    <ConditionalRender
                      condition={item?.countOfPlayerStatus?.isTeamFinalized}
                      ifTrue={
                        <HStack alignItems="center" gap={5}>
                          <Check width={20} height={20} />
                          <Text variant="mediumText10Black">
                            {t("FINALIZED")}
                          </Text>
                        </HStack>
                      }
                      ifFalse={
                        isToday(item?.date) &&
                        calculateTimeDifference({
                          date: item?.date,
                          time: item?.time,
                        }) !== "" && (
                          <HStack alignItems="center" gap={5}>
                            <Text variant="mediumText9DotColor">Starts in</Text>
                            <Text variant="mediumText9Orange">
                              {calculateTimeDifference({
                                date: item?.date,
                                time: item?.time,
                              })}
                            </Text>
                          </HStack>
                        )
                      }
                    />
                  </HStack>
                </Pressable>
              ) : (
                <VStack mb={index === (scheduleList?.length ?? 0) - 1 ? 16 : 0}>
                  <LiveScoringCardComponent
                    style={{ marginBottom: 10 }}
                    item={item}
                    showMore={true}
                    type={"Upcoming games"}
                    onPress={onPressCard}
                  />
                </VStack>
              );
            }}
            ListEmptyComponent={
              <View justifyContent="center" alignItems="center" flex={1}>
                <EmptyDataComponent title={scheduleEmptyString} hideImage />
                {canCreateMatch === 1 && (
                  <SubmitButton
                    title={t("CREATE_SCHEDULE")}
                    onPress={() =>
                      navigation.navigate("ManageFixtureScreen", {
                        mode: "Add",
                        seriesId,
                      })
                    }
                    prefix={<AddIcon />}
                  />
                )}
              </View>
            }
            contentContainerStyle={{
              marginHorizontal: 13,
              paddingVertical: 10,
            }}
            marginHorizontal={13}
            removeClippedSubviews={true}
            onEndReachedThreshold={0.7}
            onEndReached={handleLoadMore}
            ListFooterComponent={
              <ConditionalRender
                condition={loading}
                ifTrue={<LoaderComponent text="Load More" />}
                ifFalse={<></>}
              />
            }
            estimatedItemSize={140}
          />

          <ActionSheetComponent
            actionSheetItems={actionSheetItems}
            ref={actionSheetRef}
          />

          {openAvailablityModal && (
            <ModalComponent
              showModal={openAvailablityModal}
              onClickCancel={availabilityModalCloseHandler}
              onClose={availabilityModalCloseHandler}
              headerTitle={t("SELECT_AVAILABILITY")}
              contentStyle={{ width: "70%" }}
              showHeaderDivider
              showFooterDivider
              onClickOk={updatePlayerAvailableStatusHandler}
            >
              {availablityData?.map((item) => (
                <Pressable
                  key={item?.value}
                  flexDirection="row"
                  alignItems="center"
                  gap={15}
                  onPress={() => selectAvailabilityStatusHandler(item?.value)}
                >
                  <Radio
                    isActive={selectedAvailibilityStatus === item?.value}
                  />
                  <Image
                    source={item?.image}
                    h={item?.imageHeight}
                    w={item?.imageWidth}
                    alt=""
                  />
                  <Text variant="mediumTextBlack">{item?.title}</Text>
                </Pressable>
              ))}
            </ModalComponent>
          )}

          {isFilterModalOpen && (
            <SelectModalComponent
              showModal={isFilterModalOpen}
              onClose={() => setIsFilterModalOpen(false)}
              onClickCancel={() => {
                setIsFilterModalOpen(false);
              }}
              onClickOk={(data) => {
                dispatch(
                  setMatchesResultFilter({
                    teamId: data?.id,
                  })
                );
                selectedTeam.current = data;
                setIsFilterModalOpen(false);
                // if (data?.id !== "All Teams") {
                //   dispatch(clearSchedulesList({}));
                //   getMatchesData({
                //     seriesId: selectedSeries?.current?.id,
                //     year:
                //       selectedYear?.current?.id === "All Years"
                //         ? undefined
                //         : Number(selectedYear?.current?.id),
                //     teamId:
                //       data?.id === "All Teams"
                //         ? undefined
                //         : Number(data?.id),
                //   });
                // }
              }}
              headerTitle={"Select Team"}
              value={selectedTeam?.current}
              data={[
                {
                  id: "All Teams",
                  value: "All Teams",
                },
                ...(transformedTeamsList || []),
              ]}
              contentStyle={{ width: "70%", maxHeight: "45%" }}
            />
          )}
        </View>
      }
    />
    //   }
    //   ifFalse={<LoaderComponent />}
    // />
  );
});
