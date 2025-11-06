import {
  HStack,
  RefreshControl,
  ScrollView,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useFocusEffect, useIsFocused } from "@react-navigation/native";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
// import { useSelector } from "react-redux";
import { useDispatch, useSelector } from "react-redux";

import { getPointsTableThunk } from "../../../../../api/thunks/leaguesThunk";
import { ConditionalRender } from "../../../../../components/ConditionalRender";
import { EmptyDataComponent } from "../../../../../components/EmptyDataComponent";
import { LeagueFilterComponent } from "../../../../../components/LeagueFilterComponent";
import LoaderComponent from "../../../../../components/LoaderComponent";
import { PointsTableComponent } from "../../../../../components/PointsTableComponent";
import {
  getLeagueDetails,
  getLeaguesSeriesList,
  getPointsTable,
  getSelectedClubId,
  getSelectedGlobalSeries,
  getSelectedGlobalYear,
  getSelectedLeague,
} from "../../../../../store/selector";
import {
  setSelectedSeries,
  setSelectedYear,
} from "../../../../../store/slices/filterSlice";
import { setMatchesResultFilter } from "../../../../../store/slices/leaguesSlice";
import { ReducerState } from "../../../../../store/store";
import { newDesignColors } from "../../../../../styles/colors";
import {
  getUniqueYears,
  transformSeriesList,
} from "../HomeScreen/LeagueHomeScreen.helpers";
import { IdValue } from "../../../../../interfaces/ScoringInterface";

interface PointsTableScreenProps {
  seriesId?: string;
  showFilters?: boolean;
  emptyDataString?: string;
  selectedTeamId?: number | string;
  isFromTeamPointsTableScreen?: boolean;
}

// export const PointsTableScreen = forwardRef(
export const PointsTableScreen = forwardRef<any, PointsTableScreenProps>(
  (
    {
      seriesId = "",
      showFilters = true,
      emptyDataString = "",
      selectedTeamId,
      isFromTeamPointsTableScreen,
    }: {
      seriesId?: string;
      showFilters?: boolean;
      emptyDataString?: string;
      selectedTeamId?: number | string;
      isFromTeamPointsTableScreen?: boolean;
    },
    ref
  ) => {
    const dispatch = useDispatch();
    const seriesList = useSelector(getLeaguesSeriesList) ?? [];
    const leagueDetails = useSelector(getLeagueDetails);
    const selectedLeague = useSelector(getSelectedLeague);
    const pointTableData = useSelector(getPointsTable) || [];
    const selectedClubId = useSelector(getSelectedClubId);
    const selectedTeam = useSelector(
      (state: ReducerState) => state.leagueTeam.selectedTeam
    );
    const selectedSeriesId = useSelector(
      (state: ReducerState) => state?.leagueSeries?.selectedSeriesId
    );
    const selectedYearGlobal = useSelector(getSelectedGlobalYear);
    const selectedSeriesGlobal = useSelector(getSelectedGlobalSeries);

    const [isLoading, setIsLoading] = useState(!leagueDetails);
    const [isYearsModalOpen, setIsYearsModalOpen] = useState(false);
    const [isSeriesModalOpen, setIsseriesModalOpen] = useState(false);
    // const [selectedYear, setSelectedYear] = useState<IdValue>({
    //   id: "All Years",
    //   value: "All Years",
    // });
    const [selectedLocalSeries, setSelectedLocalSeries] = useState<IdValue>({
      id: "All Series",
      value: "All Series",
    });

    const isFocused = useIsFocused();
    const initialRender = useRef(true);

    const matchingSeries = useMemo(
      () =>
        seriesList?.find(
          (series: any) => series?.seriesName === leagueDetails?.currentSeries
        ),
      [seriesList, leagueDetails]
    );

    const filteredSeriesList = useMemo(() => {
      let tempSeriesList = [];

      // if (selectedYear?.id === "All Years") {
      if (!selectedYearGlobal || selectedYearGlobal === "All Years") {
        tempSeriesList = seriesList;
      } else {
        tempSeriesList = seriesList.filter(
          (series: any) => Number(series.year) === Number(selectedYearGlobal)
        );
      }

      return tempSeriesList;
    }, [seriesList, selectedYearGlobal]);

    const formattedData = useMemo(
      () =>
        pointTableData
          ?.filter((item: any) => item?.teams) // Remove items where teams is null
          ?.map((item: any) => ({
            groupName: item?.groupName,
            teams: item?.teams?.map((team: any) => team?.team), // Extract and simplify team object
          })),
      [pointTableData]
    );

    const getPointsTableData = async ({ seriesId }: { seriesId: number }) => {
      initialRender.current && !leagueDetails && setIsLoading(true);

      await dispatch(
        getPointsTableThunk({
          clubId: !!selectedClubId
            ? selectedClubId
            : Number(selectedLeague?.clubId),
          seriesId: Number(seriesId),
          teamId: selectedTeam || "",
        }) as any
      );
      initialRender.current = false;
      setIsLoading(false);
    };

    // Fetch data when global series changes
    useEffect(() => {
      if (
        isFocused &&
        showFilters &&
        selectedSeriesGlobal?.id &&
        selectedSeriesGlobal?.id !== "All Series"
      ) {
        getPointsTableData({ seriesId: Number(selectedSeriesGlobal.id) });
      }
    }, [selectedSeriesGlobal?.id, isFocused, showFilters]);

    useEffect(() => {
      if (filteredSeriesList && filteredSeriesList.length > 0) {
        // Only set to first series if no global series is selected
        if (
          !selectedSeriesGlobal?.id ||
          selectedSeriesGlobal?.id === "All Series"
        ) {
          const firstSeries = filteredSeriesList[0];

          if (showFilters)
            getPointsTableData({ seriesId: firstSeries.seriesID });
          else getPointsTableData({ seriesId: Number(selectedSeriesId) });

          setSelectedLocalSeries({
            id: firstSeries && firstSeries.seriesID,
            value:
              firstSeries && firstSeries.parentSeriesName
                ? `${firstSeries.seriesName} (${firstSeries.parentSeriesName})`
                : firstSeries.seriesName,
          });

          // Set global selected series so dropdown shows it
          dispatch(
            setSelectedSeries({
              id: String(firstSeries.seriesID),
              seriesName: String(firstSeries.seriesName),
            })
          );
        }
      }
    }, [filteredSeriesList]);

    useFocusEffect(
      useCallback(() => {
        if (isFocused) {
          if (showFilters) {
            // if (matchingSeries) {
            if (
              matchingSeries &&
              (!selectedSeriesGlobal?.id ||
                selectedSeriesGlobal?.id === "All Series")
            ) {
              (async () => {
                await getPointsTableData({
                  seriesId: matchingSeries?.seriesID,
                });
              })();

              setSelectedLocalSeries({
                id: matchingSeries?.seriesID,
                value: matchingSeries?.parentSeriesName
                  ? `${matchingSeries?.seriesName} (${matchingSeries?.parentSeriesName})`
                  : matchingSeries?.seriesName,
              });

              // Set global selected series to matching current series
              dispatch(
                setSelectedSeries({
                  id: String(matchingSeries?.seriesID),
                  seriesName: String(matchingSeries?.seriesName),
                })
              );
            } else if (
              selectedSeriesGlobal?.id &&
              selectedSeriesGlobal?.id !== "All Series"
            ) {
              getPointsTableData({ seriesId: Number(selectedSeriesGlobal.id) });
            }
          } else {
            getPointsTableData({ seriesId: Number(selectedSeriesId) });
          }
        }
        if (selectedSeriesGlobal?.id) {
          dispatch(
            setMatchesResultFilter({
              year: selectedYearGlobal,
              seriesId: selectedSeriesGlobal?.id,
            })
          );
        }
      }, [
        isFocused,
        matchingSeries,
        selectedSeriesId,
        selectedSeriesGlobal?.id,
      ])
    );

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
      // <ConditionalRender
      //   condition={isFocused}
      //   ifTrue={
      isLoading ? (
        <View h={200}>
          <LoaderComponent />
        </View>
      ) : (
        <VStack flex={1}>
          {showFilters && (
            <HStack mx={13} gap={10} alignItems="center">
              <LeagueFilterComponent
                open={isYearsModalOpen}
                // value={selectedYear}
                value={{
                  id: selectedYearGlobal || "All Years",
                  value: selectedYearGlobal || "All Years",
                }}
                title={"Select Year"}
                onClose={setIsYearsModalOpen}
                onClickSelectedValue={(value) => {
                  // if (value?.id !== selectedYear?.id) {
                  // setSelectedYear(value);
                  if (value?.id !== selectedYearGlobal) {
                    dispatch(setSelectedYear(String(value.id)));

                    // Auto-select first series for the new year
                    let tempSeriesList;
                    if (value?.id === "All Years") {
                      tempSeriesList = seriesList;
                    } else {
                      tempSeriesList = seriesList.filter(
                        (series: any) =>
                          Number(series.year) === Number(value?.id)
                      );
                    }
                    //   }}
                    //   data={getUniqueYears(seriesList)}
                    // />
                    // <LeagueFilterComponent
                    //   value={selectedSeries}
                    //   title={"Select Series"}
                    //   open={isSeriesModalOpen}
                    //   pressableStyle={{ flex: 1 }}
                    //   onClose={setIsseriesModalOpen}
                    //   data={transformSeriesList({
                    //     seriesList: filteredSeriesList,
                    //     includeAllSeries: false,
                    //   })}
                    //   onClickSelectedValue={(value) => {
                    //     if (value?.id !== selectedSeries?.id) {
                    //       setSelectedSeries(value);
                    //       getPointsTableData({ seriesId: Number(value?.id) });
                    if (tempSeriesList?.[0]) {
                      setSelectedLocalSeries(value);
                      dispatch(
                        setSelectedSeries({
                          id: String(tempSeriesList[0].seriesID),
                          seriesName: tempSeriesList[0].seriesName,
                        })
                      );
                    }
                    // }}
                    //       innerContainerStyle={{ justifyContent: "space-between" }}
                    //     />
                    //   </HStack>
                    // )}
                    // {formattedData?.length > 0 ? (
                    //   <ScrollView
                    //     flex={1}
                    //     contentContainerStyle={{
                    //       paddingHorizontal: 13,
                    //       backgroundColor: newDesignColors.backgroundColor,
                  }
                }}
                data={getUniqueYears(seriesList)}
              />
              <LeagueFilterComponent
                value={{
                  id:
                    selectedSeriesGlobal?.id !== "All Series"
                      ? selectedSeriesGlobal?.id
                      : selectedLocalSeries?.id,
                  value:
                    selectedSeriesGlobal?.name !== "All Series"
                      ? selectedSeriesGlobal?.name
                      : selectedLocalSeries?.value,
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
                    dispatch(
                      setSelectedSeries({
                        id: value.id,
                        seriesName: String(value.value),
                      })
                    );
                    getPointsTableData({ seriesId: Number(value?.id) });
                  }
                }}
                innerContainerStyle={{ justifyContent: "space-between" }}
              />
            </HStack>
          )}
          {formattedData?.length > 0 ? (
            <ScrollView
              flex={1}
              contentContainerStyle={{
                paddingHorizontal: 13,
                backgroundColor: newDesignColors.backgroundColor,
              }}
              refreshControl={
                <RefreshControl
                  refreshing={isLoading}
                  onRefresh={() => {
                    getPointsTableData({
                      // seriesId: showFilters
                      //   ? Number(selectedSeriesId)
                      //   : Number(matchingSeries?.seriesID),
                      seriesId: showFilters
                        ? Number(selectedSeriesGlobal?.id) ||
                          Number(selectedSeriesId)
                        : matchingSeries?.seriesID
                        ? Number(matchingSeries?.seriesID)
                        : Number(selectedSeriesId),
                    });
                  }}
                  colors={[newDesignColors?.primaryColor]}
                />
              }
            >
              {formattedData?.map((item: any, index: any) => (
                <VStack
                  mt={15}
                  mb={index === formattedData?.length - 1 ? 15 : 0}
                  key={index}
                >
                  {item?.groupName &&
                  item.groupName !== "League Points Table" ? (
                    <Text mb={10} variant="semiBoldText12Black">
                      {item?.groupName}
                    </Text>
                  ) : null}

                  <ConditionalRender
                    condition={item?.teams?.length > 0}
                    ifTrue={
                      <PointsTableComponent
                        data={item?.teams}
                        seriesId={
                          // showFilters
                          //   ? Number(selectedSeriesId) ||
                          //     Number(selectedSeries?.id)
                          //   : Number(matchingSeries?.seriesID)
                          showFilters
                            ? selectedSeriesGlobal?.id !== "All Series"
                              ? Number(selectedSeriesGlobal?.id)
                              : selectedSeriesId
                              ? Number(selectedSeriesId)
                              : matchingSeries?.seriesID
                              ? Number(matchingSeries?.seriesID)
                              : selectedSeriesGlobal?.id !== "All Series"
                              ? Number(selectedSeriesGlobal?.id)
                              : Number(selectedSeriesId)
                            : matchingSeries?.seriesID
                            ? Number(matchingSeries?.seriesID)
                            : selectedSeriesGlobal?.id !== "All Series"
                            ? Number(selectedSeriesGlobal?.id)
                            : Number(selectedSeriesId)
                        }
                        selectedTeamId={selectedTeamId}
                        isFromPointsTableScreen={isFromTeamPointsTableScreen}
                      />
                    }
                    ifFalse={
                      <View>
                        <EmptyDataComponent title={emptyDataString} hideImage />
                      </View>
                    }
                  />
                </VStack>
              ))}
            </ScrollView>
          ) : (
            <ScrollView
              flex={1}
              contentContainerStyle={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: newDesignColors.backgroundColor,
                marginTop: 50,
              }}
              refreshControl={
                <RefreshControl
                  refreshing={isLoading}
                  onRefresh={() =>
                    getPointsTableData({
                      // seriesId: showFilters
                      //   ? Number(selectedSeriesId)
                      //   : Number(matchingSeries?.seriesID),
                      seriesId: showFilters
                        ? Number(selectedSeriesGlobal?.id) ||
                          Number(selectedSeriesId)
                        : Number(matchingSeries?.seriesID),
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
