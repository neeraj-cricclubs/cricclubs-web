import { FlatList, HStack, Text, View, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { AnalyticsHeader } from "../../../components/AnalyticsHeader";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { CustomizedPieChart } from "../../../components/CustomizedPieChart";
import LoaderComponent from "../../../components/LoaderComponent";
import { StringOrNumber } from "../../../interfaces/ScoringInterface";
import {
  getChartDataSetsData,
  getChartDataSetsDataLoading,
} from "../../../store/selector";
import { extrasTypesColorsObj } from "./ExtrasChart.helpers";

export const ExtrasChart = () => {
  const chartDataSetsData = useSelector(getChartDataSetsData);
  const chartDataSetsLoading = useSelector(getChartDataSetsDataLoading);
  const [initialRender, setInitialRender] = useState(true);

  const [extrasChartData, setExtrasChartData] = useState<
    { x: string | number; y: number }[]
  >([]);
  const [selectedTeam, setSelectedTeam] = useState<StringOrNumber>("both");

  const extraTypesData = useMemo(() => {
    return extrasChartData
      ? Object?.keys(extrasTypesColorsObj)?.map((item, index) => ({
          ...extrasTypesColorsObj?.[item as string],
          value: extrasChartData?.[index]?.y,
        }))
      : [];
  }, [extrasChartData]);

  const pieChartDataHandler = () => {
    if (chartDataSetsData && selectedTeam) {
      const { team1, team2 } = chartDataSetsData?.extras ?? {};
      let data: number[] = [];
      if (selectedTeam === "both")
        data = [
          (team1?.byes ?? 0) + (team2?.byes ?? 0),
          (team1?.lbyes ?? 0) + (team2?.lbyes ?? 0),
          (team1?.wides ?? 0) + (team2?.wides ?? 0),
          (team1?.noballs ?? 0) + (team2?.noballs ?? 0),
        ];

      if (selectedTeam === "1")
        data = [
          team1?.byes ?? 0,
          team1?.lbyes ?? 0,
          team1?.wides ?? 0,
          team1?.noballs ?? 0,
        ];
      if (selectedTeam === "2")
        data = [
          team2?.byes ?? 0,
          team2?.lbyes ?? 0,
          team2?.wides ?? 0,
          team2?.noballs ?? 0,
        ];

      const chartData = Object?.keys(extrasTypesColorsObj)?.map(
        (item, index) => ({
          x: "",
          y: data?.[index] ?? 0,
        })
      );

      setExtrasChartData(chartData);
    }
  };

  const isAllValuesAreZeros = useCallback(
    (data: { y: number }[]) => data?.every((item) => (item?.y ?? 0) === 0),
    []
  );

  const renderExtraType = useCallback(({ item }: { item: any }) => {
    return (
      <HStack alignItems="center" gap={7} flex={1} p={7} paddingLeft={"15%"}>
        <View h={12} w={12} borderRadius={15} bg={item?.color}></View>
        <Text variant="mediumText11">{`${item?.label} (${item?.value})`}</Text>
      </HStack>
    );
  }, []);

  const getPieChartColorsHanler = () => {
    return Object?.keys(extrasTypesColorsObj)?.map(
      (item) => extrasTypesColorsObj?.[item as string]?.color
    );
  };

  useEffect(() => {
    pieChartDataHandler();
  }, [selectedTeam, chartDataSetsData]);

  useEffect(() => {
    if (!chartDataSetsLoading) setInitialRender(false);
  }, [chartDataSetsLoading]);

  return (
    <AnalyticsHeader
      title={t("EXTRAS")}
      enableFilter
      getSelectedTeam={(team) => setSelectedTeam(team?.id)}
    >
      <ConditionalRender
        condition={chartDataSetsLoading && initialRender}
        ifTrue={
          <View minHeight={380}>
            <LoaderComponent />
          </View>
        }
        ifFalse={
          <ConditionalRender
            condition={isAllValuesAreZeros(extrasChartData)}
            ifTrue={
              <Text textAlign="center" py={15} variant="mediumText12DotColor">
                {t("NO_EXTRAS_BOWLED")}
              </Text>
            }
            ifFalse={
              <VStack pt={10}>
                <FlatList
                  data={extraTypesData}
                  renderItem={renderExtraType}
                  numColumns={2}
                />
                <CustomizedPieChart
                  data={extrasChartData ?? []}
                  colorScale={getPieChartColorsHanler()}
                />
              </VStack>
            }
          />
        }
      />
    </AnalyticsHeader>
  );
};
