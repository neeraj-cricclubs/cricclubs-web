import {
  FlatList,
  HStack,
  Image,
  Pressable,
  RefreshControl,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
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
import { useSelector } from "react-redux";
import {
  getLeagueMatchesThunk,
  getTeamsListThunk,
} from "../../../../../../../api/thunks/leaguesThunk";
import { deleteScoreCardThunk } from "../../../../../../../api/thunks/scoreCardsThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../../../../../../components/ActionSheetComponent";
import { ConditionalRender } from "../../../../../../../components/ConditionalRender";
import { EmptyDataComponent } from "../../../../../../../components/EmptyDataComponent";
import { FixtureCardComponent2 } from "../../../../../../../components/FixtureCardComponent";
import { InfoCardDropdown } from "../../../../../../../components/InfoCardDropdown";
import { LeagueFilterComponent } from "../../../../../../../components/LeagueFilterComponent";
import LoaderComponent from "../../../../../../../components/LoaderComponent";
import ModalComponent from "../../../../../../../components/ModalComponent";
import { SelectModalComponent } from "../../../../../../../components/SelectModalComponent";
import { ScoreCardController } from "../../../../../../../controllers/ScoreCardController";
import {
  LeagueMatches,
  SeriesList,
} from "../../../../../../../interfaces/LeaguesInterface";
import {
  IdValue,
  StringOrNumber,
} from "../../../../../../../interfaces/ScoringInterface";
import {
  getHasInitialized,
  getLeagueDetails,
  getLeagueMatches,
  getLeaguesSeriesList,
  getMatchesResultFilter,
  getSelectedClubId,
  getSelectedGlobalSeries,
  getSelectedGlobalYear,
  getSelectedLeague,
  getTeamsList,
} from "../../../../../../../store/selector";
import {
  setHasInitialized,
  setSelectedSeries,
  setSelectedTab,
  setSelectedYear,
} from "../../../../../../../store/slices/filterSlice";
import {
  clearMatchesList,
  setMatchesResultFilter,
} from "../../../../../../../store/slices/leaguesSlice";
import { setSelectedMatch } from "../../../../../../../store/slices/myMatchesSlice";
import { clearScorecardData } from "../../../../../../../store/slices/scoreCardSlice";
import { dispatch } from "../../../../../../../store/store";
import { colors, newDesignColors } from "../../../../../../../styles/colors";
import {
  getTransformedTeamsList,
  openYoutubeUrl,
} from "../../../../../../../utils/common";
import { SCORE_CARD_SCREEN } from "../../../../../../../utils/strings";
import { convertBallsToOvers } from "../../../../../MatchesScreen/MatchesScreen.helpers";
import {
  getUniqueYears,
  transformSeriesList,
} from "../../../HomeScreen/LeagueHomeScreen.helpers";

export const ResultsScreen = forwardRef(({ route }, ref) => {
  const {
    teamId,
    seriesId,
    hideFilters = true,
    showOnlyTeamsFilters = false,
    resultsEmptyString,
  } = route.params;

  const navigation = useNavigation();
  const scoreCardController = new ScoreCardController();

  const teamsList = useSelector(getTeamsList) || [];
  const matchesList = useSelector(getLeagueMatches);
  const leagueDetails = useSelector(getLeagueDetails);
  const selectedLeague = useSelector(getSelectedLeague);
  const selectedClubId = useSelector(getSelectedClubId);
  const seriesList = useSelector(getLeaguesSeriesList) || [];
  const filtersData = useSelector(getMatchesResultFilter);
  const selectedYearGlobal = useSelector(getSelectedGlobalYear);
  const selectedSeriesGlobal = useSelector(getSelectedGlobalSeries);
  const hasInitialized = useSelector(getHasInitialized);

  const [isLoading, setIsLoading] = useState(true);
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [isYearsModalOpen, setIsYearsModalOpen] = useState(false);
  const [isSeriesModalOpen, setIsseriesModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [openMoreActionSheet, setOpenMoreActionSheet] = useState(false);
  const [openYoutubeActionSheet, setOpenYoutubeActionSheet] = useState(false);
  const [showDeleteMatchModal, setShowDeleteMatchModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const isFetching = useRef(false);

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
  const moreActionSheetRef = useRef<ActionSheetComponentRefProps>(null);
  const youtubeActionSheetRef = useRef<ActionSheetComponentRefProps>(null);
  const selectedMatchRef = useRef<LeagueMatches | null>(null);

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

  const actionSheetItems = useMemo(
    () =>
      videoUrls?.map((url, index) => ({
        title: `Part ${index + 1}`,
        action: () => {
          // Perform action with the video URL
          openYoutubeUrl(url);
        },
        imageSource: "",
      })),
    [videoUrls]
  );

  const moreActionSheetItems = [
    {
      title: t("DELETE_SCORECARD"),
      action: () => {
        setShowDeleteMatchModal(true);
      },
      imageSource: "",
    },
  ];
  useEffect(() => {
    console.log("ResultsResultsResultsResultsResultsResultsResults");
    
    if (matchesList?.length > 0) {
      dispatch(setSelectedTab("Results"));
    } else {
      dispatch(setSelectedTab("Schedule"));
    }
  }, [matchesList])

  const filteredSeriesList = useMemo(() => {
    let tempSeriesList = [];

    // if (selectedYear?.current?.id === "All Years") {
    if (!selectedYearGlobal || selectedYearGlobal === "All Years") {
      tempSeriesList = seriesList;
    } else {
      tempSeriesList = seriesList.filter(
        // (series) => Number(series.year) === Number(selectedYear?.current.id)
        (series: SeriesList) =>
          Number(series.year) === Number(selectedYearGlobal)
      );
    }

    return tempSeriesList;
  }, [seriesList, selectedYearGlobal]);

  const getMatchesData = async ({
    teamId,
    offSet,
    seriesId,
    isRefresh = false,
  }: {
    seriesId: StringOrNumber;
    teamId?: StringOrNumber;
    isRefresh?: boolean;
    offSet: number;
  }) => {
    if (!isRefresh) {
      setIsLoading(true);
    }

    await dispatch(
      getLeagueMatchesThunk({
        clubId: !!selectedClubId
          ? selectedClubId
          : Number(selectedLeague?.clubId),
        seriesId: seriesId ? Number(seriesId) : "",
        teamId: teamId,
        offSet,
      })
    );
    isFirstRender.current = false;
    setTimeout(() => {
      setIsLoading(false);
    }, 300);
  };

  const getTeamsListHandler = async (value: IdValue) => {
    selectedTeam.current = {
      id: "All Teams",
      value: "All Teams",
    };
    // if (value?.id !== selectedSeries?.current?.id) {
    if (value?.id !== selectedSeriesGlobal?.id) {
      // selectedSeries.current = value;
      dispatch(
        setMatchesResultFilter({
          seriesId: value?.id,
          teamId: "All Teams",
        })
      );

      // await getMatchesData({
      //   seriesId: value?.id === "All Series" ? "" : Number(value?.id),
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
  };

  const renderItem = useCallback(
    ({ item, index }: { item: LeagueMatches; index: number }) => (
      <VStack mb={index === (matchesList?.length ?? 0) - 1 ? 16 : 0}>
        <FixtureCardComponent2
          item={item}
          // overs={item?.overs}
          t1_1overs={convertBallsToOvers(item?.t1balls)}
          t1_2overs={convertBallsToOvers(item?.t1_2balls)}
          t2_1overs={convertBallsToOvers(item?.t2balls)}
          t2_2overs={convertBallsToOvers(item?.t2_2balls)}
          t1overs={convertBallsToOvers(item?.t1balls)}
          t2overs={convertBallsToOvers(item?.t2balls)}
          t1total={item?.t1total}
          t2total={item?.t2total}
          t1wickets={item?.t1wickets}
          t2wickets={item?.t2wickets}
          result={item?.result}
          date={item?.matchDate}
          t1Name={item?.teamOneName}
          t2Name={item?.teamTwoName}
          t1_1total={item?.t1_1total}
          t1_2total={item?.t1_2total}
          t2_1total={item?.t2_1total}
          t2_2total={item?.t2_2total}
          groundName={item?.location ?? ""}
          // time={item?.lastUpdatedDate}
          isComplete={item?.isComplete}
          seriesName={item?.seriesName}
          t1_1wickets={item?.t1_1wickets}
          t1_2wickets={item?.t1_2wickets}
          t2_1wickets={item?.t2_1wickets}
          t2_2wickets={item?.t2_2wickets}
          t1Logo={item?.t1_logo_file_path}
          t2Logo={item?.t2_logo_file_path}
          lastUpdated={item?.timeSinceLastUpdate}
          seriesType={item?.seriesType}
          status={item?.status}
          canDelete={item?.canDelete === 1 ? true : false}
          onClickMore={() => {
            moreActionSheetRef.current?.open();
            selectedMatchRef.current = item;
          }}
          liveStreamingLink={item?.live_streaming_link}
          onPress={(data) => {
            dispatch(clearScorecardData({}));
            dispatch(setSelectedMatch(data));
            // navigation.navigate(SCORE_CARD_SCREEN);
            navigation.navigate(SCORE_CARD_SCREEN, {
              enableShare: true,
              showReload: true,
              showVideo: data?.live_streaming_link?.length > 0,
              onPressRefresh: () => {
                scoreCardController.refreshScorecard();
              },
            });
          }}
          onPressYoutube={(data) => {
            setVideoUrls(data);
            youtubeActionSheetRef.current?.open();
          }}
        />
      </VStack>
    ),
    [matchesList]
  );

  const keyExtractor = useCallback((_, index: number) => String(index + 1), []);

  const handleLoadMore = async () => {
    setLoading(true);
    if (matchesList?.length % 50 === 0) {
      await getMatchesData({
        // seriesId:
        //   filtersData?.seriesId === "All Series" ? "" : filtersData?.seriesId,
        seriesId:
          selectedSeriesGlobal?.id && selectedSeriesGlobal?.id !== "All Series"
            ? selectedSeriesGlobal.id
            : filtersData?.seriesId === "All Series"
              ? ""
              : filtersData?.seriesId,

        teamId: !hideFilters
          ? teamId
          : filtersData?.teamId === "All Teams"
            ? ""
            : filtersData?.teamId,
        offSet: matchesList?.length,
        isRefresh: true,
      });
    }
    setLoading(false);
  };

  const getDataHandler = async (isRefresh: boolean = false) => {
    dispatch(clearMatchesList({}));
    isFetching.current = true;
    await getMatchesData({
      seriesId:
        // filtersData?.seriesId === "All Series" ? "" : filtersData?.seriesId,
        selectedSeriesGlobal?.id && selectedSeriesGlobal?.id !== "All Series"
          ? selectedSeriesGlobal.id
          : filtersData?.seriesId === "All Series"
            ? ""
            : filtersData?.seriesId,
      teamId: !hideFilters
        ? teamId
        : filtersData?.teamId === "All Teams"
          ? ""
          : filtersData?.teamId,
      offSet: 0,
      isRefresh,
    });
    isFetching.current = false;
  };

  const hasSetDefault = useRef(false);

  useEffect(() => {
    //   if (filtersData) {
    //     if (filtersData?.seriesId && filtersData?.seriesId !== "All Series") {
    //       const seriesData = transformSeriesList({
    //         seriesList: filteredSeriesList,
    //       });
    //       selectedSeries.current = seriesData?.find(
    //         (item) => item?.id === filtersData?.seriesId
    //       ) ?? { id: "All Series", value: "All Series" };
    //     }
    //     if (filtersData?.teamId && filtersData?.teamId !== "All Teams") {
    //       selectedTeam.current = transformedTeamsList?.find(
    //         (item) => item?.id === filtersData?.teamId
    //       ) ?? {
    //         id: "All Teams",
    //         value: "All Teams",
    //       };
    //     }
    //     if (filtersData?.year && filtersData?.year !== "All Years") {
    //       selectedYear.current = getUniqueYears(seriesList)?.find(
    //         (item) => item?.id == filtersData?.year
    //       ) ?? {
    //         id: "All Years",
    //         value: "All Years",
    //       };
    //     }
    //   }
    // }, []);

    if (filtersData?.teamId && filtersData?.teamId !== "All Teams") {
      selectedTeam.current = transformedTeamsList?.find(
        (item) => item?.id == filtersData?.teamId
      ) ?? {
        id: "All Teams",
        value: "All Teams",
      };
    }

    if (hasInitialized || !seriesList?.length) return;

    const filtersAreValid =
      filtersData?.seriesId && filtersData?.seriesId !== "All Series";
    const yearIsValid = filtersData?.year && filtersData?.year !== "All Years";

    // Set filters only if invalid
    if (!filtersAreValid || !yearIsValid) {
      dispatch(
        setMatchesResultFilter({
          seriesId: "All Series",
          year: "All Years",
          teamId: "All Teams",
        })
      );
      dispatch(
        setSelectedSeries({ id: "All Series", seriesName: "All Series" })
      );
      dispatch(setSelectedYear("All Years"));
    } else {
      const seriesData = transformSeriesList({
        seriesList: filteredSeriesList,
      });
      const foundSeries = seriesData?.find(
        (item) => item?.id === filtersData?.seriesId
      );
      if (foundSeries) {
        dispatch(
          setSelectedSeries({
            id: String(foundSeries.id),
            seriesName: foundSeries.value,
          })
        );
      }

      const yearObj = getUniqueYears(seriesList)?.find(
        (item) => item?.id == filtersData?.year
      );
      if (yearObj) {
        dispatch(setSelectedYear(String(yearObj.id)));
      }
    }

    dispatch(setHasInitialized(true));
  }, [seriesList]);

  useEffect(() => {
    if (isFocused && !isFetching.current) {
      getDataHandler();
    }
  }, [filtersData, isFocused]);

  useEffect(() => {
    if (!hasInitialized) {
      if (!seriesList?.length) return;

      const isSeriesUnset =
        !selectedSeriesGlobal?.id || selectedSeriesGlobal?.id === "All Series";
      const isYearUnset =
        !selectedYearGlobal || selectedYearGlobal === "All Years";

      if (isSeriesUnset || isYearUnset) {
        dispatch(
          setMatchesResultFilter({
            seriesId: "All Series",
            year: "All Years",
            teamId: "All Teams",
          })
        );
      }

      if (isSeriesUnset) {
        dispatch(
          setSelectedSeries({
            id: "All Series",
            seriesName: "All Series",
          })
        );
      }

      if (isYearUnset) {
        dispatch(setSelectedYear("All Years"));
      }

      dispatch(setHasInitialized(true));
    }
  }, [seriesList]);

  useImperativeHandle(
    ref,
    () => {
      return {
        onRefresh: () => {
          getDataHandler(true);
        },
      };
    },
    [filtersData]
  );

  return (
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
                  if (value?.id !== selectedYearGlobal) {
                    // selectedYear.current = value;

                    dispatch(setSelectedYear(String(value.id)));

                    let tempSeriesList;

                    if (value?.id === "All Years") {
                      tempSeriesList = seriesList;
                    } else {
                      tempSeriesList = seriesList?.filter(
                        (series) => Number(series.year) === Number(value?.id)
                      );
                    }

                    // selectedSeries.current = {
                    //   id: tempSeriesList?.[0]?.seriesID,
                    //   value: tempSeriesList?.[0]?.parentSeriesName
                    //     ? `${tempSeriesList?.[0]?.seriesName} (${tempSeriesList?.[0]?.parentSeriesName})`
                    //     : tempSeriesList?.[0]?.seriesName,
                    // };
                    if (tempSeriesList?.[0]) {
                      dispatch(
                        setSelectedSeries({
                          id: String(tempSeriesList[0].seriesID),
                          seriesName: tempSeriesList[0].parentSeriesName
                            ? `${tempSeriesList[0].seriesName} (${tempSeriesList[0].parentSeriesName})`
                            : tempSeriesList[0].seriesName,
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
                // onClickSelectedValue={getTeamsListHandler}
                onClickSelectedValue={async (value) => {
                  if (value?.id !== selectedSeriesGlobal?.id) {
                    // Update global Redux state
                    dispatch(
                      setSelectedSeries({
                        id: value.id,
                        seriesName: String(value.value),
                      })
                    );

                    // Update local filter state
                    dispatch(
                      setMatchesResultFilter({
                        seriesId: String(value.id),
                        teamId: "All Teams",
                      })
                    );

                    if (value?.id !== "All Series") {
                      await dispatch(
                        getTeamsListThunk({
                          clubId: selectedClubId ?? selectedLeague?.clubId,
                          seriesID: Number(value.id),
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
            // flex={1}
            data={matchesList ?? []}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            refreshControl={
              <RefreshControl
                refreshing={isLoading}
                // onRefresh={() => getTeamsListHandler(selectedSeries?.current)}
                onRefresh={() => getDataHandler()}
                colors={[colors.primaryColor2]}
              />
            }
            ListEmptyComponent={
              <EmptyDataComponent title={resultsEmptyString} hideImage />
            }
            removeClippedSubviews={true}
            contentContainerStyle={{ paddingTop: 10 }}
            onEndReachedThreshold={0.7}
            onEndReached={handleLoadMore}
            ListFooterComponent={
              <ConditionalRender
                condition={loading}
                ifTrue={<LoaderComponent text="Load More" />}
                ifFalse={<></>}
              />
            }
            estimatedItemSize={169}
          />

          {isFilterModalOpen && (
            <SelectModalComponent
              showModal={isFilterModalOpen}
              onClose={() => setIsFilterModalOpen(false)}
              onClickCancel={() => {
                setIsFilterModalOpen(false);
              }}
              onClickOk={(data) => {
                selectedTeam.current = data;
                dispatch(
                  setMatchesResultFilter({
                    // teamId: data?.id,
                    teamId: String(data?.id),
                  })
                );
                setIsFilterModalOpen(false);
                // dispatch(clearMatchesList({}));

                // getMatchesData({
                //   seriesId: selectedSeries?.current?.id,
                //   teamId:
                //     data?.id === "All Teams" ? undefined : Number(data?.id),
                // });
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

          <ActionSheetComponent
            actionSheetItems={actionSheetItems}
            ref={youtubeActionSheetRef}
          />

          <ActionSheetComponent
            title={t("ADMIN_ACTIONS")}
            actionSheetItems={moreActionSheetItems}
            ref={moreActionSheetRef}
          />

          {showDeleteMatchModal && (
            <ModalComponent
              showModal={showDeleteMatchModal}
              onClose={() => { }}
              onClickCancel={() => {
                setShowDeleteMatchModal(false);
              }}
              onClickOk={async () => {
                const response = await unwrapResult(
                  await dispatch(
                    deleteScoreCardThunk({
                      clubId: Number(selectedMatchRef.current?.clubId),
                      matchId: Number(selectedMatchRef.current?.matchId),
                    })
                  )
                );

                setShowDeleteMatchModal(false);

                if (response.responseState) {
                  getDataHandler();
                }
              }}
              contentStyle={{ width: "70%" }}
              headerTitle={t("DELETE_MATCH")}
              rightButtonTitle={t("YES")}
            >
              <Text>{t("ARE_YOU_SURE_TO_DELETE_THE_MATCH")}</Text>
            </ModalComponent>
          )}
        </View>
      }
    />
    //   }
    //   ifFalse={<LoaderComponent />}
    // />
  );
});
