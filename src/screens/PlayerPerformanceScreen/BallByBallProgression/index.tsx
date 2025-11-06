import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getBallByBallProgressionThunk } from "../../../api/thunks/scoreCardsThunk";
import { AnalyticsHeader } from "../../../components/AnalyticsHeader";
import { ConditionalRender } from "../../../components/ConditionalRender";
import { CustomizedLineChart2 } from "../../../components/CustomizedLineChart";
import LoaderComponent from "../../../components/LoaderComponent";
import {
  getBallbyBallProgression,
  getBallbyBallProgressionLoading,
  getSelectedMatch,
} from "../../../store/selector";
import { dispatch } from "../../../store/store";
import { ChartAxisDataProps } from "../../AnalyticsScreen/AnalyticsScreen.interfaces";
import { BallByBallProgressionProps } from "./BallByBallProgression.interfaces";

export const BallByBallProgression = ({
  playerId,
  playerType,
  getLoading,
}: BallByBallProgressionProps) => {
  const selectedMatch = useSelector(getSelectedMatch);
  const ballByBallProgression = useSelector(getBallbyBallProgression);

  const ballByBallProgressionLoading = useSelector(
    getBallbyBallProgressionLoading
  );

  const [linegraphData, setLinegraphData] = useState<ChartAxisDataProps[]>();
  const [loading, setLoading] = useState(false);

  const getDataHandler = async () => {
    if (selectedMatch && playerType) {
      setLoading(true);
      getLoading?.(true);
      await dispatch(
        getBallByBallProgressionThunk({
          clubId: selectedMatch.clubId,
          matchId: selectedMatch.matchId,
          playerId,
          insight: "ballByBall",
          playerType,
        })
      );
    }
    setLoading(false);
    getLoading?.(false);
  };

  useEffect(() => {
    getDataHandler();
  }, [selectedMatch, playerType]);

  useEffect(() => {
    if (ballByBallProgression) {
      let count = 0;
      if (playerType === "batter") {
        const data = ballByBallProgression?.map((item, index) => {
          count += Number(item ?? 0);
          return {
            y: count,
            x: index + 1,
          };
        });
        setLinegraphData(data);
      } else if (playerType === "bowler") {
        let count = 0;
        const data = ballByBallProgression?.map((item, index) => {
          count += Number((item as any)?.values1 ?? 0);
          return {
            y: count,
            x: index + 1,
          };
        });
        setLinegraphData(data);
      }
    }
  }, [ballByBallProgression, playerType]);

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <ConditionalRender
          condition={(linegraphData?.length ?? 0) > 0}
          ifTrue={
            <AnalyticsHeader title="Ball by Ball progression">
              <CustomizedLineChart2
                data={[linegraphData ?? [], []]}
                xAxisLabel="Balls"
                yAxisLabel="Runs"
              />
            </AnalyticsHeader>
          }
          ifFalse={<></>}
        />
      }
    />
  );
};
