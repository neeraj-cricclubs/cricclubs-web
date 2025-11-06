import { View, VStack } from "@gluestack-ui/themed";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  getBatsmanOutBetweenRunsThunk,
  getBatsmanOutVSBallsThunk,
} from "../../../../api/thunks/playerAnalyticsThunk";
import { ConditionalRender } from "../../../../components/ConditionalRender";
import { CustomizedBarGraph2 } from "../../../../components/CustomizedBarGraph";
import LoaderComponent from "../../../../components/LoaderComponent";
import { PlayerAnalyticsHeader } from "../../../../components/PlayerAnalyticsHeader";
import {
  getBatsmanOutBetweenRuns,
  getBatsmanOutVSBalls,
  getSelectedPlayerId,
} from "../../../../store/selector";
import { dispatch } from "../../../../store/store";
import { ChartAxisDataProps } from "../../../AnalyticsScreen/AnalyticsScreen.interfaces";
import { ChartDescriptionText } from "../../ChartDescriptionText";
import { EmptyChartDataComponent } from "../../EmptyChartDataComponent";
import { colorsObj } from "../../PlayerAnalyticsScreen.helpers";
import { CruxProps } from "./BatterOutBetweenChart.interface";

export const BatterOutBetweenChart = () => {
  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const batsmanOutVSBalls = useSelector(getBatsmanOutVSBalls);
  const batsmanOutBetweenRuns = useSelector(getBatsmanOutBetweenRuns);

  const [bargrah1Data, setBarGraph1Data] = useState<ChartAxisDataProps[]>();
  const [bargrah2Data, setBarGraph2Data] = useState<ChartAxisDataProps[]>();
  const [filter, setFilter] = useState<string>();

  const [loading, setLoading] = useState(true);

  const [crux, setCrux] = useState<CruxProps>();

  const getDataHandler = async () => {
    if (selectedPlayerId) {
      setLoading(true);
      await Promise.all([
        await dispatch(
          getBatsmanOutVSBallsThunk({ playerId: selectedPlayerId, filter })
        ),
        await dispatch(
          getBatsmanOutBetweenRunsThunk({ playerId: selectedPlayerId })
        ),
      ]);

      setLoading(false);
    }
  };

  const calculateBattingAnalytics = () => {
    let maxOutVSBallsValue: any;
    let outVSBallsTotalValues: any;
    let maxOutBetweenValue: any;
    let outBetweenTotalValues: any;

    if (batsmanOutVSBalls && Object.keys(batsmanOutVSBalls)) {
      maxOutVSBallsValue = Object.entries(batsmanOutVSBalls).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity]
      );
      outVSBallsTotalValues = Object.values(batsmanOutVSBalls).reduce(
        (a: any, b: any) => a + b,
        0
      );
    }
    if (batsmanOutBetweenRuns && Object.keys(batsmanOutBetweenRuns)) {
      maxOutBetweenValue = Object.entries(batsmanOutBetweenRuns).reduce(
        (max: any, entry: any) => (entry[1] >= max[1] ? entry : max),
        [0, -Infinity]
      );
      outBetweenTotalValues = Object.values(batsmanOutBetweenRuns).reduce(
        (a: any, b: any) => a + b,
        0
      );
    }

    setCrux((prev) => ({
      ...prev,
      maxOutVSBallsLabel: maxOutVSBallsValue?.[0] ?? "",
      maxOutVSBallsPercent: Math.round(
        (Number(maxOutVSBallsValue?.[1] ?? 0) / Number(outVSBallsTotalValues)) *
          100
      ),
      maxOutBetweenLabel: maxOutBetweenValue?.[0] ?? "",
      maxOutBetweenPercent: Math.round(
        (Number(maxOutBetweenValue?.[1] ?? 0) / Number(outBetweenTotalValues)) *
          100
      ),
    }));
  };

  useEffect(() => {
    if (batsmanOutVSBalls || batsmanOutBetweenRuns) {
      let batsmanOutVSBallsData = Object.keys(batsmanOutVSBalls ?? {}).map(
        (item, index) => ({
          x: item,
          y: batsmanOutVSBalls?.[item as any] ?? 0,
          fill: colorsObj[index],
        })
      );
      let batsmanOutBetweenRunsData = Object.keys(
        batsmanOutBetweenRuns ?? {}
      ).map((item, index) => ({
        x: item,
        y: batsmanOutBetweenRuns?.[item as any] ?? 0,
        fill: colorsObj[index],
      }));

      setBarGraph1Data(batsmanOutVSBallsData);
      setBarGraph2Data(batsmanOutBetweenRunsData);
      calculateBattingAnalytics();
    }
  }, [batsmanOutVSBalls, batsmanOutBetweenRuns]);

  useEffect(() => {
    getDataHandler();
  }, [filter]);

  return (
    <PlayerAnalyticsHeader title="Out Between" getFiltersString={setFilter}>
      <ConditionalRender
        condition={loading}
           ifTrue={
              <View minHeight={900}>
                <LoaderComponent />
              </View>
            }
        ifFalse={
          <ConditionalRender
            condition={
              !(
                (bargrah1Data?.length ?? 0) > 0 &&
                (bargrah2Data?.length ?? 0) > 0
              )
            }
            ifTrue={<EmptyChartDataComponent />}
            ifFalse={
              <VStack>
                {(bargrah1Data?.length ?? 0) > 0 && (
                  <CustomizedBarGraph2
                    data={[bargrah1Data, []]}
                    xAxisLabel="Balls"
                    yAxisLabel="No.Of. Times out"
                  />
                )}
                {(crux?.maxOutVSBallsPercent ?? 0) > 0 && (
                  <ChartDescriptionText
                    text={`Have ${crux?.maxOutVSBallsPercent}% probability of getting out between ${crux?.maxOutVSBallsLabel} balls`}
                  />
                )}
                {(bargrah2Data?.length ?? 0) > 0 && (
                  <CustomizedBarGraph2
                    data={[bargrah2Data, []]}
                    xAxisLabel="Runs"
                    yAxisLabel="No.Of. Times out"
                  />
                )}

                {(crux?.maxOutBetweenPercent ?? 0) > 0 && (
                  <ChartDescriptionText
                    text={`Scored between ${crux?.maxOutBetweenLabel} runs ${crux?.maxOutBetweenPercent}% of time before getting out`}
                  />
                )}
              </VStack>
            }
          />
        }
      />
    </PlayerAnalyticsHeader>
  );
};
