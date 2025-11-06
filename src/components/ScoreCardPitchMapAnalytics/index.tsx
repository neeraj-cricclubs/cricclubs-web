import { HStack, Image, Text, VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import _ from "lodash";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Platform, StyleSheet } from "react-native";
import WebView from "react-native-webview";
import { useSelector } from "react-redux";
import { CheckBoxItem } from "../../interfaces/ScoreCardInterface";
import { IdValue } from "../../interfaces/ScoringInterface";
import { objectToArray } from "../../screens/ScoreCardLiveScreen/ScoreCard.helpers";
import { getBallByBall, getMatchInfo } from "../../store/selector";
import { width } from "../../utils/common";
import { DEFAULT_PROFILE } from "../../utils/constants";
import { ALL } from "../../utils/strings";
import { AnalyticsHeader } from "../AnalyticsHeader";
import { ConditionalRender } from "../ConditionalRender";
import { ScoreCardBadges } from "../ScoreCardBadges";
import {
  BallLengthTypes,
  EIGHT_M,
  FULL,
  getBattingPlayersList,
  getBowlingPlayersList,
  GOOD,
  HALF_WAY,
  LEG_SIDE,
  OFF_SIDE,
  SHORT,
  SIX_M,
  STUMPS,
  TWO_M,
  VERY_SHORT,
  YORKER,
} from "./ScoreCardPitchMapAnalytics.helpers";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

const checkBoxData: CheckBoxItem[] = [
  { id: 1, label: BallLengthTypes.All, value: BallLengthTypes.All },
  { id: 2, label: BallLengthTypes.Yorker, value: BallLengthTypes.Yorker },
  { id: 3, label: BallLengthTypes.Full, value: BallLengthTypes.Full },
  { id: 4, label: BallLengthTypes.Good, value: BallLengthTypes.Good },
  { id: 5, label: BallLengthTypes.Short, value: BallLengthTypes.Short },
  { id: 6, label: BallLengthTypes.VeryShort, value: BallLengthTypes.VeryShort },
];

export const ScoreCardPitchMapAnalytics = () => {
  const matchInfo = useSelector(getMatchInfo);
  const ballByBall = useSelector(getBallByBall);

  const [inning1BatsmanList, setInning1BatsmanList] = useState<any>([]);
  const [inning2BatsmanList, setInning2BatsmanList] = useState<any>([]);
  const [inning1BowlersList, setInning1BowlersList] = useState<any>([]);
  const [inning2BowlersList, setInning2BowlersList] = useState<any>([]);
  const [teamPitchMapDataFiltered, setTeamPitchMapDataFiltered] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState<IdValue>({
    id: "both",
    value: "both",
  });

  const memorizedTeamPitchMapDataFiltered = useMemo(
    () => teamPitchMapDataFiltered,
    [teamPitchMapDataFiltered]
  );

  const team1Bowler = useRef<any>(0);
  const team2Bowler = useRef<any>(0);
  const filteredPlayers = useRef({});
  const team1Batsman = useRef<any>(0);
  const team2Batsman = useRef<any>(0);
  const team1PitchMapData = useRef([]);
  const team2PitchMapData = useRef([]);
  const selectedBadges = useRef<CheckBoxItem[]>(checkBoxData);
  const selectedBatter = useRef<IdValue | undefined>({ id: ALL, value: ALL });
  const selectedBowler = useRef<IdValue | undefined>({ id: ALL, value: ALL });

  useEffect(() => {
    showPitchMap();
  }, [ballByBall]);

  const getInningBalls = useCallback(
    (inningNumber: number) => {
      let tempOversMap = [];
      let tempInningBalls = [];
      if (inningNumber == 1) {
        tempOversMap = objectToArray(ballByBall?.innings1Balls.oversMap);
      } else if (inningNumber == 2) {
        tempOversMap = objectToArray(ballByBall?.innings2Balls.oversMap);
      }
      for (const over of tempOversMap) {
        let tempBalls = objectToArray(over.balls);

        for (let i = 0; i < tempBalls.length; i++) {
          tempInningBalls.push(tempBalls[i]);
        }
      }

      return tempInningBalls;
    },
    [ballByBall]
  );

  const checkPlayerExists = useCallback(
    (player: any, playerList: any): boolean => {
      for (let i = 0; i < playerList.length; i++) {
        if (player == playerList[i].playerId) {
          return true;
        }
      }

      return false;
    },
    []
  );

  const getBatsmanList = useCallback((ballsList: any): any[] => {
    let tempPlayers = [];
    if (ballsList && ballsList?.length > 0) {
      for (let i = 0; i < ballsList?.length; i++) {
        if (
          !checkPlayerExists(ballsList[i]?.striker, tempPlayers) &&
          ballsList[i]?.striker > 0
        )
          tempPlayers.push({
            playerId: ballsList[i]?.striker,
            name: ballsList[i]?.strikerName,
            runs: 0,
            balls: 0,
          });
      }
    }
    return tempPlayers;
  }, []);

  const getBowlersList = useCallback((ballsList: any): any[] => {
    let tempPlayers = [];
    if (ballsList && ballsList?.length > 0) {
      for (let i = 0; i < ballsList?.length; i++) {
        if (
          !checkPlayerExists(ballsList[i]?.bowler, tempPlayers) &&
          ballsList[i]?.bowler > 0
        )
          tempPlayers.push({
            playerId: ballsList[i]?.bowler,
            name: ballsList[i]?.bowlerName,
            runs: 0,
            balls: 0,
          });
      }
    }
    return tempPlayers;
  }, []);

  const getBatsmanStats = useCallback((balls: any, batsmanList: any): any[] => {
    if (balls && balls?.length > 0) {
      for (let i = 0; i < balls?.length; i++) {
        for (let j = 0; j < batsmanList?.length; j++) {
          if (
            balls[i].striker == batsmanList[j]?.playerId &&
            balls[i].ballType != "Auto Comment Ball" &&
            balls[i].ballType != "Wide"
          ) {
            batsmanList[j].balls += 1;
            batsmanList[j].runs += balls[i]?.runs;
          }
        }
      }
    }
    return batsmanList;
  }, []);

  const getBowlersStats = useCallback((balls: any, bolwersList: any): any[] => {
    if (balls && balls?.length > 0) {
      for (let i = 0; i < balls?.length; i++) {
        for (let j = 0; j < bolwersList?.length; j++) {
          if (
            balls[i].bowler == bolwersList[j]?.playerId &&
            balls[i].ballType != "Auto Comment Ball"
          ) {
            bolwersList[j].balls += 1;
            bolwersList[j].runs += balls[i]?.runs;
          }
        }
      }
    }
    return bolwersList;
  }, []);

  const showPitchMap = useCallback(() => {
    let inning1Balls = getInningBalls(1);
    let inning2Balls = getInningBalls(2);

    if (inning1Balls && inning1Balls.length > 0) {
      let tempInning1BatsmanList = getBatsmanList(inning1Balls);

      setInning1BatsmanList(
        getBatsmanStats(inning1Balls, tempInning1BatsmanList)
      );
      let tempInning1BowlersList = getBowlersList(inning1Balls);

      setInning1BowlersList(
        getBowlersStats(inning1Balls, tempInning1BowlersList)
      );

      let tempInning1Balls = getPlayerBalls(
        inning1Balls,
        team1Batsman.current,
        team1Bowler.current
      );
      if (tempInning1Balls) {
        team1PitchMapData.current = getPitchMapData(tempInning1Balls);
      }
    }
    if (inning2Balls && inning2Balls.length > 0) {
      let tempInning2BatsmanList = getBatsmanList(inning2Balls);
      setInning2BatsmanList(
        getBatsmanStats(inning2Balls, tempInning2BatsmanList)
      );
      let tempInning2BowlersList = getBowlersList(inning2Balls);
      setInning2BowlersList(
        getBowlersStats(inning2Balls, tempInning2BowlersList)
      );

      let tempInning2Balls = getPlayerBalls(
        inning2Balls,
        team2Batsman.current,
        team2Bowler.current
      );
      if (tempInning2Balls) {
        // team2PitchMapData = getPitchMapData(tempInning2Balls);

        team2PitchMapData.current = getPitchMapData(tempInning2Balls);
      }
    }

    if (selectedTeam?.id === "both") {
      setTeamPitchMapDataFiltered([
        ...team1PitchMapData.current,
        ...team2PitchMapData.current,
      ]);
    } else if (selectedTeam?.id === "1") {
      setTeamPitchMapDataFiltered([...team1PitchMapData.current]);
    } else if (selectedTeam?.id === "2") {
      setTeamPitchMapDataFiltered([...team2PitchMapData.current]);
    }
  }, [
    team1Batsman,
    team1Bowler,
    team2Batsman,
    team2Bowler,
    selectedTeam,
    team1PitchMapData,
    team2PitchMapData,
  ]);

  const getPlayerBalls = useCallback(
    (inningBalls: any, batsman: any, bowler: any) => {
      let tempData = [];
      if (inningBalls && inningBalls?.length > 0) {
        for (let i = 0; i < inningBalls?.length; i++) {
          let tempPitchMap = inningBalls[i]?.pitchMap;
          if (tempPitchMap && tempPitchMap?.indexOf("-") > 0) {
            if (batsman == 0 && bowler == 0) {
              tempData.push(inningBalls[i]);
            } else if (bowler == 0 && batsman == inningBalls[i]?.striker) {
              tempData.push(inningBalls[i]);
            } else if (bowler == inningBalls[i]?.bowler && batsman == 0) {
              tempData.push(inningBalls[i]);
            } else if (
              bowler == inningBalls[i]?.bowler &&
              batsman == inningBalls[i]?.striker
            ) {
              tempData.push(inningBalls[i]);
            }
          }
        }
      }
      return tempData;
    },
    []
  );

  const getPitchMapData = useCallback((ballsData: any): any[] => {
    let pitchMapData = [];
    for (let i = 0; i < ballsData?.length; i++) {
      let tempArr = ballsData[i]?.pitchMap.split("-");
      let line1Arr = tempArr[2].split(";");
      let line2Arr = tempArr[3].split(";");
      let ps1 = 200;
      let ps2 = 680;

      let tempColor =
        "#" + (0x1000000 + Math.random() * 0xffffff).toString(16).substr(1, 6);

      if (
        tempArr[1] == 1 ||
        tempArr[1] == 4 ||
        tempArr[1] == 7 ||
        tempArr[1] == 10 ||
        tempArr[1] == 13
      ) {
        ps1 = 25;
        ps2 = 540;
      } else if (
        tempArr[1] == 2 ||
        tempArr[1] == 5 ||
        tempArr[1] == 8 ||
        tempArr[1] == 11 ||
        tempArr[1] == 14
      ) {
        ps1 = 150;
        ps2 = 540;
      } else if (
        tempArr[1] == 3 ||
        tempArr[1] == 6 ||
        tempArr[1] == 9 ||
        tempArr[1] == 12 ||
        tempArr[1] == 15
      ) {
        ps1 = 273;
        ps2 = 540;
      }

      pitchMapData.push({
        ps1: ps1,
        ps2: ps2,
        px1: line1Arr[0],
        py1: line1Arr[1],
        px2: line2Arr[0],
        py2: line2Arr[1],
        bottomCell: tempArr[1],
        lineColor: tempColor,
        ballType: ballsData[i]?.ballType,
      });
    }
    return pitchMapData;
  }, []);

  const handleFilterAll = useCallback(
    (isChecked: boolean) => {
      if (isChecked) {
        if (selectedTeam?.id === "both") {
          setTeamPitchMapDataFiltered([
            ...team1PitchMapData.current,
            ...team2PitchMapData.current,
          ]);
        } else if (selectedTeam?.id === "1") {
          setTeamPitchMapDataFiltered(team1PitchMapData.current);
        } else if (selectedTeam?.id === "2") {
          setTeamPitchMapDataFiltered(team2PitchMapData.current);
        }
      } else {
        setTeamPitchMapDataFiltered([]);
      }
    },
    [selectedTeam, team1PitchMapData, team2PitchMapData]
  );

  const handleFilterChange = useCallback(() => {
    let data = [];

    if (selectedTeam?.id === "both") {
      data = [...team1PitchMapData.current, ...team2PitchMapData.current];
    } else if (selectedTeam?.id === "1") {
      data = team1PitchMapData.current;
    } else if (selectedTeam?.id === "2") {
      data = team2PitchMapData.current;
    }

    const areValuesTrue = checkBoxData
      .filter((item) => item.label !== BallLengthTypes.All)
      .every((item) =>
        selectedBadges.current?.some((badge) => badge.value === item.value)
      );

    if (areValuesTrue) {
      setTeamPitchMapDataFiltered(data);
    } else {
      let filteredData: any = [];

      if (
        selectedBadges.current?.some(
          (badge) => badge.value === BallLengthTypes.Yorker
        )
      ) {
        filteredData = [
          ...filteredData,
          ...data.filter((x) => [1, 2, 3].includes(Number(x.bottomCell))),
        ];
      }
      if (
        selectedBadges.current?.some(
          (badge) => badge.value === BallLengthTypes.Full
        )
      ) {
        filteredData = [
          ...filteredData,
          ...data.filter((x) => [4, 5, 6].includes(Number(x.bottomCell))),
        ];
      }
      if (
        selectedBadges.current?.some(
          (badge) => badge.value === BallLengthTypes.Good
        )
      ) {
        filteredData = [
          ...filteredData,
          ...data.filter((x) => [7, 8, 9].includes(Number(x.bottomCell))),
        ];
      }
      if (
        selectedBadges.current?.some(
          (badge) => badge.value === BallLengthTypes.Short
        )
      ) {
        filteredData = [
          ...filteredData,
          ...data.filter((x) => [10, 11, 12].includes(Number(x.bottomCell))),
        ];
      }
      if (
        selectedBadges.current?.some(
          (badge) => badge.value === BallLengthTypes.VeryShort
        )
      ) {
        filteredData = [
          ...filteredData,
          ...data.filter((x) => [13, 14, 15].includes(Number(x.bottomCell))),
        ];
      }

      setTeamPitchMapDataFiltered(filteredData);
    }
  }, [
    selectedTeam,
    checkBoxData,
    selectedBadges,
    team1PitchMapData,
    team2PitchMapData,
  ]);

  const onSelectTeam = useCallback(
    (team: IdValue) => {
      let newFilteredPlayers: any = {};

      if (selectedTeam?.id === "1") {
        team1Batsman.current =
          selectedBatter.current?.id === ALL ? 0 : selectedBatter.current?.id;
        team1Bowler.current =
          selectedBowler.current?.id === ALL ? 0 : selectedBowler.current?.id;
        team2Batsman.current = 0;
        team2Bowler.current = 0;

        const batsman = inning1BatsmanList?.find(
          (x) => x.playerId == Number(selectedBatter.current?.id)
        );
        if (batsman) {
          newFilteredPlayers["batsman"] = batsman;
        }
        const bowler = inning1BowlersList?.find(
          (x) => x?.playerId == Number(selectedBowler.current?.id)
        );
        if (bowler) {
          newFilteredPlayers["bowler"] = bowler;
        }

        if (!_.isEmpty(filteredPlayers)) {
          filteredPlayers.current = newFilteredPlayers;
        }
      } else if (selectedTeam?.id === "2") {
        team1Batsman.current = 0;
        team1Bowler.current = 0;
        team2Batsman.current =
          selectedBatter.current?.id === ALL ? 0 : selectedBatter.current?.id;
        team2Bowler.current =
          selectedBowler.current?.id === ALL ? 0 : selectedBowler.current?.id;

        const batsman = inning2BatsmanList.find(
          (x) => x.playerId == Number(selectedBatter.current?.id)
        );
        if (batsman) {
          newFilteredPlayers["batsman"] = batsman;
        }
        const bowler = inning2BowlersList.find(
          (x) => x.playerId == Number(selectedBowler.current?.id)
        );
        if (bowler) {
          newFilteredPlayers["bowler"] = bowler;
        }

        if (!_.isEmpty(filteredPlayers)) {
          filteredPlayers.current = newFilteredPlayers;
        }
      } else {
        filteredPlayers.current = {};
        team1Batsman.current = 0;
        team1Bowler.current = 0;
        team2Batsman.current = 0;
        team2Bowler.current = 0;
      }

      showPitchMap();
    },
    [
      team1Bowler,
      team2Bowler,
      selectedTeam,
      team1Batsman,
      team2Batsman,
      selectedBatter,
      selectedBowler,
      filteredPlayers,
      inning1BatsmanList,
      inning2BatsmanList,
      inning1BowlersList,
      inning2BowlersList,
    ]
  );

  const svgContent = `<svg width="300px" height="534px" viewBox="0 0 300 534" version="1.1" xmlns="http://www.w3.org/2000/svg"
          xmlns:xlink="http://www.w3.org/1999/xlink">
          <defs>
            <rect id="path-1" x="-8.55502959e-14" y="0" width="300.003338" height="533.600008"></rect>
          </defs>
          <g id="Page-3" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">
            <g id="Desktop-HD" transform="translate(-720.000000, -306.000000)">
              <g id="Group-8" transform="translate(720.000000, 306.000000)">
                <g id="Group-7-Copy">
                  <mask id="mask-2" fill="white">
                    <use xlink:href="#path-1"></use>
                  </mask>
                  <use id="Mask-Copy-13" fill="#11772D" fill-rule="nonzero" xlink:href="#path-1"></use>
                  <g id="Group-5" mask="url(#mask-2)">
                    <g transform="translate(0.000000, 12.000000)">
                      <g id="Group-6" transform="translate(66.220736, 37.000000)">

                        <text id="Off-side" fill="#FFFFFF" font-family="Muli-Bold, Muli" font-size="11.2000002"
                          font-weight="bold">
                          <tspan x="0" y="15.0000001">${OFF_SIDE}</tspan>
                        </text>
                        <g id="Leg-side" transform="translate(121.601353, 4.000000)" fill="#FFFFFF"
                          font-family="Muli-Bold, Muli" font-size="11.2000002" font-weight="bold">
                          <text>
                            <tspan x="0" y="11">${LEG_SIDE}</tspan>
                          </text>
                        </g>
                      </g>
                      <g id="Group-20-Copy" transform="translate(0.000000, 81.600001)">
                        <g id="Map1">
                          <g id="Group">
                            <g id="Group-5-Copy-19" transform="translate(55.200614, 0.000000)" fill-opacity="0.5">
                              <g id="Group-3" fill="#FFF2E2">
                                <polygon id="Rectangle-4" fill="#FFF2E2"
                                  points="-6.25284564e-14 0 58.0863683 0 61.0038724 36.9200085 6.51474263 36.9200085">
                                </polygon>
                                <polygon id="Rectangle-1" fill="#FFF2E2"
                                  points="6.76986139 37.6000006 61.0038724 37.6000006 63.9583885 75.0126768 12.4598014 75.0126768">
                                </polygon>
                                <polygon id="Rectangle-7" fill="#FFF2E2"
                                  points="12.4598014 75.7955291 63.9583885 75.7955291 68.0007566 115.200002 17.7816731 115.200002">
                                </polygon>
                              </g>
                              <g id="Group-2" transform="translate(116.801300, 0.000000)" fill="#FFF2E2">
                                <polygon id="Rectangle-3" fill="#FFF2E2"
                                  points="6.34617063 0 71.2007922 0 66.640716 36.8231252 4.0000445 36.8231252"></polygon>
                                <polygon id="Rectangle-6" fill="#FFF2E2"
                                  points="4.0000445 37.6000006 66.4243271 37.6000006 61.465351 75.0126768 2.29507282 75.0126768">
                                </polygon>
                                <polygon id="Rectangle-9" fill="#FFF2E2"
                                  points="2.33015548 75.7955291 61.3971001 75.7955291 57.5986743 115.200002 0.672186798 115.200002">
                                </polygon>
                              </g>
                              <g id="Group-4" transform="translate(58.400650, 0.000000)">
                                <polygon id="Rectangle-2" fill="#FFF2E2"
                                  points="0.667317453 0 64.0007121 0 61.5845709 36.9200085 3.50060119 36.9200085">
                                </polygon>
                                <polygon id="Rectangle-5" fill="#FFF2E2"
                                  points="3.50060119 37.6000006 61.5845709 37.6000006 59.8728455 75.0126768 6.22569421 75.0126768">
                                </polygon>
                                <polygon id="Rectangle-8" fill="#FFF2E2"
                                  points="6.3524402 75.7955291 59.8728455 75.7955291 58.4006498 115.200002 10.2526777 115.200002">
                                </polygon>
                              </g>
                            </g>
                            <g id="Group-29" transform="translate(0.000000, 117.600002)">
                              <polygon id="Rectangle" fill="#EAFFE6"
                                points="24.1373004 171.308196 104.938002 171.308196 96.6481855 249.696004 4.9731003e-14 249.696004 5.45418672e-14 239.631944">
                              </polygon>
                              <polygon id="Rectangle" fill="#FFF9C6"
                                points="44.8004985 104.01268 113.23358 104.01268 105.157102 170.472003 24.8002759 170.348555">
                              </polygon>
                              <polygon id="Path-6" fill="#FFF9C6"
                                points="113.93541 104.01268 105.932964 170.472003 193.038268 170.348555 185.163944 104.01268">
                              </polygon>
                              <polygon id="Path-7" fill="#EAFFE6"
                                points="105.701791 171.308196 193.184307 171.308196 204.326759 249.696004 97.5337795 249.696004">
                              </polygon>
                              <polygon id="Path-8" fill="#FFF9C6"
                                points="185.717055 104.01268 257.526919 104.01268 279.245851 170.472003 193.98601 170.456003">
                              </polygon>
                              <polygon id="Path-24" fill="#B2F0FF"
                                points="-3.97908359e-14 250.512004 96.6481855 250.512004 89.4343255 322.400005 -3.97908359e-14 322.400005">
                              </polygon>
                              <polygon id="Path-24-Copy" fill="#B2F0FF"
                                points="97.5337795 250.512004 204.326759 250.512004 214.61128 322.400005 90.2834717 322.400005">
                              </polygon>
                              <polygon id="Path-24-Copy-2" fill="#B2F0FF"
                                points="205.461447 250.512004 300.003338 249.696004 300.003338 322.400005 215.714411 322.400005">
                              </polygon>
                              <polygon id="Path-9" fill="#EAFFE6"
                                points="194.129934 171.308196 279.50374 171.308196 300.003338 231.190197 300.003338 248.863605 205.432655 249.696004">
                              </polygon>
                              <polygon id="Path-25" fill="#DCCAB6"
                                points="172.6741 -3.71073844e-13 177.193514 35.535975 239.995794 35.535975 229.547366 3.71073844e-13">
                              </polygon>
                              <polygon id="Path-25-Copy" fill="#DCCAB6"
                                points="124.390051 -3.71073844e-13 120.540918 35.535975 176.367701 35.535975 172.031531 -3.71073844e-13">
                              </polygon>
                              <polygon id="Path-25-Copy-2" fill="#DCCAB6"
                                points="73.6430183 -3.71073844e-13 63.2130853 35.535975 119.943283 35.535975 123.853942 -3.71073844e-13">
                              </polygon>
                              <polygon id="Path-3" fill="#FAE3FF"
                                points="63.2130853 35.9944854 119.813286 35.9944854 113.295567 103.212509 44.8004985 103.212509">
                              </polygon>
                              <polygon id="Path-2" fill="#FAE3FF"
                                points="120.540918 35.9944854 176.367701 35.9944854 185.023356 103.212509 113.93541 103.212509">
                              </polygon>
                              <polygon id="Path-4" fill="#FAE3FF"
                                points="177.184229 35.9944854 239.995794 35.9944854 257.526919 103.212509 185.717055 103.212509">
                              </polygon>
                            </g>
                            <path
                              d="M141.197803,82.4000012 L153.601709,82.4000012 L153.601709,116.031197 M147.399756,83.4926025 C147.399756,105.184999 147.399756,116.031197 147.399756,116.031197 M140.401562,82.4000012 L140.401562,116.031197"
                              id="Combined-Shape" stroke="#FFF341" stroke-width="2.24000003" stroke-linecap="square">
                            </path>
                            <g id="Group-40" transform="translate(2.400027, 111.200002)" fill="#FFFFFF"
                              font-family="Muli-ExtraBold, Muli" font-size="8.00000012" font-weight="600">
                              <text id="STUMPS">
                                <tspan x="28.0003115" y="8">${STUMPS}</tspan>
                              </text>
                              <text id="2M">
                                <tspan x="43.2004806" y="44.0000005">${TWO_M}</tspan>
                              </text>
                              <text id="6M">
                                <tspan x="24.8002759" y="112.000002">${SIX_M}</tspan>
                              </text>
                              <text id="8M">
                                <tspan x="7.20008011" y="178.400003">${EIGHT_M}</tspan>
                              </text>
                              <text id="HALF-WAY">
                                <tspan x="0" y="268.000004">${HALF_WAY}</tspan>
                              </text>
                            </g>
                            <text id="FULL" opacity="0.900000036" font-family="Muli-ExtraBold, Muli"
                              font-size="8.00000012" font-weight="600" fill="#003670">
                              <tspan x="203.202261" y="189.600003">${FULL}</tspan>
                            </text>
                            <text id="GOOD" opacity="0.900000036" font-family="Muli-ExtraBold, Muli"
                              font-size="8.00000012" font-weight="600" fill="#003670">
                              <tspan x="212.802368" y="256.800004">${GOOD}</tspan>
                            </text>
                            <text id="SHORT" opacity="0.900000036" font-family="Muli-ExtraBold, Muli"
                              font-size="8.00000012" font-weight="600" fill="#003670">
                              <tspan x="224.802501" y="329.600005">${SHORT}</tspan>
                            </text>
                            <text id="VERY-SHORT" opacity="0.900000036" font-family="Muli-ExtraBold, Muli"
                              font-size="8.00000012" font-weight="600" fill="#003670">
                              <tspan x="235.202617" y="406.400006">${VERY_SHORT}</tspan>
                            </text>
                            <path
                              d="M101.801377,96.8000014 L96.4274581,140.566573 M195.880979,96.8000014 L202.936012,140.702719 M68.0007566,141.600002 L235.202617,141.600002 M74.4008278,116.800002 L228.002537,116.800002"
                              id="Combined-Shape" stroke="#FFFFFF" stroke-width="3.20000005" opacity="0.900000036"
                              stroke-linecap="square"></path>
                          </g>
                          <text id="YORKER" opacity="0.900000036" font-family="Muli-ExtraBold, Muli"
                            font-size="8.00000012" font-weight="600" fill="#003670">
                            <tspan x="194.402163" y="151.200002">${YORKER}</tspan>
                          </text>
                        </g>
                      </g>
                      <g id="Group-16" opacity="0.25" transform="translate(66.400739, 0.000000)">
                        <image id="cc_v_wht-(4)" x="44.5204953" y="7.56000011" width="111.553241" height="11.9280002"
                          xlink:href="data:image/png;base64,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">
                        </image>
                        <image id="cc_v_wht-(4)-copy" x="0" y="0" width="31.0803458" height="27.0480004"
                          xlink:href="data:image/png;base64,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">
                        </image>
                      </g>
                    </g>
                  </g>
                </g>
                ${
                  teamPitchMapDataFiltered
                    ? teamPitchMapDataFiltered
                        ?.map(
                          (pitch) => `
                        <g>
                          <circle cx="${pitch.px1}" cy="${pitch.py1}" r="4" stroke="gray" stroke-width="3" fill="gray" />
                          <circle cx="${pitch.px2}" cy="${pitch.py2}" r="4" stroke="red" stroke-width="3" fill="red" />
                          <line x1="${pitch.px1}" y1="${pitch.py1}" x2="${pitch.px2}" y2="${pitch.py2}" stroke="${pitch.lineColor}" stroke-width="5" opacity="0.8" stroke-linecap="round" stroke-linejoin="round" />
                          <line x1="${pitch.px1}" y1="${pitch.py1}" x2="${pitch.ps1}" y2="${pitch.ps2}" stroke="${pitch.lineColor}" stroke-width="5" opacity="0.8" stroke-linecap="round" stroke-linejoin="round" />
                        </g>
                      `
                        )
                        .join("")
                    : ""
                }
              </g>
            </g>
          </g>
        </svg>`;

  const htmlContent = `
  <!DOCTYPE html>
  <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; height: 100vh; }
        text { font-family: Arial, sans-serif; font-size: 14px; }
      </style>
    </head>
    <body>
     ${svgContent}
    </body>
  </html>
  `;

  return (
    <VStack>
      <ConditionalRender
        condition={
          team1PitchMapData?.current?.length > 0 ||
          team2PitchMapData?.current?.length > 0
        }
        ifTrue={
          <AnalyticsHeader
            title={t("PITCH_MAP")}
            enableShare={false}
            enableFilter={true}
            getSelectedTeam={onSelectTeam}
            onTeamChange={(team) => {
              selectedBatter.current = { id: ALL, value: ALL };
              selectedBowler.current = { id: ALL, value: ALL };
              setSelectedTeam(team);
            }}
            batterData={getBattingPlayersList({
              matchInfo,
              selectedTeam,
            })}
            bowlerData={getBowlingPlayersList({ matchInfo, selectedTeam })}
            getSelectedBatter={(batter) => {
              selectedBatter.current = batter;
            }}
            getSelectedBowler={(bowler) => {
              selectedBowler.current = bowler;
            }}
            selectedBatterData={selectedBatter.current}
            selectedBowlerData={selectedBowler.current}
          >
            <VStack flex={1} alignItems="center" justifyContent="center">
              <HStack
                mt={selectedTeam?.id !== "both" ? 12 : 0}
                gap={16}
                alignItems="center"
                flexWrap="wrap"
              >
                {selectedTeam?.id !== "both" && (
                  <HStack gap={10} alignItems="center">
                    {Platform.OS === "web" ? (
                      <Image
                        source={{
                          uri: DEFAULT_PROFILE,
                        }}
                        style={{ height: 26, width: 26, borderRadius: 38 }}
                      />
                    ) : (
                      <FastImage
                        source={{
                          uri: DEFAULT_PROFILE,
                        }}
                        style={{ height: 26, width: 26, borderRadius: 38 }}
                      />
                    )}

                    <Text variant="textSemiBoldMedium">
                      {selectedTeam?.value}
                    </Text>
                  </HStack>
                )}

                {selectedBatter?.current?.value !== ALL && (
                  <HStack gap={10} alignItems="center">
                    <Image
                      w={16}
                      h={16}
                      alt=""
                      source={require("../../../assets/icons/bat.png")}
                    />
                    <Text variant="textSemiBoldMedium">
                      {selectedBatter?.current?.value}
                    </Text>
                  </HStack>
                )}

                {selectedBowler?.current?.value !== ALL && (
                  <HStack gap={10} alignItems="center">
                    <Image
                      w={16}
                      h={16}
                      alt=""
                      source={require("../../../assets/icons/ball.png")}
                    />
                    <Text variant="textSemiBoldMedium">
                      {selectedBowler?.current?.value}
                    </Text>
                  </HStack>
                )}
              </HStack>

              <ScoreCardBadges
                data={checkBoxData}
                selectedBadges={selectedBadges.current}
                onClickAll={(value) => {
                  showPitchMap();
                  handleFilterAll(value);
                }}
                setSelectedBadges={({ value }) => {
                  selectedBadges.current = value;

                  showPitchMap();
                  handleFilterChange();
                }}
              />

              {Platform.OS === "web" ? (
                <div dangerouslySetInnerHTML={{ __html: svgContent }} />
              ) : (
                <WebView
                  originWhitelist={["*"]}
                  source={{ html: htmlContent }}
                  style={styles.webview}
                  scrollEnabled={false}
                  javaScriptEnabled
                  domStorageEnabled
                />
              )}

              {memorizedTeamPitchMapDataFiltered?.length === 0 && (
                <Text my={14} variant="textSemiBoldMedium">
                  {t("GRAPHS_ARE_EMPTY")}
                </Text>
              )}
            </VStack>
          </AnalyticsHeader>
        }
        ifFalse={<></>}
      />
    </VStack>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, width, height: 500 },
  webview: { width, height: 500, backgroundColor: "transparent" },
});
