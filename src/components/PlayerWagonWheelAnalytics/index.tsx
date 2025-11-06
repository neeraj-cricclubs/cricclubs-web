import { View, VStack } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { PlayerWagonWheelDirections } from "../../../assets/svgs/PlayerWagonWheelDirections";
import {
  getPlayerBattingWagonWheelThunk,
  getPlayerBowlingWagonWheelThunk,
} from "../../api/thunks/playerAnalyticsThunk";
import { CheckBoxItem } from "../../interfaces/ScoreCardInterface";
import { IdValue } from "../../interfaces/ScoringInterface";
import { getSelectedLeague, getSelectedPlayerId } from "../../store/selector";
import { dispatch } from "../../store/store";
import { ConditionalRender } from "../ConditionalRender";
import LoaderComponent from "../LoaderComponent";
import { PlayerAnalyticsHeader } from "../PlayerAnalyticsHeader";
import { ScoreCardBadges } from "../ScoreCardBadges";
import { BallLengthTypes } from "../ScoreCardPitchMapAnalytics/ScoreCardPitchMapAnalytics.helpers";
import { checkBoxData } from "../ScoreCardWagonWheelAnalytics";
import {
  PlayerBattingWagonWheelAnalytics,
  PlayerBowlingWagonWheelAnalytics,
} from "./PlayerWagonWheelAnalytics.interfaces";

interface PlayerWagonWheelAnalyticsProps {
  type: "batting" | "bowling";
}

export const PlayerWagonWheelAnalytics = ({
  type,
}: PlayerWagonWheelAnalyticsProps) => {
  const selectedLeague = useSelector(getSelectedLeague);
  const selectedPlayerId = useSelector(getSelectedPlayerId);

  const [teamWagonWheelDataFiltered, setTeamWagonWheelDataFiltered] = useState(
    []
  );
  const [filter, setFilter] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);
  const [playerBattingWagonWheel, setPlayerBattingWagonWheel] = useState<
    | PlayerBattingWagonWheelAnalytics[]
    | PlayerBowlingWagonWheelAnalytics[]
    | null
  >();

  const battingWagonWheelData = useRef<any[]>([]);
  const selectedBadges = useRef<CheckBoxItem[]>(checkBoxData);
  const battingStyleData = useRef<IdValue[]>([]);
  const bowlingStyleData = useRef<IdValue[]>([]);
  const battingStyle = useRef<string>("");
  const bowlingStyle = useRef<string>("");

  const extractAndRemoveParam = (query: string, key: string) => {
    const parts = query.split("&");
    let value = "";

    const newParts = parts.filter((part) => {
      const [k, v] = part.split("=");
      if (k === key) {
        value = decodeURIComponent(v);
        return false; // remove this param
      }
      return true;
    });

    return {
      value,
      newQuery: newParts.join("&"),
    };
  };

  const getQueryParam = (query: string, key: string) => {
    return decodeURIComponent(
      query
        ?.split("&")
        ?.map((part) => part.split("="))
        ?.find(([k]) => k === key)?.[1] || ""
    );
  };

  const getDataHandler = async () => {
    if (selectedPlayerId) {
      battingWagonWheelData.current = [];
      let response;

      bowlingStyle.current = getQueryParam(filter ?? "", "bowlingStyle");
      battingStyle.current = getQueryParam(filter ?? "", "battingStyle");

      if (type === "batting") {
        response = unwrapResult(
          await dispatch(
            getPlayerBattingWagonWheelThunk({
              filter: extractAndRemoveParam(filter ?? "", "bowlingStyle")
                ?.newQuery,
              playerId: selectedPlayerId,
              clubId: Number(selectedLeague?.clubId),
            })
          )
        );
      } else {
        response = unwrapResult(
          await dispatch(
            getPlayerBowlingWagonWheelThunk({
              filter: extractAndRemoveParam(filter ?? "", "battingStyle")
                ?.newQuery,
              playerId: selectedPlayerId,
              clubId: Number(selectedLeague?.clubId),
            })
          )
        );
      }

      if (response?.responseState) {
        setPlayerBattingWagonWheel(response?.data);
      }

      setIsLoading(false);
    }
  };

  useEffect(() => {
    getDataHandler();
  }, [filter]);

  useEffect(() => {
    if (playerBattingWagonWheel && playerBattingWagonWheel?.length > 0) {
      reCalculateWagonWheelData();
    }
  }, [playerBattingWagonWheel]);

  const reCalculateWagonWheelData = useCallback(() => {
    if (!playerBattingWagonWheel || playerBattingWagonWheel.length === 0) {
      return;
    }

    if (type === "bowling") {
      const battingData = playerBattingWagonWheel?.reduce((acc, item) => {
        if (item?.battingStyle && !acc.includes(item.battingStyle)) {
          acc.push(item.battingStyle);
        }
        return acc;
      }, [] as string[]);

      battingStyleData.current = battingData.map((item) => ({
        id: item,
        value: item,
      }));
    } else {
      const data = playerBattingWagonWheel?.reduce((acc, item) => {
        if (
          item?.bowlerBowlingStyle &&
          !acc.includes(item.bowlerBowlingStyle)
        ) {
          acc.push(item.bowlerBowlingStyle);
        }
        return acc;
      }, [] as string[]);

      bowlingStyleData.current = data.map((item) => ({
        id: item,
        value: item,
      }));
    }

    for (let i = 0; i < playerBattingWagonWheel.length; i++) {
      if (
        playerBattingWagonWheel[i].direction &&
        playerBattingWagonWheel[i].direction.indexOf("-") != -1
      ) {
        let tempArr = playerBattingWagonWheel[i].direction.split("-");
        let line1Arr = tempArr[1].split(",");
        // let tempColor = '#'+(0x1000000+(Math.random())*0xffffff).toString(16).substr(1,6);
        let tempColor;

        if (playerBattingWagonWheel[i].runsScored == 0) tempColor = "#e0720a";
        if (playerBattingWagonWheel[i].runsScored == 1) tempColor = "#bce7fc";
        else if (playerBattingWagonWheel[i].runsScored == 2)
          tempColor = "#d47df7";
        else if (playerBattingWagonWheel[i].runsScored == 3)
          tempColor = "#8B8000";
        else if (playerBattingWagonWheel[i].runsScored == 4)
          tempColor = "#272beb";
        else if (playerBattingWagonWheel[i].runsScored == 6)
          tempColor = "#bb0505";

        if (
          bowlingStyle.current &&
          bowlingStyle.current === playerBattingWagonWheel[i].bowlerBowlingStyle
        ) {
          battingWagonWheelData.current.push({
            pX: line1Arr[0],
            pY: line1Arr[1],
            lineColor: tempColor,
            runs: playerBattingWagonWheel[i].runsScored,
            bowlerBowlingStyle: playerBattingWagonWheel[i].bowlerBowlingStyle,
          });
        } else if (
          battingStyle.current &&
          battingStyle.current === playerBattingWagonWheel[i].battingStyle
        ) {
          battingWagonWheelData.current.push({
            pX: line1Arr[0],
            pY: line1Arr[1],
            lineColor: tempColor,
            runs: playerBattingWagonWheel[i].runsScored,
            battingStyle: playerBattingWagonWheel[i].battingStyle,
          });
        } else if (!bowlingStyle.current && !battingStyle.current) {
          battingWagonWheelData.current.push({
            pX: line1Arr[0],
            pY: line1Arr[1],
            lineColor: tempColor,
            runs: playerBattingWagonWheel[i].runsScored,
            style: "none",
          });
        }
      }
    }

    setTeamWagonWheelDataFiltered(battingWagonWheelData.current);
  }, [
    playerBattingWagonWheel,
    battingWagonWheelData,
    bowlingStyle.current,
    battingStyle.current,
  ]);

  const handleFilterAll = useCallback(
    (isChecked: boolean) => {
      if (isChecked) {
        setTeamWagonWheelDataFiltered(battingWagonWheelData.current);
      } else {
        setTeamWagonWheelDataFiltered([]);
      }
    },
    [battingWagonWheelData]
  );

  const handleFilterChange = useCallback(() => {
    const data = [...battingWagonWheelData.current];

    const areValuesTrue = checkBoxData
      .filter((item) => item.label !== BallLengthTypes.All)
      .every((item) =>
        selectedBadges.current?.some((badge) => badge.value === item.value)
      );

    if (areValuesTrue) {
      setTeamWagonWheelDataFiltered(data);
    } else {
      const filteredData = data?.filter((x) => {
        const selectedValues = selectedBadges.current
          .filter((item) => item.value !== BallLengthTypes.All)
          .map((item) => item.value);

        return selectedValues.includes(x.runs);
      });

      setTeamWagonWheelDataFiltered(filteredData);
    }
  }, [selectedBadges, battingWagonWheelData]);

  return (
    <PlayerAnalyticsHeader
      title={t("WAGON_WHEEL_DIRECTIONS")}
      getFiltersString={setFilter}
      showBattingStyleFilter={type === "bowling"}
      showBowlingStyleFilter={type === "batting"}
      battingStyleData={battingStyleData.current}
      bowlingStyleData={bowlingStyleData.current}
    >
      <ConditionalRender
        condition={isLoading}
        ifTrue={
          <View minHeight={400}>
            <LoaderComponent />
          </View>
        }
        ifFalse={
          // <ConditionalRender
          //   condition={teamWagonWheelDataFiltered?.length > 0}
          //   ifTrue={
          <VStack alignItems="center">
            <ScoreCardBadges
              data={checkBoxData}
              selectedBadges={selectedBadges.current}
              onClickAll={(value) => {
                reCalculateWagonWheelData();
                handleFilterAll(value);
              }}
              setSelectedBadges={({ value }) => {
                selectedBadges.current = value;

                reCalculateWagonWheelData();
                handleFilterChange();
              }}
            />

            <PlayerWagonWheelDirections
              teamWagonWheelDataFiltered={teamWagonWheelDataFiltered}
            />
          </VStack>
          // }
          //   ifFalse={<EmptyChartDataComponent filter={filter} />}
          // />
        }
      />
    </PlayerAnalyticsHeader>
  );
};
