import { View } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { getOutTypesBreakdownThunk } from "../../../api/thunks/scoreCardsThunk";
import { AnalyticsHeader } from "../../../components/AnalyticsHeader";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { CustomizedBarGraph2 } from "../../../components/CustomizedBarGraph";
import { GraphLegend } from "../../../components/GraphLegend";
import LoaderComponent from "../../../components/LoaderComponent";
import {
  getOutTypesBreakdown,
  getSelectedMatch,
} from "../../../store/selector";
import { dispatch } from "../../../store/store";
import { getWicketTypes } from "../../../utils/common";
import { ChartDataProps } from "../AnalyticsScreen.interfaces";
import { NoDataComponent } from "../NoDataComponent";

export const OutTypesBreakdownChart = () => {
  const selectedMatch = useSelector(getSelectedMatch);

  const outTypesBreakdownData = useSelector(getOutTypesBreakdown);
  const [loading, setLoading] = useState(false);
  const [barGraphData, setBarGraphData] = useState<ChartDataProps>();
  const initialRender = useRef(true);

  const getDataHandler = async () => {
    if (selectedMatch) {
      initialRender.current && setLoading(true);
      await dispatch(
        getOutTypesBreakdownThunk({
          clubId: selectedMatch.clubId,
          matchId: selectedMatch.matchId,
        })
      );
      setLoading(false);
      initialRender.current = false;
    }
  };

  useEffect(() => {
    getDataHandler();
  }, [selectedMatch]);

  const getOutTypesBreakdownChartDataHandler = (team: "1" | "2") => {
    if (outTypesBreakdownData) {
      let data = [];
      const dataIndex = team === "1" ? 0 : 1;
      Object.keys(outTypesBreakdownData ?? {})?.map((item) => {
        data.push({
          x: getWicketTypes(item),
          y: outTypesBreakdownData?.[item]?.[dataIndex] ?? 0,
        });
      });
      return data;
    }
  };

  useEffect(() => {
    if (outTypesBreakdownData) {
      setBarGraphData({
        team1Data: getOutTypesBreakdownChartDataHandler("1"),
        team2Data: getOutTypesBreakdownChartDataHandler("2"),
      });
    }
  }, [outTypesBreakdownData]);

  const render =
    loading ||
    (barGraphData?.team1Data?.length ?? 0) > 0 ||
    (barGraphData?.team2Data?.length ?? 0) > 0;

  return (
    <ConditionalRender
      condition={render}
      ifTrue={
        <AnalyticsHeader title={t("OUT_TYPES_BREAKDOWN")} enableFilter={false}>
          <ConditionalRender
            condition={loading}
            ifTrue={
              <View minHeight={380}>
                <LoaderComponent />
              </View>
            }
            ifFalse={
              <ConditionalRender
                condition={
                  (barGraphData?.team1Data?.length ?? 0) > 0 ||
                  (barGraphData?.team2Data?.length ?? 0) > 0
                }
                ifTrue={
                  <CustomizedBarGraph2
                    data={[
                      barGraphData?.team1Data ?? [],
                      barGraphData?.team2Data ?? [],
                    ]}
                    renderLegend={<GraphLegend />}
                    angle={55}
                    offset={20}
                    bargraphViewStyle={{ paddingBottom: 0 }}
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
