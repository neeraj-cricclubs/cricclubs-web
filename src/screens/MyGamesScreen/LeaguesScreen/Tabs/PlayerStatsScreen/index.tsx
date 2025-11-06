import {
  HStack,
  RefreshControl,
  ScrollView,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
// import { useSelector } from "react-redux";
import { useDispatch, useSelector } from "react-redux";
import { getPlayerStatsThunk } from "../../../../../api/thunks/leaguesThunk";
import { LeagueFilterComponent } from "../../../../../components/LeagueFilterComponent";
import { LiveScoringSectionHeaderComponent } from "../../../../../components/LiveScoringSectionHeaderComponent";
import LoaderComponent from "../../../../../components/LoaderComponent";
import { PlayerStatsCard } from "../../../../../components/PlayerStatsCard";
import { TopPerformerOfTheSeriesCard } from "../../../../../components/TopPerformerOfTheSeriesCard";
import { SeriesList } from "../../../../../interfaces/LeaguesInterface";
import {
  IdValue,
  StringOrNumber,
} from "../../../../../interfaces/ScoringInterface";
import {
  getLeagueDetails,
  getLeaguesSeriesList,
  getPlayerStats,
  getSelectedClubId,
  getSelectedGlobalSeries,
  getSelectedGlobalYear,
  getSelectedLeague,
} from "../../../../../store/selector";
import {
  setSelectedSeries,
  setSelectedYear,
} from "../../../../../store/slices/filterSlice";
import {
  setMatchesResultFilter,
  setTransformedSeriesList,
} from "../../../../../store/slices/leaguesSlice";
import { newDesignColors } from "../../../../../styles/colors";
import {
  BATTING_STATS,
  BOWLING_STATS,
  FIELDING_STATS,
  TOP_PERFORMER_OF_THE_SERIES,
} from "../../../../../utils/strings";
import {
  getUniqueYears,
  transformSeriesList,
} from "../HomeScreen/LeagueHomeScreen.helpers";
import { groupDataByType } from "./PlayerStastScreen.helpers";

interface PlayerStatsScreenProps {
  otherStats?: boolean;
  teamId?: StringOrNumber;
  seriesId?: StringOrNumber;
  showSeriesDropdown?: boolean;
  showFilterInTopPerformersList?: boolean;
  emptyDataString?: string;
  fromDeepLink?: boolean;
  useTeamIdToMakeStatsApi?: boolean;
  forLeague?: boolean;
}

export const PlayerStatsScreen = forwardRef(
  (
    {
      teamId = "",
      seriesId,
      otherStats = false,
      showSeriesDropdown = true,
      showFilterInTopPerformersList = true,
      emptyDataString,
      fromDeepLink,
      useTeamIdToMakeStatsApi = false,
      forLeague = false,
    }: PlayerStatsScreenProps,
    ref
  ) => {
    const dispatch = useDispatch();
    const selectedLeague = useSelector(getSelectedLeague);
    const playerStats = useSelector(getPlayerStats) || [];
    const leagueDetails = useSelector(getLeagueDetails);
    const selectedClubId = useSelector(getSelectedClubId);
    const seriesList = useSelector(getLeaguesSeriesList) || [];
    const selectedYearGlobal = useSelector(getSelectedGlobalYear);
    const selectedSeriesGlobal = useSelector(getSelectedGlobalSeries);

    const navigation = useNavigation();
    const isFocused = useIsFocused();

    const [isLoading, setIsLoading] = useState(!leagueDetails);
    const [refreshing, setRefreshing] = useState(false);
    const [isYearsModalOpen, setIsYearsModalOpen] = useState(false);
    const [isSeriesModalOpen, setIsseriesModalOpen] = useState(false);
    const [playerStatsshowMore, setPlayerStatsShowMore] = useState({
      batting: false,
      bowling: false,
      fielding: false,
      rankings: false,
    });
    // const selectedYear = useRef<IdValue>({
    //   id: "All Years",
    //   value: "All Years",
    // });
    const selectedSeries = useRef<IdValue>({
      id: "All Series",
      value: "All Series",
    });

    const initialRender = useRef(true);

    const matchingSeries = useMemo(
      () =>
        seriesList?.find(
          (series: SeriesList) =>
            series?.seriesName === leagueDetails?.currentSeries
        ),
      [seriesList, leagueDetails]
    );

    const playerStatsData = useMemo(
      () => groupDataByType(playerStats),
      [playerStats]
    );

    const getData = async ({
      seriesId,
      teamId,
    }: {
      seriesId: number;
      teamId: number;
    }) => {
      initialRender.current && !leagueDetails && setIsLoading(true);

      await dispatch(
        getPlayerStatsThunk({
          clubId: !!selectedClubId
            ? selectedClubId
            : Number(selectedLeague?.clubId),
          seriesId: seriesId,
          teamId: teamId,
        }) as any
      );

      initialRender.current = false;

      setIsLoading(false);
    };

    const filteredSeriesList = useMemo(() => {
      let tempSeriesList = [];

      // if (selectedYear.current?.id === "All Years") {
      if (!selectedYearGlobal || selectedYearGlobal === "All Years") {
        tempSeriesList = seriesList;
      } else {
        tempSeriesList = seriesList?.filter(
          (series: SeriesList) =>
            Number(series.year) === Number(selectedYearGlobal)
        );
      }

      // const data = transformSeriesList({
      //   seriesList: filteredSeriesList,
      //   includeAllSeries: false,
      // });

      // dispatch(setTransformedSeriesList(data));

      // setSelectedSeries(data?.[0] ?? {});
      // getData({
      //   seriesId: Number(data?.[0]?.id),
      // });

      return tempSeriesList;
    }, [seriesList, selectedYearGlobal]);

    // Default to first series when none selected globally
    useEffect(() => {
      if (
        filteredSeriesList &&
        filteredSeriesList.length > 0 &&
        (!selectedSeriesGlobal?.id || selectedSeriesGlobal?.id === "All Series")
      ) {
        const firstSeries = matchingSeries ?? filteredSeriesList[0];

        selectedSeries.current = {
          id: firstSeries?.seriesID,
          value: firstSeries?.parentSeriesName
            ? `${firstSeries?.seriesName} (${firstSeries?.parentSeriesName})`
            : firstSeries?.seriesName,
        } as any;

        dispatch(
          setSelectedSeries({
            id: String(firstSeries?.seriesID),
            seriesName: String(firstSeries?.seriesName),
          })
        );

        getData({
          seriesId: Number(firstSeries?.seriesID),
          teamId: getTeamIdAsNumber(),
        });

        dispatch(
          setMatchesResultFilter({
            year: selectedYearGlobal,
            seriesId: Number(firstSeries?.seriesID),
          })
        );
      }
    }, [filteredSeriesList]);

    useEffect(() => {
      // if (isFocused) {
      //   if (otherStats) {
      //     getData({ seriesId: Number(seriesId), teamId });

      if (isFocused && otherStats) {
        const seriesToFind = seriesList?.find(
          (series: SeriesList) => Number(series?.seriesID) === Number(seriesId)
        );

        selectedSeries.current = {
          id: Number(seriesToFind?.seriesID),
          value: seriesToFind?.parentSeriesName
            ? `${seriesToFind?.seriesName} (${seriesToFind?.parentSeriesName})`
            : seriesToFind?.seriesName ?? "",
        };
      } else {
        if (matchingSeries) {
          selectedSeries.current = {
            id: matchingSeries?.seriesID,
            value: matchingSeries?.parentSeriesName
              ? `${matchingSeries?.seriesName} (${matchingSeries?.parentSeriesName})`
              : matchingSeries?.seriesName,
          };
        }
      }

      if (selectedSeriesGlobal?.id === "All Series") {
        getData({
          seriesId: Number(selectedSeries.current?.id),
          teamId: Number(teamId),
        });
        dispatch(
          setMatchesResultFilter({
            year: selectedYearGlobal,
            seriesId: Number(selectedSeries.current?.id),
          })
        );
      }

      if (
        isFocused &&
        selectedSeriesGlobal?.id &&
        selectedSeriesGlobal?.id !== "All Series"
      ) {
        getData({
          seriesId: Number(selectedSeriesGlobal.id),
          teamId: Number(teamId),
        });
      }
      if (selectedSeriesGlobal?.id) {
        dispatch(
          setMatchesResultFilter({
            year: selectedYearGlobal,
            seriesId: selectedSeriesGlobal?.id,
          })
        );
      }
    }, [selectedSeriesGlobal?.id, isFocused, teamId, selectedSeries]);

    // Helper to ensure teamId is always a number
    const getTeamIdAsNumber = () => {
      if (typeof teamId === "string") {
        const parsed = parseInt(teamId, 10);
        return isNaN(parsed) ? 0 : parsed;
      }
      return teamId || 0;
    };

    useImperativeHandle(
      ref,
      () => {
        return {
          onRefresh: () => {},
        };
      },
      []
    );

    useEffect(() => {
      if (forLeague) {
        const data = transformSeriesList({
          seriesList: filteredSeriesList,
          includeAllSeries: false,
        });

        dispatch(setTransformedSeriesList(data));
      }
    }, [filteredSeriesList]);

    return (
      // <ConditionalRender
      //   condition={isFocused}
      //   ifTrue={
      isLoading ? (
        <View h={200}>
          <LoaderComponent />
        </View>
      ) : (
        <VStack flex={1}>
          {!otherStats && (
            <HStack mx={13} gap={10} alignItems="center">
              <LeagueFilterComponent
                open={isYearsModalOpen}
                // value={selectedYear.current}
                value={{
                  id: selectedYearGlobal || "All Years",
                  value: selectedYearGlobal || "All Years",
                }}
                title={"Select Year"}
                onClose={setIsYearsModalOpen}
                onClickSelectedValue={(value) => {
                  // if (value?.id !== selectedYear.current?.id) {
                  //   selectedYear.current = value;
                  if (value?.id !== selectedYearGlobal) {
                    dispatch(setSelectedYear(String(value.id)));

                    let tempSeriesList = [];

                    // if (selectedYear.current?.id === "All Years") {
                    if (value?.id === "All Years") {
                      tempSeriesList = seriesList;
                    } else {
                      tempSeriesList = seriesList?.filter(
                        (series: SeriesList) =>
                          Number(series.year) === Number(value?.id)
                      );
                    }

                    const data = transformSeriesList({
                      seriesList: tempSeriesList,
                      includeAllSeries: false,
                    });

                    dispatch(setTransformedSeriesList(data));

                    // selectedSeries.current = data?.[0] ?? {};
                    if (tempSeriesList?.[0]) {
                      dispatch(
                        setSelectedSeries({
                          id: String(tempSeriesList[0].seriesID),
                          seriesName: tempSeriesList[0].seriesName,
                        })
                      );
                    }
                    getData({
                      seriesId: Number(data?.[0]?.id),
                      teamId,
                    });
                  }
                }}
                data={getUniqueYears(seriesList)}
              />
              <LeagueFilterComponent
                // value={selectedSeries.current}
                value={{
                  id:
                    selectedSeriesGlobal?.id !== "All Series"
                      ? selectedSeriesGlobal?.id
                      : selectedSeries?.current?.id,
                  value:
                    selectedSeriesGlobal?.name !== "All Series"
                      ? selectedSeriesGlobal?.name
                      : selectedSeries?.current?.value,
                }}
                title={"Select Series"}
                open={isSeriesModalOpen}
                pressableStyle={{ flex: 1 }}
                onClose={setIsseriesModalOpen}
                data={transformSeriesList({
                  seriesList: filteredSeriesList,
                  includeAllSeries: false,
                })}
                onClickSelectedValue={(value) => {
                  if (value?.id !== selectedSeriesGlobal?.id) {
                    // selectedSeries.current = value;
                    dispatch(
                      setSelectedSeries({
                        id: value.id,
                        seriesName: String(value.value),
                      })
                    );
                    getData({
                      seriesId: Number(value?.id),
                      teamId: getTeamIdAsNumber(),
                    });
                  }
                }}
                innerContainerStyle={{ justifyContent: "space-between" }}
              />
            </HStack>
          )}

          {playerStats?.length > 0 ? (
            <ScrollView
              contentContainerStyle={{ paddingBottom: 20 }}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={() =>
                    getData({
                      seriesId: Number(matchingSeries?.seriesID),
                      teamId: getTeamIdAsNumber(),
                    })
                  }
                  colors={[newDesignColors?.primaryColor]}
                />
              }
            >
              {playerStatsData?.["Batting"]?.length > 0 && (
                <>
                  <LiveScoringSectionHeaderComponent
                    title={t("BATTING_STATS")}
                    isMoreClicked={playerStatsshowMore.batting}
                    hideViewMore={!(playerStatsData?.["Batting"]?.length > 1)}
                    // showrightArrow={true}
                    onPress={() => {
                      // navigation.navigate(BATTING_STATS, {
                      //   seriesId:
                      //     !!selectedSeriesGlobal?.id &&
                      //     selectedSeriesGlobal?.id !== "All Series"
                      //       ? Number(selectedSeriesGlobal?.id)
                      //       : seriesId
                      //       ? Number(seriesId)
                      //       : selectedSeries?.current?.id,
                      //   showSeriesDropdown,
                      //   useTeamIdToMakeStatsApi,
                      // });
                      setPlayerStatsShowMore((prev) => ({
                        ...prev,
                        batting: !prev.batting,
                      }));
                    }}
                  />

                  {playerStatsshowMore?.batting ? (
                    playerStatsData?.["Batting"]?.map((item, index) => (
                      <PlayerStatsCard
                        style={{
                          marginBottom:
                            playerStatsData?.["Batting"]?.length - 1 === index
                              ? 0
                              : 10,
                        }}
                        type={playerStatsData?.["Batting"]?.[index]?.category}
                        teamName={
                          playerStatsData?.["Batting"]?.[index]?.teamName
                        }
                        playerName={
                          playerStatsData?.["Batting"]?.[index]?.playerName
                        }
                        value={`${playerStatsData?.["Batting"]?.[index]?.value}`}
                        icon={
                          playerStatsData?.["Batting"]?.[index]
                            ?.profilepic_file_path
                        }
                        onPress={() =>
                          navigation.navigate(BATTING_STATS, {
                            seriesId:
                              !!selectedSeriesGlobal?.id &&
                              selectedSeriesGlobal?.id !== "All Series"
                                ? Number(selectedSeriesGlobal?.id)
                                : seriesId
                                ? Number(seriesId)
                                : selectedSeries?.current?.id,
                            showSeriesDropdown,
                            useTeamIdToMakeStatsApi,
                            initialTab: item?.category,
                          })
                        }
                      />
                    ))
                  ) : (
                    <PlayerStatsCard
                      type={playerStatsData?.["Batting"]?.[0]?.category}
                      teamName={playerStatsData?.["Batting"]?.[0]?.teamName}
                      playerName={playerStatsData?.["Batting"]?.[0]?.playerName}
                      value={`${playerStatsData?.["Batting"]?.[0]?.value} Runs`}
                      icon={
                        playerStatsData?.["Batting"]?.[0]?.profilepic_file_path
                      }
                      onPress={() =>
                        navigation.navigate(BATTING_STATS, {
                          seriesId:
                            !!selectedSeriesGlobal?.id &&
                            selectedSeriesGlobal?.id !== "All Series"
                              ? Number(selectedSeriesGlobal?.id)
                              : seriesId
                              ? Number(seriesId)
                              : selectedSeries?.current?.id,
                          showSeriesDropdown,
                          useTeamIdToMakeStatsApi,
                        })
                      }
                    />
                  )}
                </>
              )}

              {playerStatsData?.["Bowling"]?.length > 0 && (
                <>
                  <LiveScoringSectionHeaderComponent
                    title={t("BOWLING_STATS")}
                    hideViewMore={!(playerStatsData?.["Bowling"]?.length > 1)}
                    isMoreClicked={playerStatsshowMore.bowling}
                    // showrightArrow={true}
                    onPress={() => {
                      // navigation.navigate(BOWLING_STATS, {
                      //   seriesId:
                      //     !!selectedSeriesGlobal?.id &&
                      //       selectedSeriesGlobal?.id !== "All Series"
                      //       ? Number(selectedSeriesGlobal?.id)
                      //       : seriesId
                      //         ? Number(seriesId)
                      //         : selectedSeries?.current?.id,
                      //   showSeriesDropdown,
                      //   useTeamIdToMakeStatsApi,
                      // });
                      setPlayerStatsShowMore((prev) => ({
                        ...prev,
                        bowling: !prev.bowling,
                      }));
                    }}
                  />

                  {playerStatsshowMore?.bowling ? (
                    playerStatsData?.["Bowling"]?.map((item, index) => (
                      <PlayerStatsCard
                        type={playerStatsData?.["Bowling"]?.[index]?.category}
                        teamName={
                          playerStatsData?.["Bowling"]?.[index]?.teamName
                        }
                        playerName={
                          playerStatsData?.["Bowling"]?.[index]?.playerName
                        }
                        value={`${playerStatsData?.["Bowling"]?.[index]?.value}`}
                        icon={
                          playerStatsData?.["Bowling"]?.[index]
                            ?.profilepic_file_path
                        }
                        style={{
                          marginBottom:
                            playerStatsData?.["Bowling"]?.length - 1 === index
                              ? 0
                              : 10,
                        }}
                        onPress={() => {
                          navigation.navigate(BOWLING_STATS, {
                            seriesId:
                              !!selectedSeriesGlobal?.id &&
                              selectedSeriesGlobal?.id !== "All Series"
                                ? Number(selectedSeriesGlobal?.id)
                                : seriesId
                                ? Number(seriesId)
                                : selectedSeries?.current?.id,
                            showSeriesDropdown,
                            useTeamIdToMakeStatsApi,
                            initialTab: item?.category,
                          });
                        }}
                      />
                    ))
                  ) : (
                    <PlayerStatsCard
                      type={playerStatsData?.["Bowling"]?.[0]?.category}
                      teamName={playerStatsData?.["Bowling"]?.[0]?.teamName}
                      playerName={playerStatsData?.["Bowling"]?.[0]?.playerName}
                      value={`${playerStatsData?.["Bowling"]?.[0]?.value} Wickets`}
                      icon={
                        playerStatsData?.["Bowling"]?.[0]?.profilepic_file_path
                      }
                      onPress={() => {
                        navigation.navigate(BOWLING_STATS, {
                          seriesId:
                            !!selectedSeriesGlobal?.id &&
                            selectedSeriesGlobal?.id !== "All Series"
                              ? Number(selectedSeriesGlobal?.id)
                              : seriesId
                              ? Number(seriesId)
                              : selectedSeries?.current?.id,
                          showSeriesDropdown,
                          useTeamIdToMakeStatsApi,
                        });
                      }}
                    />
                  )}
                </>
              )}

              {/* <AdScreen
                adUnitId={playerStatsAdUnitIds[0].id}
                sizes={playerStatsAdUnitIds[0].sizes}
                style={{ marginTop: 15 }}
              /> */}

              {playerStatsData?.["Feilding"]?.length > 0 && (
                <>
                  <LiveScoringSectionHeaderComponent
                    title={t("FIELDING_STATS")}
                    isMoreClicked={playerStatsshowMore.fielding}
                    hideViewMore={!(playerStatsData?.["Feilding"]?.length > 1)}
                    // showrightArrow={true}
                    onPress={() => {
                      // navigation.navigate(FIELDING_STATS, {
                      //   seriesId:
                      //     !!selectedSeriesGlobal?.id &&
                      //       selectedSeriesGlobal?.id !== "All Series"
                      //       ? Number(selectedSeriesGlobal?.id)
                      //       : seriesId
                      //         ? Number(seriesId)
                      //         : selectedSeries?.current?.id,
                      //   showSeriesDropdown,
                      //   useTeamIdToMakeStatsApi,
                      // });
                      setPlayerStatsShowMore((prev) => ({
                        ...prev,
                        fielding: !prev.fielding,
                      }));
                    }}
                  />

                  {playerStatsshowMore?.fielding ? (
                    playerStatsData?.["Feilding"]?.map((item, index) => (
                      <PlayerStatsCard
                        type={playerStatsData?.["Feilding"]?.[index]?.category}
                        teamName={
                          playerStatsData?.["Feilding"]?.[index]?.teamName
                        }
                        value={`${playerStatsData?.["Feilding"]?.[index]?.value}`}
                        playerName={
                          playerStatsData?.["Feilding"]?.[index]?.playerName
                        }
                        icon={
                          playerStatsData?.["Feilding"]?.[index]
                            ?.profilepic_file_path
                        }
                        style={{
                          marginBottom:
                            playerStatsData?.["Feilding"]?.length - 1 === index
                              ? 0
                              : 10,
                        }}
                        onPress={() => {
                          navigation.navigate(FIELDING_STATS, {
                            seriesId:
                              !!selectedSeriesGlobal?.id &&
                              selectedSeriesGlobal?.id !== "All Series"
                                ? Number(selectedSeriesGlobal?.id)
                                : seriesId
                                ? Number(seriesId)
                                : selectedSeries?.current?.id,
                            showSeriesDropdown,
                            useTeamIdToMakeStatsApi,
                            initialTab: item?.category,
                          });
                        }}
                      />
                    ))
                  ) : (
                    <PlayerStatsCard
                      type={playerStatsData?.["Feilding"]?.[0]?.category}
                      teamName={playerStatsData?.["Feilding"]?.[0]?.teamName}
                      value={`${playerStatsData?.["Feilding"]?.[0]?.value} Catches`}
                      playerName={
                        playerStatsData?.["Feilding"]?.[0]?.playerName
                      }
                      icon={
                        playerStatsData?.["Feilding"]?.[0]?.profilepic_file_path
                      }
                      onPress={() => {
                        navigation.navigate(FIELDING_STATS, {
                          seriesId:
                            !!selectedSeriesGlobal?.id &&
                            selectedSeriesGlobal?.id !== "All Series"
                              ? Number(selectedSeriesGlobal?.id)
                              : seriesId
                              ? Number(seriesId)
                              : selectedSeries?.current?.id,
                          showSeriesDropdown,
                          useTeamIdToMakeStatsApi,
                        });
                      }}
                    />
                  )}
                </>
              )}

              {playerStatsData?.["Rankings"]?.length > 0 && (
                <>
                  <LiveScoringSectionHeaderComponent
                    title={t("TOP_PERFORMER_OF_THE_SERIES")}
                    isMoreClicked={playerStatsshowMore.rankings}
                    hideViewMore={!(playerStatsData?.["Rankings"]?.length > 1)}
                    // showrightArrow={true}
                    onPress={() => {
                      // navigation.navigate(TOP_PERFORMER_OF_THE_SERIES, {
                      //   seriesId:
                      //     !!selectedSeriesGlobal?.id &&
                      //       selectedSeriesGlobal?.id !== "All Series"
                      //       ? Number(selectedSeriesGlobal?.id)
                      //       : seriesId
                      //         ? Number(seriesId)
                      //         : selectedSeries?.current?.id,
                      //   teamId: getTeamIdAsNumber(),
                      //   showFilter: showFilterInTopPerformersList,
                      // });
                      setPlayerStatsShowMore((prev) => ({
                        ...prev,
                        rankings: !prev.rankings,
                      }));
                    }}
                  />

                  {playerStatsData["Rankings"]
                    ?.slice(0, 3)
                    ?.map((player, index) => (
                      <TopPerformerOfTheSeriesCard
                        key={player?.playerId || index}
                        index={index + 1}
                        icon={player?.profilepic_file_path}
                        innings="1"
                        showInnings={false}
                        playerName={player?.playerName}
                        teamName={player?.teamName}
                        value={`${player?.value} Pts`}
                        onPress={() => {
                          navigation.navigate(TOP_PERFORMER_OF_THE_SERIES, {
                            seriesId:
                              !!selectedSeriesGlobal?.id &&
                              selectedSeriesGlobal?.id !== "All Series"
                                ? Number(selectedSeriesGlobal?.id)
                                : seriesId
                                ? Number(seriesId)
                                : selectedSeries?.current?.id,
                            teamId: getTeamIdAsNumber(),
                            showFilter: showFilterInTopPerformersList,
                          });
                        }}
                      />
                    ))}
                </>
              )}

              {/* <AdScreen
                adUnitId={stickyFooterAdUnitId[0].id}
                sizes={stickyFooterAdUnitId[0].sizes}
                style={{ marginTop: 10 }}
              /> */}
            </ScrollView>
          ) : (
            <ScrollView
              contentContainerStyle={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                // marginTop: 50,
                height: 200,
              }}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={() =>
                    // getData({ seriesId: Number(matchingSeries?.seriesID) })
                    getData({
                      seriesId: Number(selectedSeriesGlobal?.id),
                      teamId: getTeamIdAsNumber(),
                    })
                  }
                  colors={[newDesignColors?.primaryColor]}
                />
              }
            >
              <Text variant="mediumText12Black">{emptyDataString}</Text>
            </ScrollView>
          )}
        </VStack>
      )
      //   }
      //   ifFalse={<LoaderComponent />}
      // />
    );
  }
);
