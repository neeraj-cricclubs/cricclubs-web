import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getRunsBreakdownThunk } from "../../../api/thunks/scoreCardsThunk";
import { AnalyticsHeader } from "../../../components/AnalyticsHeader";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { CustomizedBarGraph } from "../../../components/CustomizedBarGraph";
import LoaderComponent from "../../../components/LoaderComponent";
import {
  getRunsBreakdown,
  getRunsBreakdownLoading,
  getSelectedMatch,
} from "../../../store/selector";
import { dispatch } from "../../../store/store";
import { ChartAxisDataProps } from "../../AnalyticsScreen/AnalyticsScreen.interfaces";
import { runsBreakdownColorsObj } from "./RunsBreakdown.helpers";
import { RunsBreakdownProps } from "./RunsBreakdown.interfaces";

export const RunsBreakdown = ({ playerId, getLoading }: RunsBreakdownProps) => {
  const selectedMatch = useSelector(getSelectedMatch);
  const runsBreakdownLoading = useSelector(getRunsBreakdownLoading);
  const runsBreakdown = useSelector(getRunsBreakdown);

  const [totalRunsData, setTotalRunsData] = useState<ChartAxisDataProps[]>();
  const [noOfTimesData, setNoOfTimesData] = useState<ChartAxisDataProps[]>();
  const [loading, setLoading] = useState(false);

  const getDataHandler = async () => {
    if (selectedMatch) {
      setLoading(true);
      getLoading?.(true);
      await dispatch(
        getRunsBreakdownThunk({
          clubId: selectedMatch.clubId,
          matchId: selectedMatch.matchId,
          playerId,
          insight: "runsbreakdown",
        })
      );
      setLoading(false);
      getLoading?.(false);
    }
  };

  useEffect(() => {
    getDataHandler();
  }, [selectedMatch]);

  useEffect(() => {
    if (runsBreakdown) {
      const data1: ChartAxisDataProps[] = [];
      const data2: ChartAxisDataProps[] = [];

      Object?.keys(runsBreakdown ?? {})?.map((item) => {
        data1.push({
          x: item,
          y: runsBreakdown?.[item],
          fill: runsBreakdownColorsObj[item],
        });
      });

      setNoOfTimesData(data1);

      const runsBreakdownDuplicate = { ...runsBreakdown };

      delete runsBreakdownDuplicate[0];

      Object?.keys(runsBreakdownDuplicate ?? {})?.map((item) => {
        data2.push({
          x: item,
          y: Number(item) * Number(runsBreakdown?.[item]),
          fill: runsBreakdownColorsObj[item],
        });
      });

      setTotalRunsData(data2);
    }
  }, [runsBreakdown]);

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <ConditionalRender
          condition={
            (totalRunsData?.length ?? 0) > 0 || (noOfTimesData?.length ?? 0) > 0
          }
          ifTrue={
            <AnalyticsHeader title="Runs Breakdown">
              {(totalRunsData?.length ?? 0) > 0 && (
                <CustomizedBarGraph
                  data={totalRunsData}
                  xAxisLabel="Runs"
                  yAxisLabel="Total"
                />
              )}
              {(noOfTimesData?.length ?? 0) > 0 && (
                <CustomizedBarGraph
                  data={noOfTimesData}
                  xAxisLabel="Runs"
                  yAxisLabel="No. of Times"
                />
              )}
            </AnalyticsHeader>
          }
          ifFalse={<></>}
        />
      }
    />
  );
};
