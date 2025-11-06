import {
  FlatList,
  HStack,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  getPlayerBattingStatsThunk,
  getPlayerBowlingStatsThunk,
} from "../../../api/thunks/playerStatisticsThunk";
import { ConditionalRender } from "../../../components/ConditionalRender";
import LoaderComponent from "../../../components/LoaderComponent";
import { SelectModalComponent } from "../../../components/SelectModalComponent";
import { IdValue } from "../../../interfaces/ScoringInterface";
import {
  getPlayerBattingStatistics,
  getPlayerBowlingStatistics,
  getSelectedPlayerId,
} from "../../../store/selector";
import { dispatch } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { tableConfig } from "./PerformanceAgainstBowlingTypes.interface";

export const PerformanceAgainstBowlingTypes = (props: {
  type: "batting" | "bowling";
}) => {
  const { type } = props;
  const { t } = useTranslation();
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const playerBattingStatistics = useSelector(getPlayerBattingStatistics);
  const playerBowlingStatistics = useSelector(getPlayerBowlingStatistics);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [openSeriesModal, setOpenSeriesModal] = useState<boolean>(false);
  const [selectedSeries, setSelectedSeries] = useState<IdValue | undefined>();
  const [bowlingTypeColumnWidth, setBowlingTypeColumnWidth] = useState(100);

  const currentColumns = useMemo(() => tableConfig[type], [type]);

  const playerStatistics = useMemo(
    () =>
      type === "batting" ? playerBattingStatistics : playerBowlingStatistics,
    [type, playerBattingStatistics, playerBowlingStatistics]
  );

  // Get series list for dropdown
  const seriesTypes = useMemo(() => {
    if (!playerStatistics) return [];

    const seriesKeys = Object.keys(playerStatistics);
    return seriesKeys.map((key) => ({
      id: key,
      value: key,
    }));
  }, [playerStatistics]);

  // Get the selected series data or first series by default
  const inningsData = useMemo(() => {
    if (!playerStatistics) return [];

    // Get all series keys
    const seriesKeys = Object.keys(playerStatistics);
    if (seriesKeys.length === 0) return [];

    // Use selected series or first series as default
    const seriesKey = selectedSeries?.id || seriesKeys[0];
    const selectedSeriesData = playerStatistics[seriesKey];

    // Set default selected series if not set
    if (!selectedSeries && seriesKeys.length > 0) {
      setSelectedSeries({ id: seriesKeys[0], value: seriesKeys[0] });
    }

    // Get raw innings data
    const rawInningsData =
      selectedSeriesData?.bowlingStylesStats?.filter(
        (item) => item?.bowlingStyle
      ) || [];

    // Calculate additional statistics for batting
    if (type === "batting" && rawInningsData.length > 0) {
      // Calculate totals across all bowling styles
      const totalFours = rawInningsData.reduce(
        (sum: number, innings: any) => sum + (innings.fours || 0),
        0
      );
      const totalSixers = rawInningsData.reduce(
        (sum: number, innings: any) => sum + (innings.sixers || 0),
        0
      );
      const totalWickets = rawInningsData.reduce(
        (sum: number, innings: any) => {
          const totalInnings = innings.innings || 0;
          const notOuts = innings.notOuts || 0;
          return sum + (totalInnings - notOuts);
        },
        0
      );

      return rawInningsData.map((innings: any) => {
        const matches = innings.matches || 1;
        const totalInnings = innings.innings || 1;
        const notOuts = innings.notOuts || 0;
        const outsCount = totalInnings - notOuts;

        return {
          ...innings,
          // Calculate percentages based on totals across all bowling styles
          foursPercentage:
            totalFours > 0
              ? (((innings.fours || 0) / totalFours) * 100).toFixed(1) + "%"
              : "0.0%",
          sixersPercentage:
            totalSixers > 0
              ? (((innings.sixers || 0) / totalSixers) * 100).toFixed(1) + "%"
              : "0.0%",
          outPercentage:
            totalWickets > 0
              ? ((outsCount / totalWickets) * 100).toFixed(1) + "%"
              : "0.0%",
        };
      });
    }

    // Calculate additional statistics for bowling
    if (type === "bowling" && rawInningsData.length > 0) {
      return rawInningsData.map((innings: any) => {
        const matches = innings.matches || 1;

        return {
          ...innings,
          // Calculate average wickets per match
          wicketsAvgPerMatch:
            matches > 0
              ? ((innings.wickets || 0) / matches).toFixed(2)
              : "0.00",
          // Calculate maidens per match
          maidensAvgPerMatch:
            matches > 0
              ? ((innings.maidens || 0) / matches).toFixed(2)
              : "0.00",
        };
      });
    }

    // Return raw data when no calculations needed
    return rawInningsData;
  }, [playerStatistics, selectedSeries, type]);

  useEffect(() => {
    if (inningsData?.length) {
      // Find the max label length
      const longest = inningsData.reduce((max, item) => {
        const text =
          type === "batting"
            ? item.bowlingStyle || "Unknown"
            : item.battingStyle || "Unknown";
        return text.length > max.length ? text : max;
      }, "");

      // Approx width (you can tweak multiplier per font size)
      const calculatedWidth = longest.length * 8 + 20; // 8px per char + padding
      setBowlingTypeColumnWidth(calculatedWidth);
    }
  }, [inningsData]);

  const getData = async () => {
    await Promise.all([
      dispatch(
        getPlayerBattingStatsThunk({ playerId: Number(selectedPlayerId) })
      ),
      dispatch(
        getPlayerBowlingStatsThunk({ playerId: Number(selectedPlayerId) })
      ),
    ]);

    setIsLoading(false);
  };

  useEffect(() => {
    getData();
  }, []);

  const renderTable = () => {
    return (
      <VStack bg={newDesignColors.white} borderRadius={15}>
        <HStack flex={1}>
          {/* Fixed Left Column */}
          <VStack
            width={bowlingTypeColumnWidth}
            bg={newDesignColors.white}
            borderTopLeftRadius={15}
            borderBottomLeftRadius={15}
          >
            {/* Fixed Header */}
            <VStack
              py={10}
              borderTopLeftRadius={15}
              bg={newDesignColors.borderColor}
            >
              <Text textAlign="center" variant="regularText11Black">
                Bowling Type
              </Text>
            </VStack>

            {/* Fixed Column Content */}
            <FlatList
              data={inningsData}
              keyExtractor={(item, index) =>
                `fixed-${item.battingStyle || item.bowlingStyle}-${index}`
              }
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
              renderItem={({ item, index }) => {
                const bowlingType =
                  item.battingStyle || item.bowlingStyle || "Unknown";
                const showDivider = index !== inningsData.length - 1;

                return (
                  <VStack>
                    <VStack
                      py={8}
                      pl={4}
                      bg={newDesignColors.white}
                      borderBottomLeftRadius={showDivider ? 0 : 15}
                    >
                      <Text
                        variant="mediumText12Black"
                        textAlign="center"
                        numberOfLines={1}
                      >
                        {bowlingType}
                      </Text>
                    </VStack>

                    {showDivider && (
                      <View
                        style={{
                          height: 1,
                          backgroundColor: newDesignColors.borderColor,
                        }}
                      />
                    )}
                  </VStack>
                );
              }}
            />
          </VStack>

          {/* Scrollable Right Section */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            flex={1}
          >
            <VStack borderTopRightRadius={15} borderBottomRightRadius={15}>
              {/* Scrollable Header */}
              <HStack
                py={10}
                borderTopRightRadius={15}
                bg={newDesignColors.borderColor}
              >
                {currentColumns?.map((column, index) => (
                  <VStack key={index} width={84} px={8}>
                    <Text textAlign={"center"} variant="regularText11Black">
                      {column.label}
                    </Text>
                  </VStack>
                ))}
              </HStack>

              {/* Scrollable Content */}
              <FlatList
                data={inningsData}
                keyExtractor={(item, index) =>
                  `scrollable-${
                    item.battingStyle || item.bowlingStyle
                  }-${index}`
                }
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
                renderItem={({ item, index }) => {
                  const showDivider = index !== inningsData.length - 1;

                  return (
                    <VStack>
                      <HStack
                        py={8}
                        bg={newDesignColors.white}
                        borderBottomRightRadius={showDivider ? 0 : 15}
                      >
                        {currentColumns?.map((column, colIndex) => {
                          let value = item[column.key];

                          // Format specific values
                          if (typeof value === "number") {
                            if (
                              column.key === "average" ||
                              column.key === "economy" ||
                              column.key === "strikeRate"
                            ) {
                              value = value.toFixed(2);
                            } else if (column.key.includes("Percentage")) {
                              value = value + "%";
                            }
                          }

                          return (
                            <VStack
                              key={colIndex}
                              width={84}
                              justifyContent="center"
                            >
                              <Text
                                textAlign={"center"}
                                variant="mediumText12Black"
                              >
                                {value || "0"}
                              </Text>
                            </VStack>
                          );
                        })}
                      </HStack>

                      {showDivider && (
                        <View
                          style={{
                            height: 1,
                            backgroundColor: newDesignColors.borderColor,
                          }}
                        />
                      )}
                    </VStack>
                  );
                }}
              />
            </VStack>
          </ScrollView>
        </HStack>
      </VStack>
    );
  };

  const closeSeriesModalHandler = () => {
    setOpenSeriesModal(false);
  };

  const handleSeriesSelection = (data: IdValue) => {
    setSelectedSeries(data);
    setOpenSeriesModal(false);
  };

  return (
    <>
      <HStack py={13} alignItems="center" justifyContent="space-between">
        <Text variant="bold15Black">{"Performance By Bowling Types"}</Text>
        <Pressable onPress={() => setOpenSeriesModal(true)}>
          <Image
            source={require("../../../../assets/icons/filter.png")}
            h={18}
            w={18}
            alt=""
          />
        </Pressable>
      </HStack>
      <ConditionalRender
        condition={isLoading}
        ifTrue={
          <View minHeight={70}
            style={{
              height: 70,
              borderRadius: 10,
              backgroundColor: newDesignColors.white,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <LoaderComponent />
          </View>
        }
        ifFalse={
          <ConditionalRender
            condition={inningsData.length > 0}
            ifTrue={
              <VStack bg={newDesignColors.backgroundColor}>
                {renderTable()}
              </VStack>
            }
            ifFalse={
              <VStack
                space="md"
                p="$4"
                bg={newDesignColors.white}
                borderRadius={8}
                borderWidth={1}
                borderColor={newDesignColors.borderColor}
              >
                <Text textAlign="center">No innings data available</Text>
              </VStack>
            }
          />
        }
      />

      {openSeriesModal && (
        <SelectModalComponent
          showModal={openSeriesModal}
          data={seriesTypes}
          value={selectedSeries}
          headerTitle={t("SERIES_TYPE")}
          onClickCancel={closeSeriesModalHandler}
          onClose={closeSeriesModalHandler}
          onClickOk={handleSeriesSelection}
          contentStyle={{ width: "70%" }}
        />
      )}
    </>
  );
};
