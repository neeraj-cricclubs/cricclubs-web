import { HStack, Text, View, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { getBoundryPercentagePerBallThunk } from "../../../api/thunks/scoreCardsThunk";
import { AnalyticsHeader } from "../../../components/AnalyticsHeader";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { CustomizedPieChart } from "../../../components/CustomizedPieChart";
import LoaderComponent from "../../../components/LoaderComponent";
import {
  getBoundryPercentagePerBall,
  getBoundryPercentagePerBallLoading,
  getSelectedMatch,
} from "../../../store/selector";
import { dispatch } from "../../../store/store";
import { NoDataComponent } from "../NoDataComponent";
import { boundaryBallPercentageColorObj } from "./BoundaryBallPercentage.interface";

export const BoundaryBallPercentage = () => {
  const selectedMatch = useSelector(getSelectedMatch);
  const boundryPercentagePerBallLoading = useSelector(
    getBoundryPercentagePerBallLoading
  );
  const [pieChartData, setPieChartData] =
    useState<{ x: string; y: number }[]>();
  const initialRender = useRef(true);
  const boundryPercentagePerBall = useSelector(getBoundryPercentagePerBall);

  useEffect(() => {
    (async () => {
      if (selectedMatch) {
        await dispatch(
          getBoundryPercentagePerBallThunk({
            clubId: selectedMatch.clubId,
            matchId: selectedMatch.matchId,
          })
        );
      }
    })();
  }, [selectedMatch]);

  useEffect(() => {
    if (boundryPercentagePerBall) {
      let data: number[] = [];
      Object?.values(boundryPercentagePerBall)?.map((item, index) => {
        if (index === 0) data = item;
        else {
          item?.map((item1, index) => (data?.[index] ?? 0) + (item1 ?? 0));
        }
      });

      setPieChartData(
        data?.map((item, index) => ({
          x: "",
          y: item,
        }))
      );
    }
  }, [boundryPercentagePerBall]);

  const render =
    boundryPercentagePerBallLoading || !!((pieChartData?.length ?? 0) > 0);

  useEffect(() => {
    if (!boundryPercentagePerBallLoading) initialRender.current = false;
  }, [boundryPercentagePerBallLoading]);

  return (
    <ConditionalRender
      condition={render}
      ifTrue={
        <AnalyticsHeader
          title={t("BOUNDARY_BALL_PERCENTAGE")}
          enableFilter={false}
        >
          <ConditionalRender
            condition={
              !!boundryPercentagePerBallLoading && initialRender.current
            }
            ifTrue={
              <View minHeight={380}>
                <LoaderComponent />
              </View>
            }
            ifFalse={
              <ConditionalRender
                condition={!!((pieChartData?.length ?? 0) > 0)}
                ifTrue={
                  <HStack alignItems="center" justifyContent="space-around">
                    <CustomizedPieChart
                      data={pieChartData ?? []}
                      colorScale={boundaryBallPercentageColorObj}
                    />
                    <VStack gap={10} flexShrink={1}>
                      {pieChartData?.map((item, index) => (
                        <HStack alignItems="center" gap={5} key={index}>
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
