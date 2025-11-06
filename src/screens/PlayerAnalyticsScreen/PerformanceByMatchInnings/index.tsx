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
import { tableConfig } from "./PerformanceByMatchInnings.interface";

export const PerformanceByMatchInnings = (props: {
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
    const rawInningsData = selectedSeriesData?.inningsWiseStats || [];

    // Calculate additional statistics for batting
    if (type === "batting" && rawInningsData.length > 0) {
      return rawInningsData.map((innings: any) => {
        const matches = innings.matches || 1;
        const totalInnings = innings.innings || 1;
        const notOuts = innings.notOuts || 0;
        const outsCount = totalInnings - notOuts;

        return {
          ...innings,
          // Calculate averages per match
          foursAvgPerMatch:
            matches > 0 ? ((innings.fours || 0) / matches).toFixed(2) : "0.00",
          sixersAvgPerMatch:
            matches > 0 ? ((innings.sixers || 0) / matches).toFixed(2) : "0.00",

          // Calculate percentages
          outPercentage:
            totalInnings > 0
              ? ((outsCount / totalInnings) * 100).toFixed(1) + "%"
              : "0.0%",
          twentyFivesPercentage:
            totalInnings > 0
              ? (((innings.twentyFives || 0) / totalInnings) * 100).toFixed(1) +
                "%"
              : "0.0%",
          fiftiesPercentage:
            totalInnings > 0
              ? (((innings.fifties || 0) / totalInnings) * 100).toFixed(1) + "%"
              : "0.0%",
          seventyFivesPercentage:
            totalInnings > 0
              ? (((innings.seventyFives || 0) / totalInnings) * 100).toFixed(
                  1
                ) + "%"
              : "0.0%",
          hundredsPercentage:
            totalInnings > 0
              ? (((innings.hundreds || 0) / totalInnings) * 100).toFixed(1) +
                "%"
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
            flex={0.3}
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
                Innings
              </Text>
            </VStack>

            {/* Fixed Column Content */}
            <FlatList
              data={inningsData}
              keyExtractor={(item, index) => `fixed-innings-${index}`}
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
              renderItem={({ item, index }) => {
                const showDivider = index !== inningsData.length - 1;

                return (
                  <VStack>
                    <VStack
                      py={8}
                      justifyContent="center"
                      bg={newDesignColors.white}
                      borderBottomLeftRadius={showDivider ? 0 : 15}
                    >
                      <Text
                        textAlign="center"
                        variant="mediumText12Black"
                        ellipsizeMode="tail"
                      >
                        {item.innings_nummber}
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
            flex={0.7}
          >
            <VStack borderTopRightRadius={15} borderBottomRightRadius={15}>
              {/* Scrollable Header */}
              <HStack
                py={10}
                borderTopRightRadius={15}
                bg={newDesignColors.borderColor}
              >
                {currentColumns?.map((column, index) => (
                  <VStack
                    px={8}
                    key={index}
                    width={type === "batting" ? 84 : 102}
                  >
                    <Text textAlign={"center"} variant="regularText11Black">
                      {column.label}
                    </Text>
                  </VStack>
                ))}
              </HStack>

              {/* Scrollable Content */}
              <FlatList
                data={inningsData}
                keyExtractor={(item, index) => `scrollable-innings-${index}`}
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
                              justifyContent="center"
                              width={type === "batting" ? 84 : 102}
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
        <Text variant="bold15Black">{"Performance By Match Innings"}</Text>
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
