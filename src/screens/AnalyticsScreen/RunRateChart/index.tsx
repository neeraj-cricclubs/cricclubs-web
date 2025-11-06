import { View } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { AnalyticsHeader } from "../../../components/AnalyticsHeader";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { CustomizedLineChart2 } from "../../../components/CustomizedLineChart";
import { GraphLegend } from "../../../components/GraphLegend";
import LoaderComponent from "../../../components/LoaderComponent";
import {
  getChartDataSetsDataLoading,
  getRunRateChartData,
} from "../../../store/selector";
import { NoDataComponent } from "../NoDataComponent";

export const RunRateChart = () => {
  const runRateChartData = useSelector(getRunRateChartData);
  const chartDataSetsLoading = useSelector(getChartDataSetsDataLoading);

  const [initialRender, setInitialRender] = useState(true);

  const render =
    chartDataSetsLoading ||
    (runRateChartData?.team1Data?.length ?? 0) > 0 ||
    (runRateChartData?.team2Data?.length ?? 0) > 0;

  useEffect(() => {
    if (!chartDataSetsLoading) setInitialRender(false);
  }, [chartDataSetsLoading]);

  return (
    <ConditionalRender
      condition={render}
      ifTrue={
        <AnalyticsHeader title={t("RUN_RATE_CHART")} enableFilter={false}>
          <ConditionalRender
            condition={!chartDataSetsLoading && !initialRender}
            ifTrue={
              <ConditionalRender
                condition={
                  (runRateChartData?.team1Data?.length ?? 0) > 0 ||
                  (runRateChartData?.team2Data?.length ?? 0) > 0
                }
                ifTrue={
                  <CustomizedLineChart2
                    xAxisLabel="Overs"
                    yAxisLabel="Run Rate"
                    data={[
                      runRateChartData?.team1Data ?? [],
                      runRateChartData?.team2Data ?? [],
                    ]}
                    renderLegend={<GraphLegend />}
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
