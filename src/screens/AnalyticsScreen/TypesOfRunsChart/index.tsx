import { View } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { AnalyticsHeader } from "../../../components/AnalyticsHeader";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { CustomizedBarGraph2 } from "../../../components/CustomizedBarGraph";
import { GraphLegend } from "../../../components/GraphLegend";
import LoaderComponent from "../../../components/LoaderComponent";
import {
  getChartDataSetsDataLoading,
  getTypesOfRunsChartData,
} from "../../../store/selector";
import { NoDataComponent } from "../NoDataComponent";

export const TypesOfRunsChart = () => {
  const typesOfRunsChartData = useSelector(getTypesOfRunsChartData);
  const chartDataSetsLoading = useSelector(getChartDataSetsDataLoading);

  const [initialRender, setInitialRender] = useState(true);

  const render =
    chartDataSetsLoading ||
    (typesOfRunsChartData?.team1Data?.length ?? 0) > 0 ||
    (typesOfRunsChartData?.team2Data?.length ?? 0) > 0;

  useEffect(() => {
    if (!chartDataSetsLoading) setInitialRender(false);
  }, [chartDataSetsLoading]);

  return (
    <ConditionalRender
      condition={render}
      ifTrue={
        <AnalyticsHeader title={t("TYPES_OF_RUNS_CHART")} enableFilter={false}>
          <ConditionalRender
            condition={!chartDataSetsLoading && !initialRender}
            ifTrue={
              <ConditionalRender
                condition={
                  (typesOfRunsChartData?.team1Data?.length ?? 0) > 0 ||
                  (typesOfRunsChartData?.team2Data?.length ?? 0) > 0
                }
                ifTrue={
                  <CustomizedBarGraph2
                    data={[
                      typesOfRunsChartData?.team1Data ?? [],
                      typesOfRunsChartData?.team2Data ?? [],
                    ]}
                    horizontal={true}
                    offset={10}
                    renderLegend={<GraphLegend />}
                    bargraphViewStyle={{ paddingLeft: 40 }}
                  />
                }
                ifFalse={<NoDataComponent />}
              />
            }
            ifFalse={
              <View minHeight={380}>
                <LoaderComponent />
              </View>
            }
          />
        </AnalyticsHeader>
      }
      ifFalse={<></>}
    />
  );
};
