import { useToast, View, VStack } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { FlashList } from "@shopify/flash-list";
import { t } from "i18next";
import React, { useCallback, useEffect, useState } from "react";
import { updateOverlayControlsThunk } from "../../api/thunks/overlayControlThunk";
import {
  getMatchHeadersInfoThunk,
  getMatchInfoThunk,
} from "../../api/thunks/scoreCardsThunk";
import { ConditionalRender } from "../../components/ConditionalRender";
import { Dropdown } from "../../components/Dropdown";
import { FixtureCardComponent } from "../../components/FixtureCardComponent";
import LoaderComponent from "../../components/LoaderComponent";
import { ShowToast } from "../../components/ShowToast";
import { getSelectedFixtureDetails } from "../../store/selector";
import { dispatch } from "../../store/store";
import { excuteFunction } from "../../utils/cricketUtils";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { ControlActionObjProps } from "./OverlayControlsScreen.interfaces";

export const OverlayControlsScreen = () => {
  const selectedClubData = useGlSelector(getSelectedFixtureDetails);

  const [matchInfoHeaders, setMatchInfoHeaders] = useState({});
  const [matchInfo, setMatchInfo] = useState({});

  const toast = useToast();

  const [selectedControl, setSelectedControl] = useState<number>();
  const [loading, setLoading] = useState<boolean>();

  const handleControlClick = useCallback(
    async (key: number) => {
      excuteFunction({
        callback: async () => {
          setSelectedControl(key);
          const matchId = selectedClubData?.matchId ?? 0;

          const response = unwrapResult(
            await dispatch(
              updateOverlayControlsThunk({
                clubId: selectedClubData?.clubId ?? 0,
                matchId,
                viewId: key,
              })
            )
          );

          if (response?.responseState) {
            ShowToast({
              title: t("OVERLAY_CONTROLS_API_RESPONSE"),
              toast: toast,
              variant: "Success",
            });
          } else {
            ShowToast({
              title: response?.error,
              toast: toast,
              variant: "Error",
            });
          }
        },
      });
    },
    [selectedClubData]
  );

  const controlActionObj = useCallback(
    ({ key, value }: ControlActionObjProps) => {
      return {
        key,
        value,
        action: () => handleControlClick(key),
      };
    },
    []
  );

  const overlayControls = [
    {
      title: "Pre-match",
      data: [
        controlActionObj({ key: 13, value: "Introduction" }),
        controlActionObj({ key: 6, value: "T1 Squad" }),
        controlActionObj({ key: 7, value: "T2 Squad" }),
      ],
    },
    {
      title: "Live match",
      data: [
        controlActionObj({ key: 1, value: "Scorebar" }),
        controlActionObj({ key: 2, value: "T1 Batting" }),
        controlActionObj({ key: 4, value: "T2 Batting" }),
        controlActionObj({ key: 5, value: "T1 Bowling" }),
        controlActionObj({ key: 3, value: "T2 Bowling" }),
        controlActionObj({ key: 8, value: "Match Summary" }),
      ],
    },
    {
      title: "Statistics",
      data: [
        controlActionObj({ key: 16, value: "Batter Stats" }),
        controlActionObj({ key: 17, value: "Runner Stats" }),
        controlActionObj({ key: 18, value: "Bowler Stats" }),
        controlActionObj({ key: 19, value: "Out Batter Stats" }),
        controlActionObj({ key: 24, value: "Batter Career" }),
        controlActionObj({ key: 25, value: "Runner Career" }),
        controlActionObj({ key: 26, value: "Bowler Career" }),
        controlActionObj({ key: 27, value: "Out Batter Career" }),
        controlActionObj({ key: 36, value: "Batter Series" }),
        controlActionObj({ key: 37, value: "Runner Series" }),
        controlActionObj({ key: 38, value: "Bowler Series" }),
        controlActionObj({ key: 39, value: "Out Batter Series" }),
      ],
    },
    {
      title: "Match Analytics",
      data: [
        controlActionObj({ key: 23, value: "Partnership" }),
        controlActionObj({ key: 20, value: "Points Table" }),
      ],
    },
    {
      title: "Break",
      data: [
        controlActionObj({ key: 14, value: "Innings Break" }),
        controlActionObj({ key: 15, value: "Drinks Break" }),
        controlActionObj({ key: 28, value: "Rain Delay" }),
      ],
    },
    {
      title: "Others",
      data: [controlActionObj({ key: 0, value: "Hide Graphics" })],
    },
  ];

  const renderOverlayControls = useCallback(
    ({ item, index }) => {
      return (
        <View mb={10}>
          <Dropdown
            title={item?.title}
            data={item?.data}
            key={index}
            defaultOpen={item?.defalutOpen}
            selectedItem={selectedControl}
          />
        </View>
      );
    },
    [selectedControl]
  );

  const getMatchHeadersInfoHandler = async () => {
    setLoading(true);
    const [matchInfoResult, matchHeadersResult] = await Promise.all([
      dispatch(
        getMatchInfoThunk({
          clubId: Number(selectedClubData?.clubId),
          matchId: Number(selectedClubData?.matchId),
        })
      ),
      dispatch(
        getMatchHeadersInfoThunk({
          clubId: Number(selectedClubData?.clubId),
          matchId: Number(selectedClubData?.matchId),
        })
      ),
    ]);

    setMatchInfo(matchInfoResult?.payload?.data);
    setMatchInfoHeaders(matchHeadersResult?.payload?.data);

    setLoading(false);
  };

  useEffect(() => {
    getMatchHeadersInfoHandler();
  }, []);

  return (
    <ConditionalRender
      condition={!!loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack flex={1} py={10}>
          <View flex={0.35} mb={10}>
            {matchInfoHeaders && (
              <FixtureCardComponent
                item={matchInfoHeaders}
                onPress={() => {}}
                overs={matchInfoHeaders?.matchOvers}
                result={matchInfoHeaders?.result}
                date={matchInfoHeaders?.matchDate}
                t1Name={matchInfoHeaders?.teamOneName}
                t2Name={matchInfoHeaders?.teamTwoName}
                t1overs={matchInfoHeaders?.innings1Total?.overs}
                t2overs={matchInfoHeaders?.innings2Total?.overs}
                t1total={matchInfoHeaders?.innings1Total?.runs}
                t2total={matchInfoHeaders?.innings2Total?.runs}
                t1wickets={matchInfoHeaders?.innings1Total?.wickets}
                t2wickets={matchInfoHeaders?.innings2Total?.wickets}
                t1_1overs={matchInfoHeaders?.innings1Total?.overs}
                t1_2overs={
                  matchInfoHeaders?.isFollowOn === 1
                    ? matchInfoHeaders?.innings4Total?.overs
                    : matchInfoHeaders?.innings3Total?.overs
                }
                t2_1overs={matchInfoHeaders?.innings2Total?.overs}
                t2_2overs={
                  matchInfoHeaders?.isFollowOn === 1
                    ? matchInfoHeaders?.innings3Total?.overs
                    : matchInfoHeaders?.innings4Total?.overs
                }
                t1_1total={matchInfoHeaders?.innings1Total?.runs}
                t1_2total={
                  matchInfoHeaders?.isFollowOn === 1
                    ? matchInfoHeaders?.innings4Total?.runs
                    : matchInfoHeaders?.innings3Total?.runs
                }
                t2_1total={matchInfoHeaders?.innings2Total?.runs}
                t2_2total={
                  matchInfoHeaders?.isFollowOn === 1
                    ? matchInfoHeaders?.innings3Total?.runs
                    : matchInfoHeaders?.innings4Total?.runs
                }
                groundName={matchInfoHeaders?.location}
                // time={matchInfo?.timings}
                time={undefined}
                isComplete={matchInfoHeaders?.isComplete}
                seriesName={matchInfo?.seriesName}
                t1_1wickets={matchInfoHeaders?.innings1Total?.wickets}
                t1_2wickets={
                  matchInfoHeaders?.isFollowOn === 1
                    ? matchInfoHeaders?.innings4Total?.wickets
                    : matchInfoHeaders?.innings3Total?.wickets
                }
                t2_1wickets={matchInfoHeaders?.innings2Total?.wickets}
                t2_2wickets={
                  matchInfoHeaders?.isFollowOn === 1
                    ? matchInfoHeaders?.innings3Total?.wickets
                    : matchInfoHeaders?.innings4Total?.wickets
                }
                t1Logo={matchInfoHeaders?.t1_logo_file_path}
                t2Logo={matchInfoHeaders?.t2_logo_file_path}
                lastUpdated={""}
                showAnimation={true}
                status={matchInfoHeaders?.status}
                seriesType={matchInfo?.seriesType}
                t2RevisedOvers={matchInfoHeaders?.t2RevisedOvers}
              />
            )}
          </View>
          <FlashList
            data={overlayControls}
            renderItem={renderOverlayControls}
            estimatedItemSize={30}
            contentContainerStyle={{ paddingHorizontal: 13 }}
          />
        </VStack>
      }
    />
  );
};
