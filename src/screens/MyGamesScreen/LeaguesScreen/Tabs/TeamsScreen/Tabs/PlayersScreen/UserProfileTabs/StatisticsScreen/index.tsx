import {
  HStack,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useIsFocused } from "@react-navigation/native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { FlatList } from "react-native";
import { useSelector } from "react-redux";
import { ConditionalRender } from "../../../../../../../../../components/ConditionalRender";
import { EmptyDataComponent } from "../../../../../../../../../components/EmptyDataComponent";
import { InfoCardDropdown } from "../../../../../../../../../components/InfoCardDropdown";
import LoaderComponent from "../../../../../../../../../components/LoaderComponent";
import ModalComponent from "../../../../../../../../../components/ModalComponent";
import { Radio } from "../../../../../../../../../components/Radio";
import { SelectModalComponent } from "../../../../../../../../../components/SelectModalComponent";
import {
  PlayerBattingStats,
  PlayerBowlingStats,
  PlayerStats,
} from "../../../../../../../../../interfaces/PlayerStatisticsInterface";
import { IdValue } from "../../../../../../../../../interfaces/ScoringInterface";
import {
  getPlayerBattingStatistics,
  getPlayerBowlingStatistics,
  getPlayerStatistics,
  getPlayerStatisticsLoading,
  getUserDetails,
} from "../../../../../../../../../store/selector";
import { newDesignColors } from "../../../../../../../../../styles/colors";
import { PlayerInfoCard } from "./PlayerInfoCard";
import { StatCard } from "./StatCard";
import {
  getFilterTypesObj,
  getPlayerInfo,
  groupDataByFilter,
  matchStatsKeyValuePairs,
  seriesTypeHeaderLabelsObj,
} from "./StatisticsScreen.helpers";
import {
  SelectedFiltersProps,
  StatisticsScreenProps,
} from "./StatisticsScreen.interface";

export const StatisticsScreen = ({ type }: StatisticsScreenProps) => {
  const { t } = useTranslation();

  const isFocused = useIsFocused();
  const filterTypesData = useMemo(() => getFilterTypesObj(type), []);
  const playerStatistics = useSelector(getPlayerStatistics);
  const userDetails = useSelector(getUserDetails);
  const playerStatisticsLoading = useSelector(getPlayerStatisticsLoading);
  const playerBattingStatistics = useSelector(getPlayerBattingStatistics);
  const playerBowlingStatistics = useSelector(getPlayerBowlingStatistics);
  const [loading, setLoading] = useState(true);

  const playerStatsData =
    type === "batting" ? playerBattingStatistics : playerBowlingStatistics;

  const [playerInfo, setPlayerInfo] = useState<PlayerStats>();
  const [openFilter, setOpenFilter] = useState(false);
  const [openSeriesModal, setOpenSeriesModal] = useState(false);
  const [openYearModal, setOpenYearModal] = useState(false);
  const [openInningsModal, setOpenInningsModal] = useState(false);
  const [openBowlingStyleModal, setOpenBowlingStyleModal] = useState(false);
  const [openBattingStyleModal, setOpenBattingStyleModal] = useState(false);

  const [data, setData] = useState({});
  const [filterText, setFilterText] = useState<string>();
  const [activeRadioButton, setActiveRadioButton] = useState<IdValue>(
    filterTypesData[0]
  );

  const seriesTypes = useMemo(
    () => [
      ...(Object?.keys?.(playerStatsData ?? {})?.map((item) => ({
        id: item,
        value: seriesTypeHeaderLabelsObj?.[item] ?? item,
      })) ?? []),
    ],
    [playerStatsData]
  );

  const selectedFilters = useRef<SelectedFiltersProps>({
    filterType: filterTypesData[0],
    seriesType: seriesTypes[0] || { id: "", value: "" },
    selectedYear: undefined,
    selectedInnings: undefined,
    selectedBowlingStyle: undefined,
    selectedBattingStyle: undefined,
  });

  const [availableYears, setAvailableYears] = useState<IdValue[]>([]);
  const [availableInnings, setAvailableInnings] = useState<IdValue[]>([]);
  const [availableBowlingStyles, setAvailableBowlingStyles] = useState<
    IdValue[]
  >([]);
  const [availableBattingStyles, setAvailableBattingStyles] = useState<
    IdValue[]
  >([]);

  const filterCloseHandler = useCallback(() => {
    // Reset activeRadioButton to the previously saved filter type when modal is closed without saving
    setActiveRadioButton(
      selectedFilters.current?.filterType || filterTypesData[0]
    );
    setOpenFilter(false);
  }, [filterTypesData]);

  const seriesModalCloseHandler = useCallback(() => {
    setOpenSeriesModal(false);
  }, []);

  const yearModalCloseHandler = useCallback(() => {
    setOpenYearModal(false);
  }, []);

  const inningsModalCloseHandler = useCallback(() => {
    setOpenInningsModal(false);
  }, []);

  const bowlingStyleModalCloseHandler = useCallback(() => {
    setOpenBowlingStyleModal(false);
  }, []);

  const battingStyleModalCloseHandler = useCallback(() => {
    setOpenBattingStyleModal(false);
  }, []);

  const getFilterText = () => {
    if (
      selectedFilters.current?.filterType &&
      selectedFilters.current.seriesType
    ) {
      // Handle 'None' filter case
      if (selectedFilters.current.filterType?.id === "none") {
        return `${
          seriesTypeHeaderLabelsObj[selectedFilters.current.seriesType?.id] ??
          selectedFilters.current.seriesType?.value
        }`;
      }

      const baseText = `${
        seriesTypeHeaderLabelsObj[selectedFilters.current.seriesType?.id] ??
        selectedFilters.current.seriesType?.value
      } (${selectedFilters.current.filterType?.value})`;

      if (
        selectedFilters.current.filterType?.id === "year" &&
        selectedFilters.current.selectedYear
      ) {
        return `${baseText} - ${selectedFilters.current.selectedYear.value}`;
      }

      return baseText;
    }

    return "";
  };

  const updateAvailableYears = useCallback(() => {
    if (!selectedFilters.current?.seriesType?.id || !playerStatsData) {
      setAvailableYears([]);
      return;
    }

    const seriesData =
      playerStatsData[
        selectedFilters.current.seriesType.id as keyof (
          | PlayerBattingStats
          | PlayerBowlingStats
        )
      ];
    const yearWiseStats = seriesData?.yearWiseStats || [];

    const years = yearWiseStats
      .map((stat: any) => ({
        id: stat.matchYear?.toString(),
        value: stat.matchYear?.toString(),
      }))
      .filter((year: any) => year.id && year.value);

    // Remove duplicates and sort by year (newest first)
    const uniqueYears = years
      .filter(
        (year: any, index: number, self: any[]) =>
          index === self.findIndex((y: any) => y.id === year.id)
      )
      .sort((a: any, b: any) => parseInt(b.id) - parseInt(a.id));

    setAvailableYears(uniqueYears);

    // Auto-select first year if filter type is year and no year is selected
    if (
      selectedFilters.current.filterType?.id === "year" &&
      uniqueYears.length > 0 &&
      !selectedFilters.current.selectedYear
    ) {
      selectedFilters.current.selectedYear = uniqueYears[0];
    }
  }, [playerStatsData]);

  const updateAvailableInnings = useCallback(() => {
    if (!selectedFilters.current?.seriesType?.id || !playerStatsData) {
      setAvailableInnings([]);
      return;
    }

    const seriesData =
      playerStatsData[
        selectedFilters.current.seriesType.id as keyof (
          | PlayerBattingStats
          | PlayerBowlingStats
        )
      ];
    const inningsWiseStats = seriesData?.inningsWiseStats || [];

    const innings = inningsWiseStats
      .map((stat: any) => ({
        id: stat.innings_nummber?.toString(),
        value: `Innings ${stat.innings_nummber}`,
      }))
      .filter((inning: any) => inning.id && inning.value);

    // Remove duplicates and sort by innings number
    const uniqueInnings = innings
      .filter(
        (inning: any, index: number, self: any[]) =>
          index === self.findIndex((i: any) => i.id === inning.id)
      )
      .sort((a: any, b: any) => parseInt(a.id) - parseInt(b.id));

    setAvailableInnings(uniqueInnings);

    // Auto-select first innings if filter type is innings and no innings is selected
    if (
      selectedFilters.current.filterType?.id === "innings" &&
      uniqueInnings.length > 0 &&
      !selectedFilters.current.selectedInnings
    ) {
      selectedFilters.current.selectedInnings = uniqueInnings[0];
    }

    // Auto-select first innings if activeRadioButton is innings (for immediate selection)
    if (activeRadioButton?.id === "innings" && uniqueInnings.length > 0) {
      selectedFilters.current.selectedInnings = uniqueInnings[0];
    }
  }, [playerStatsData]);

  const updateAvailableBowlingStyles = useCallback(() => {
    if (!selectedFilters.current?.seriesType?.id || !playerStatsData) {
      setAvailableBowlingStyles([]);
      return;
    }

    const seriesData =
      playerStatsData[
        selectedFilters.current.seriesType.id as keyof (
          | PlayerBattingStats
          | PlayerBowlingStats
        )
      ];
    const bowlingStylesStats = seriesData?.bowlingStylesStats || [];

    const styles = bowlingStylesStats
      .map((stat: any) => ({
        id: stat.bowlingStyle,
        value: stat.bowlingStyle,
      }))
      .filter((style: any) => style.id && style.value);

    // Remove duplicates
    const uniqueStyles = styles.filter(
      (style: any, index: number, self: any[]) =>
        index === self.findIndex((s: any) => s.id === style.id)
    );

    setAvailableBowlingStyles(uniqueStyles);

    // Auto-select first style if filter type is style and no style is selected
    if (
      selectedFilters.current.filterType?.value === "By Bowling Style" &&
      uniqueStyles.length > 0 &&
      !selectedFilters.current.selectedBowlingStyle
    ) {
      selectedFilters.current.selectedBowlingStyle = uniqueStyles[0];
    }

    // Auto-select first style if activeRadioButton is bowling style (for immediate selection)
    if (
      activeRadioButton?.value === "By Bowling Style" &&
      uniqueStyles.length > 0
    ) {
      selectedFilters.current.selectedBowlingStyle = uniqueStyles[0];
    }
  }, [playerStatsData]);

  const updateAvailableBattingStyles = useCallback(() => {
    if (!selectedFilters.current?.seriesType?.id || !playerStatsData) {
      setAvailableBattingStyles([]);
      return;
    }

    const seriesData =
      playerStatsData[
        selectedFilters.current.seriesType.id as keyof (
          | PlayerBattingStats
          | PlayerBowlingStats
        )
      ];
    const battingStylesStats = seriesData?.battingStylesStats || [];

    const styles = battingStylesStats
      .map((stat: any) => ({
        id: stat.battingStyle,
        value: stat.battingStyle,
      }))
      .filter((style: any) => style.id && style.value);

    // Remove duplicates
    const uniqueStyles = styles.filter(
      (style: any, index: number, self: any[]) =>
        index === self.findIndex((s: any) => s.id === style.id)
    );

    setAvailableBattingStyles(uniqueStyles);

    // Auto-select first style if filter type is style and no style is selected
    if (
      selectedFilters.current.filterType?.value === "By Batting Style" &&
      uniqueStyles.length > 0 &&
      !selectedFilters.current.selectedBattingStyle
    ) {
      selectedFilters.current.selectedBattingStyle = uniqueStyles[0];
    }

    // Auto-select first style if activeRadioButton is batting style (for immediate selection)
    if (
      activeRadioButton?.value === "By Batting Style" &&
      uniqueStyles.length > 0
    ) {
      selectedFilters.current.selectedBattingStyle = uniqueStyles[0];
    }
  }, [playerStatsData]);

  const onConfirmFilterHandler = useCallback(() => {
    if (activeRadioButton) {
      selectedFilters.current.filterType = activeRadioButton;
    }

    let filteredData =
      playerStatsData?.[
        selectedFilters.current?.seriesType?.id as keyof (
          | PlayerBattingStats
          | PlayerBowlingStats
        )
      ];

    // If year filter is selected and a specific year is chosen, filter the data
    if (
      selectedFilters.current?.filterType?.id === "year" &&
      selectedFilters.current?.selectedYear
    ) {
      const selectedYearValue = selectedFilters.current.selectedYear.id;
      const yearWiseStats =
        filteredData?.yearWiseStats?.filter(
          (stat: any) => stat.matchYear?.toString() === selectedYearValue
        ) || [];

      filteredData = {
        ...filteredData,
        yearWiseStats,
      };
    }

    // If innings filter is selected and a specific innings is chosen, filter the data
    if (
      selectedFilters.current?.filterType?.id === "innings" &&
      selectedFilters.current?.selectedInnings
    ) {
      const selectedInningsValue = selectedFilters.current.selectedInnings.id;
      const inningsWiseStats =
        filteredData?.inningsWiseStats?.filter(
          (stat: any) =>
            stat.innings_nummber?.toString() === selectedInningsValue
        ) || [];

      filteredData = {
        ...filteredData,
        inningsWiseStats,
      };
    }

    // If bowling style filter is selected and a specific style is chosen, filter the data
    if (
      selectedFilters.current?.filterType?.value === "By Bowling Style" &&
      selectedFilters.current?.selectedBowlingStyle
    ) {
      const selectedStyleValue =
        selectedFilters.current.selectedBowlingStyle.value;
      const bowlingStylesStats =
        filteredData?.bowlingStylesStats?.filter(
          (stat: any) => stat.bowlingStyle === selectedStyleValue
        ) || [];

      filteredData = {
        ...filteredData,
        bowlingStylesStats,
      };
    }

    // If batting style filter is selected and a specific style is chosen, filter the data
    if (
      selectedFilters.current?.filterType?.value === "By Batting Style" &&
      selectedFilters.current?.selectedBattingStyle
    ) {
      const selectedStyleValue =
        selectedFilters.current.selectedBattingStyle.value;
      const battingStylesStats =
        filteredData?.battingStylesStats?.filter(
          (stat: any) => stat.battingStyle === selectedStyleValue
        ) || [];

      filteredData = {
        ...filteredData,
        battingStylesStats,
      };
    }

    setData(
      groupDataByFilter({
        data: filteredData,
        key: String(selectedFilters.current?.filterType?.value) ?? "",
        type,
      })
    );
    setFilterText(getFilterText());
    filterCloseHandler();
  }, [selectedFilters.current, activeRadioButton, playerStatsData]);

  useEffect(() => {
    if (playerStatistics && !playerStatisticsLoading) {
      const statsType = type === "batting" ? "battingStats" : "bowlingStats";
      if (seriesTypes.length > 0) {
        selectedFilters.current.seriesType = seriesTypes[0];
        updateAvailableYears();
        updateAvailableInnings();
        updateAvailableBowlingStyles();
        updateAvailableBattingStyles();

        let filteredData =
          playerStatsData?.[
            seriesTypes[0]?.id as keyof (
              | PlayerBattingStats
              | PlayerBowlingStats
            )
          ];

        // If year filter is selected and a specific year is chosen, filter the data
        if (
          selectedFilters.current?.filterType?.id === "year" &&
          selectedFilters.current?.selectedYear
        ) {
          const selectedYearValue = selectedFilters.current.selectedYear.id;
          const yearWiseStats =
            filteredData?.yearWiseStats?.filter(
              (stat: any) => stat.matchYear?.toString() === selectedYearValue
            ) || [];

          filteredData = {
            ...filteredData,
            yearWiseStats,
          };
        }

        setData(
          groupDataByFilter({
            data: filteredData,
            key: String(selectedFilters.current?.filterType?.value) ?? "",
            type,
          })
        );
      } else {
        setData({});
      }
      setPlayerInfo(
        getPlayerInfo({
          data: playerStatistics?.[statsType] ?? [],
          keys: ["matches", type === "batting" ? "runsScored" : "wickets"],
        })
      );
      setFilterText(getFilterText());
      setLoading(false);
    }
  }, [
    playerStatistics,
    playerStatisticsLoading,
    updateAvailableYears,
    updateAvailableInnings,
    updateAvailableBowlingStyles,
    updateAvailableBattingStyles,
  ]);

  return (
    <ConditionalRender
      condition={isFocused}
      ifTrue={
        <ConditionalRender
          condition={loading}
          ifTrue={
            <View h={200}>
              <LoaderComponent />
            </View>
          }
          ifFalse={
            <ScrollView
              px={13}
              contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
            >
              <HStack mt={15} mb={20} gap={10}>
                <PlayerInfoCard
                  title={t("MATCHES")}
                  value={String(playerInfo?.matches ?? 0) ?? ""}
                />
                <PlayerInfoCard
                  title={type === "batting" ? t("RUNS1") : t("WICKETS")}
                  value={
                    String(
                      type === "batting"
                        ? playerInfo?.runsScored ?? 0
                        : playerInfo?.wickets ?? 0
                    ) ?? ""
                  }
                />
              </HStack>
              <HStack
                alignItems="center"
                justifyContent="space-between"
                mb={15}
              >
                <VStack>
                  <Text variant="semiBoldText15Black">Statistics</Text>
                  <HStack alignItems="center">
                    <HStack alignItems="center">
                      <Text variant="mediumText11DotColor">Series Type: </Text>
                      <Text variant="semiBoldText11Black">
                        {selectedFilters.current?.seriesType?.value}
                      </Text>
                    </HStack>
                    {selectedFilters.current?.filterType?.value !== "None" && (
                      <HStack alignItems="center">
                        <Text variant="mediumText11"> {`>`} </Text>
                        <HStack alignItems="center">
                          <Text variant="mediumText11DotColor">
                            {`${selectedFilters.current?.filterType?.value}: `}
                          </Text>
                          {selectedFilters.current?.filterType?.value ===
                          "By Year" ? (
                            <Text variant="semiBoldText11Black">
                              {selectedFilters.current?.selectedYear?.value}
                            </Text>
                          ) : selectedFilters.current?.filterType?.value ===
                            "By Innings" ? (
                            <Text variant="semiBoldText11Black">
                              {selectedFilters.current?.selectedInnings?.value}
                            </Text>
                          ) : selectedFilters.current?.filterType?.value ===
                            "By Batting Style" ? (
                            <Text variant="semiBoldText11Black">
                              {
                                selectedFilters.current?.selectedBattingStyle
                                  ?.value
                              }
                            </Text>
                          ) : (
                            <Text variant="semiBoldText11Black">
                              {
                                selectedFilters.current?.selectedBowlingStyle
                                  ?.value
                              }
                            </Text>
                          )}
                        </HStack>
                      </HStack>
                    )}
                  </HStack>
                </VStack>
                <Pressable
                  p={13}
                  borderWidth={1}
                  borderRadius={15}
                  bg={newDesignColors.white}
                  onPress={() => {
                    // Initialize activeRadioButton with current saved filter type when opening modal
                    setActiveRadioButton(
                      selectedFilters.current?.filterType || filterTypesData[0]
                    );
                    setOpenFilter(true);
                  }}
                  borderColor={newDesignColors.borderColor}
                >
                  <Image
                    w={17}
                    h={17}
                    source={require("../../../../../../../../../../assets/icons/filter.png")}
                  />
                  <VStack
                    position="absolute"
                    top={0}
                    right={0}
                    h={10}
                    w={10}
                    borderRadius={10}
                    bg={newDesignColors.orange}
                  />
                </Pressable>
              </HStack>
              <ConditionalRender
                condition={
                  Object?.keys?.(
                    type === "batting"
                      ? playerBattingStatistics ?? {}
                      : playerBowlingStatistics ?? {}
                  )?.length > 0
                }
                ifFalse={
                  <EmptyDataComponent
                    title={`${userDetails?.firstName} ${
                      userDetails?.lastName
                    } has not ${
                      type === "batting" ? "batted" : "bowled"
                    } in any matches on CricClubs yet, please follow ${
                      userDetails?.firstName
                    } to stay tuned`}
                    hideImage
                  />
                }
                ifTrue={
                  <ConditionalRender
                    condition={Object?.keys?.(data ?? {})?.length > 0}
                    ifTrue={
                      <View>
                        {Object?.keys?.(data)?.map((seriesKey, seriesIndex) => (
                          <FlatList
                            data={Object?.entries(
                              matchStatsKeyValuePairs(type) ?? {}
                            )}
                            numColumns={3}
                            keyExtractor={([key]) => key}
                            renderItem={({ item: [key, label] }) => (
                              <StatCard
                                key={key}
                                title={label as string}
                                value={
                                  (data as any)?.[seriesKey]?.[key] &&
                                  (data as any)?.[seriesKey]?.[key] !== ""
                                    ? (data as any)?.[seriesKey]?.[key]
                                    : 0
                                }
                              />
                            )}
                            scrollEnabled={false}
                            columnWrapperStyle={{ gap: 10 }}
                            ItemSeparatorComponent={() => (
                              <View style={{ height: 10 }} />
                            )}
                          />
                        ))}
                      </View>
                    }
                    ifFalse={
                      <EmptyDataComponent
                        title={t("PLAYER_STATS_EMPTY")}
                        hideImage
                      />
                    }
                  />
                }
              />

              {openFilter && (
                <ModalComponent
                  showModal={openFilter}
                  headerTitle={t("FILTERS")}
                  onClickCancel={filterCloseHandler}
                  onClose={filterCloseHandler}
                  onClickOk={onConfirmFilterHandler}
                >
                  <InfoCardDropdown
                    title={t("SERIES_TYPE")}
                    suffix={
                      <Text variant="mediumTextDotColor">
                        {selectedFilters.current?.seriesType?.value}
                      </Text>
                    }
                    onPress={() => setOpenSeriesModal(true)}
                    titleStyle={{ width: undefined, flex: 1 }}
                  />
                  <HStack gap={10} pt={18} flex={1} flexWrap="wrap">
                    {filterTypesData?.map((item) => (
                      <Radio
                        label={item?.value}
                        handlePress={() => {
                          setActiveRadioButton(item);
                          updateAvailableYears();
                          updateAvailableInnings();
                          updateAvailableBowlingStyles();
                          updateAvailableBattingStyles();

                          // Clear all sub-filters when 'none' is selected
                          if (item?.id === "none") {
                            selectedFilters.current.selectedYear = undefined;
                            selectedFilters.current.selectedInnings = undefined;
                            selectedFilters.current.selectedBowlingStyle =
                              undefined;
                            selectedFilters.current.selectedBattingStyle =
                              undefined;
                          }
                          // Auto-select first item for specific filter types
                          else if (
                            item?.id === "year" &&
                            availableYears.length > 0
                          ) {
                            selectedFilters.current.selectedYear =
                              availableYears[0];
                          } else if (
                            item?.id === "innings" &&
                            availableInnings.length > 0
                          ) {
                            selectedFilters.current.selectedInnings =
                              availableInnings[0];
                          } else if (
                            item?.value === "By Bowling Style" &&
                            availableBowlingStyles.length > 0
                          ) {
                            selectedFilters.current.selectedBowlingStyle =
                              availableBowlingStyles[0];
                          } else if (
                            item?.value === "By Batting Style" &&
                            availableBattingStyles.length > 0
                          ) {
                            selectedFilters.current.selectedBattingStyle =
                              availableBattingStyles[0];
                          }
                        }}
                        isActive={activeRadioButton?.id === item?.id}
                      />
                    ))}
                  </HStack>
                  {activeRadioButton?.id === "year" &&
                    availableYears.length > 0 && (
                      <InfoCardDropdown
                        title={"Select Year"}
                        suffix={
                          <Text variant="mediumTextDotColor">
                            {selectedFilters.current?.selectedYear?.value ||
                              "Select Year"}
                          </Text>
                        }
                        onPress={() => setOpenYearModal(true)}
                        titleStyle={{ width: undefined, flex: 1 }}
                        style={{ marginTop: 18 }}
                      />
                    )}
                  {activeRadioButton?.id === "innings" &&
                    availableInnings.length > 0 && (
                      <InfoCardDropdown
                        title={"Select Innings"}
                        suffix={
                          <Text variant="mediumTextDotColor">
                            {selectedFilters.current?.selectedInnings?.value ||
                              "Select Innings"}
                          </Text>
                        }
                        onPress={() => setOpenInningsModal(true)}
                        titleStyle={{ width: undefined, flex: 1 }}
                        style={{ marginTop: 18 }}
                      />
                    )}
                  {activeRadioButton?.value === "By Bowling Style" &&
                    availableBowlingStyles.length > 0 && (
                      <InfoCardDropdown
                        title={"Select Bowling Style"}
                        suffix={
                          <Text variant="mediumTextDotColor">
                            {selectedFilters.current?.selectedBowlingStyle
                              ?.value || "Select Style"}
                          </Text>
                        }
                        onPress={() => setOpenBowlingStyleModal(true)}
                        titleStyle={{ width: undefined, flex: 1 }}
                        style={{ marginTop: 18 }}
                      />
                    )}
                  {activeRadioButton?.value === "By Batting Style" &&
                    availableBattingStyles.length > 0 && (
                      <InfoCardDropdown
                        title={"Select Batting Style"}
                        suffix={
                          <Text variant="mediumTextDotColor">
                            {selectedFilters.current?.selectedBattingStyle
                              ?.value || "Select Style"}
                          </Text>
                        }
                        onPress={() => setOpenBattingStyleModal(true)}
                        titleStyle={{ width: undefined, flex: 1 }}
                        style={{ marginTop: 18 }}
                      />
                    )}
                </ModalComponent>
              )}

              {openSeriesModal && (
                <SelectModalComponent
                  data={seriesTypes}
                  showModal={openSeriesModal}
                  headerTitle={t("SERIES_TYPE")}
                  onClickCancel={seriesModalCloseHandler}
                  onClose={seriesModalCloseHandler}
                  contentStyle={{ width: "70%" }}
                  value={selectedFilters.current?.seriesType}
                  onClickOk={(data) => {
                    selectedFilters.current = {
                      ...selectedFilters.current,
                      seriesType: data,
                    };
                    updateAvailableYears();
                    updateAvailableInnings();
                    updateAvailableBowlingStyles();
                    updateAvailableBattingStyles();
                  }}
                />
              )}

              {openYearModal && (
                <SelectModalComponent
                  data={availableYears}
                  showModal={openYearModal}
                  headerTitle={"Select Year"}
                  onClickCancel={yearModalCloseHandler}
                  onClose={yearModalCloseHandler}
                  contentStyle={{ width: "70%" }}
                  value={selectedFilters.current?.selectedYear}
                  onClickOk={(data) => {
                    selectedFilters.current = {
                      ...selectedFilters.current,
                      selectedYear: data,
                    };
                  }}
                />
              )}

              {openInningsModal && (
                <SelectModalComponent
                  data={availableInnings}
                  showModal={openInningsModal}
                  headerTitle={"Select Innings"}
                  onClickCancel={inningsModalCloseHandler}
                  onClose={inningsModalCloseHandler}
                  contentStyle={{ width: "70%" }}
                  value={selectedFilters.current?.selectedInnings}
                  onClickOk={(data) => {
                    selectedFilters.current = {
                      ...selectedFilters.current,
                      selectedInnings: data,
                    };
                  }}
                />
              )}

              {openBowlingStyleModal && (
                <SelectModalComponent
                  data={availableBowlingStyles}
                  showModal={openBowlingStyleModal}
                  headerTitle={"Select Bowling Style"}
                  onClickCancel={bowlingStyleModalCloseHandler}
                  onClose={bowlingStyleModalCloseHandler}
                  contentStyle={{ width: "70%" }}
                  value={selectedFilters.current?.selectedBowlingStyle}
                  onClickOk={(data) => {
                    selectedFilters.current = {
                      ...selectedFilters.current,
                      selectedBowlingStyle: data,
                    };
                  }}
                />
              )}

              {openBattingStyleModal && (
                <SelectModalComponent
                  data={availableBattingStyles}
                  showModal={openBattingStyleModal}
                  headerTitle={"Select Batting Style"}
                  onClickCancel={battingStyleModalCloseHandler}
                  onClose={battingStyleModalCloseHandler}
                  contentStyle={{ width: "70%" }}
                  value={selectedFilters.current?.selectedBattingStyle}
                  onClickOk={(data) => {
                    selectedFilters.current = {
                      ...selectedFilters.current,
                      selectedBattingStyle: data,
                    };
                  }}
                />
              )}
            </ScrollView>
          }
        />
      }
      ifFalse={<LoaderComponent />}
    />
  );
};
