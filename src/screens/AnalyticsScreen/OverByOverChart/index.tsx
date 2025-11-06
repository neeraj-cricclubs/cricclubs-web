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
  getOverByOverChartData,
  getOverByOverXlabelInterval,
} from "../../../store/selector";
import { NoDataComponent } from "../NoDataComponent";

export const OverByOverChart = () => {
  const overByOverChartData = useSelector(getOverByOverChartData);
  const xlabelInterval = useSelector(getOverByOverXlabelInterval);
  const chartDataSetsLoading = useSelector(getChartDataSetsDataLoading);

  const [initialRender, setInitialRender] = useState(true);

  const render =
    chartDataSetsLoading ||
    (overByOverChartData?.team1Data?.length ?? 0) > 0 ||
    (overByOverChartData?.team2Data?.length ?? 0) > 0;

  useEffect(() => {
    if (!chartDataSetsLoading) setInitialRender(false);
  }, [chartDataSetsLoading]);

  return (
    <ConditionalRender
      condition={render}
      ifTrue={
        <AnalyticsHeader title={t("OVER_BY_OVER_CHART")} enableFilter={false}>
          <ConditionalRender
            condition={chartDataSetsLoading && initialRender}
            ifTrue={
              <View minHeight={380}>
                <LoaderComponent />
              </View>
            }
            ifFalse={
              <ConditionalRender
                condition={
                  (overByOverChartData?.team1Data?.length ?? 0) > 0 ||
                  (overByOverChartData?.team2Data?.length ?? 0) > 0
                }
                ifTrue={
                  <CustomizedBarGraph2
                    {...{
                      xAxisLabel: "Overs",
                      yAxisLabel: "Runs",
                    }}
                    data={[
                      overByOverChartData?.team1Data ?? [],
                      overByOverChartData?.team2Data ?? [],
                    ]}
                    renderLegend={<GraphLegend />}
                    offset={
                      (overByOverChartData?.team1Data?.length ?? 0) < 10
                        ? 20
                        : 10
                    }
                    hideXlabelInterval={xlabelInterval}
                  />
                }
                ifFalse={<NoDataComponent />}
              />
            }
          />
        </AnalyticsHeader>
      }
      ifFalse={<></>}
    />
  );
};
