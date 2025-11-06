import { HStack, Text, View, VStack } from "@gluestack-ui/themed";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getDotBallPercentageThunk } from "../../../api/thunks/scoreCardsThunk";
import { AnalyticsHeader } from "../../../components/AnalyticsHeader";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { CustomizedPieChart } from "../../../components/CustomizedPieChart";
import LoaderComponent from "../../../components/LoaderComponent";
import {
  getDotBallsPercentage,
  getDotBallsPercentageLoading,
  getSelectedMatch,
} from "../../../store/selector";
import { dispatch } from "../../../store/store";
import { ChartAxisDataProps } from "../../AnalyticsScreen/AnalyticsScreen.interfaces";
import { boundaryBallPercentageColorObj } from "../../AnalyticsScreen/BoundaryBallPercentage/BoundaryBallPercentage.interface";
import { DotBallPercentageProps } from "./DotBallPercentage.intefaces";

export const DotBallPercentage = ({
  playerId,
  playerType,
  getLoading,
}: DotBallPercentageProps) => {
  const selectedMatch = useSelector(getSelectedMatch);
  const dotBallsPercentageLoading = useSelector(getDotBallsPercentageLoading);
  const dotBallsPercentage = useSelector(getDotBallsPercentage);

  const [pieChartData, setPieChartData] = useState<ChartAxisDataProps[]>();
  const [loading, setLoading] = useState(false);

  const getDataHandler = async () => {
    if (selectedMatch) {
      setLoading(true);
      getLoading?.(true);
      await dispatch(
        getDotBallPercentageThunk({
          clubId: selectedMatch.clubId,
          matchId: selectedMatch.matchId,
          playerId,
          insight: "dotballPercentagePerBall",
          playerType,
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
    if (dotBallsPercentage) {
      setPieChartData(
        dotBallsPercentage?.map((item, index) => ({
          x: "",
          y: item,
        }))
      );
    }
  }, [dotBallsPercentage]);

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <ConditionalRender
          condition={(pieChartData?.length ?? 0) > 0}
          ifTrue={
            <AnalyticsHeader title="Dot Ball Percentage">
              <HStack alignItems="center" justifyContent="space-around">
                <CustomizedPieChart
                  data={pieChartData ?? []}
                  colorScale={boundaryBallPercentageColorObj}
                />
                <VStack gap={10} flexShrink={1}>
                  {pieChartData?.map((item, index) => (
                    <HStack alignItems="center" gap={5}>
                      <View
                        h={15}
                        w={15}
                        borderRadius={20}
                        bg={boundaryBallPercentageColorObj?.[index]}
                      />
                      <Text variant="mediumText10DotColor">{`Ball ${
                        index + 1
                      } (${(item?.y).toFixed(2)}%)`}</Text>
                    </HStack>
                  ))}
                </VStack>
              </HStack>
            </AnalyticsHeader>
          }
          ifFalse={<></>}
        />
      }
    />
  );
};
