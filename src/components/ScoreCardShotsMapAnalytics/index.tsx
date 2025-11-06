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
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import { ScoreCardShotsMapDirections } from "../../../assets/svgs/ScoreCardShortsMapDirections";
import { CheckBoxItem } from "../../interfaces/ScoreCardInterface";
import { IdValue } from "../../interfaces/ScoringInterface";
import { objectToArray } from "../../screens/ScoreCardLiveScreen/ScoreCard.helpers";
import { getBallByBall, getMatchInfo } from "../../store/selector";
import { DEFAULT_PROFILE } from "../../utils/constants";
import { ALL } from "../../utils/strings";
import { AnalyticsHeader } from "../AnalyticsHeader";
import { ConditionalRender } from "../ConditionalRender";
import { ScoreCardBadges } from "../ScoreCardBadges";
import {
  BallLengthTypes,
  getBattingPlayersList,
} from "../ScoreCardPitchMapAnalytics/ScoreCardPitchMapAnalytics.helpers";
import { BallTypes } from "./ScoreCardShotsMapAnalytics.helpers";

const checkBoxData: CheckBoxItem[] = [
  { id: 1, label: BallTypes.All, value: BallTypes.All },
  { id: 2, label: BallTypes.Dot, value: BallTypes.Dot },
  { id: 3, label: BallTypes.Runs, value: BallTypes.Runs },
  { id: 4, label: BallTypes.Boundary, value: BallTypes.Boundary },
];

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const ScoreCardShotsMapAnalytics = () => {
  const matchInfo = useSelector(getMatchInfo);
  const ballByBall = useSelector(getBallByBall);

  let team1PitchMapData = useRef([]);
  let team2PitchMapData = useRef([]);
  const filteredPlayers = useRef({});
  // let team1strikeRates = {
  //   yorkerRuns: 0,
  //   yorkerBalls: 0,
  //   inFullRuns: 0,
  //   inFullBalls: 0,
  //   inGoodRuns: 0,
  //   inGoodBalls: 0,
  //   inShortRuns: 0,
  //   inShortBalls: 0,
  //   directShotBalls: 0,
  //   directShotRuns: 0,
  //   veryShortRuns: 0,
  //   veryShortBalls: 0,
  //   dotBallsCount: 0,
  //   boundariesCount: 0,
  //   runsCount: 0,
  //   yorkerStrikeRate: 0,
  //   fullStrikeRate: 0,
  //   goodStrikeRate: 0,
  //   shortStrikeRate: 0,
  //   veryShortStrikeRate: 0,
  //   directShotStrikeRate: 0,
  // };
  // let team2strikeRates = {
  //   yorkerRuns: 0,
  //   yorkerBalls: 0,
  //   inFullRuns: 0,
  //   inFullBalls: 0,
  //   inGoodRuns: 0,
  //   inGoodBalls: 0,
  //   inShortRuns: 0,
  //   inShortBalls: 0,
  //   directShotBalls: 0,
  //   directShotRuns: 0,
  //   veryShortRuns: 0,
  //   veryShortBalls: 0,
  //   dotBallsCount: 0,
  //   boundariesCount: 0,
  //   runsCount: 0,
  //   yorkerStrikeRate: 0,
  //   fullStrikeRate: 0,
  //   goodStrikeRate: 0,
  //   shortStrikeRate: 0,
  //   veryShortStrikeRate: 0,
  //   directShotStrikeRate: 0,
  // };

  const team1strikeRates = useRef({
    yorkerRuns: 0,
    yorkerBalls: 0,
    inFullRuns: 0,
    inFullBalls: 0,
    inGoodRuns: 0,
    inGoodBalls: 0,
    inShortRuns: 0,
    inShortBalls: 0,
    directShotBalls: 0,
    directShotRuns: 0,
    veryShortRuns: 0,
    veryShortBalls: 0,
    dotBallsCount: 0,
    boundariesCount: 0,
    runsCount: 0,
    yorkerStrikeRate: 0,
    fullStrikeRate: 0,
    goodStrikeRate: 0,
    shortStrikeRate: 0,
    veryShortStrikeRate: 0,
    directShotStrikeRate: 0,
  });
  const team2strikeRates = useRef({
    yorkerRuns: 0,
    yorkerBalls: 0,
    inFullRuns: 0,
    inFullBalls: 0,
    inGoodRuns: 0,
    inGoodBalls: 0,
    inShortRuns: 0,
    inShortBalls: 0,
    directShotBalls: 0,
    directShotRuns: 0,
    veryShortRuns: 0,
    veryShortBalls: 0,
    dotBallsCount: 0,
    boundariesCount: 0,
    runsCount: 0,
    yorkerStrikeRate: 0,
    fullStrikeRate: 0,
    goodStrikeRate: 0,
    shortStrikeRate: 0,
    veryShortStrikeRate: 0,
    directShotStrikeRate: 0,
  });

  const [teamStrikeRates, setTeamStrikeRates] = useState({
    yorkerRuns: 0,
    yorkerBalls: 0,
    inFullRuns: 0,
    inFullBalls: 0,
    inGoodRuns: 0,
    inGoodBalls: 0,
    inShortRuns: 0,
    inShortBalls: 0,
    directShotBalls: 0,
    directShotRuns: 0,
    veryShortRuns: 0,
    veryShortBalls: 0,
    dotBallsCount: 0,
    boundariesCount: 0,
    runsCount: 0,
    yorkerStrikeRate: 0,
    fullStrikeRate: 0,
    goodStrikeRate: 0,
    shortStrikeRate: 0,
    veryShortStrikeRate: 0,
    directShotStrikeRate: 0,
  });
  const [inning1BatsmanList, setInning1BatsmanList] = useState<any>([]);
  const [inning2BatsmanList, setInning2BatsmanList] = useState<any>([]);
  const [teamShotsMapDataFiltered, setTeamShotsMapDataFiltered] = useState([]);
  const selectedBatter = useRef<IdValue | undefined>({ id: ALL, value: ALL });
  const [selectedTeam, setSelectedTeam] = useState<IdValue>({
    id: "both",
    value: "both",
  });

  const team1Batsman = useRef<any>(0);
  const team2Batsman = useRef<any>(0);
  const selectedBadges = useRef<CheckBoxItem[]>(checkBoxData);

  const memorizedTeamStrikeRates = useMemo(
    () => teamStrikeRates,
    [teamStrikeRates]
  );

  const memorizedTeamShotsMapDataFiltered = useMemo(
    () => teamShotsMapDataFiltered,
    [teamShotsMapDataFiltered]
  );

  useEffect(() => {
    if (!!ballByBall) {
      showShotsMap();
    }
  }, [ballByBall]);

  const getInningBalls = useCallback(
    (inningNumber: number) => {
      let tempOversMap = [];
      let tempInningBalls: any = [];

      if (inningNumber == 1) {
        tempOversMap = objectToArray(ballByBall?.innings1Balls?.oversMap ?? {});
      } else if (inningNumber == 2) {
        tempOversMap = objectToArray(ballByBall?.innings2Balls?.oversMap ?? {});
      }
      for (const over of tempOversMap) {
        let tempBalls = objectToArray(over?.balls ?? {});

        for (let i = 0; i < tempBalls?.length; i++) {
          tempInningBalls.push(tempBalls[i]);
        }
      }

      return tempInningBalls;
    },
    [ballByBall]
  );

  const checkPlayerExists = useCallback((player, playerList): boolean => {
    for (let i = 0; i < playerList?.length; i++) {
      if (player == playerList[i]?.playerId) {
        return true;
      }
    }
    return false;
  }, []);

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

  const getBatsmanStats = useCallback((balls, batsmanList): any[] => {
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

  const showShotsMap = useCallback(() => {
    let inning1Balls = getInningBalls(1);
    let inning2Balls = getInningBalls(2);

    if (inning1Balls && inning1Balls.length > 0) {
      let tempInning1BatsmanList = getBatsmanList(inning1Balls);
      setInning1BatsmanList(
        getBatsmanStats(inning1Balls, tempInning1BatsmanList)
      );

      let tempInningBalls = getPlayerBalls(inning1Balls, team1Batsman.current);
      if (tempInningBalls) {
        team1PitchMapData.current = getShotsMapData(tempInningBalls, 1);
      }

      team1strikeRates.current.yorkerStrikeRate = formulaSR(
        team1strikeRates.current.yorkerRuns,
        team1strikeRates.current.yorkerBalls,
        2
      );
      team1strikeRates.current.fullStrikeRate = formulaSR(
        team1strikeRates.current.inFullRuns,
        team1strikeRates.current.inFullBalls,
        2
      );
      team1strikeRates.current.goodStrikeRate = formulaSR(
        team1strikeRates.current.inGoodRuns,
        team1strikeRates.current.inGoodBalls,
        2
      );
      team1strikeRates.current.shortStrikeRate = formulaSR(
        team1strikeRates.current.inShortRuns,
        team1strikeRates.current.inShortBalls,
        2
      );
      team1strikeRates.current.veryShortStrikeRate = formulaSR(
        team1strikeRates.current.veryShortRuns,
        team1strikeRates.current.veryShortBalls,
        2
      );
      team1strikeRates.current.directShotStrikeRate = formulaSR(
        team1strikeRates.current.directShotRuns,
        team1strikeRates.current.directShotBalls,
        2
      );
    }

    if (inning2Balls && inning2Balls?.length > 0) {
      let tempInning2BatsmanList = getBatsmanList(inning2Balls);
      setInning2BatsmanList(
        getBatsmanStats(inning2Balls, tempInning2BatsmanList)
      );

      let tempInningBalls = getPlayerBalls(inning2Balls, team2Batsman);

      if (tempInningBalls) {
        team2PitchMapData.current = getShotsMapData(tempInningBalls, 2);
      }

      team2strikeRates.current.yorkerStrikeRate = formulaSR(
        team2strikeRates.current.yorkerRuns,
        team2strikeRates.current.yorkerBalls,
        2
      );
      team2strikeRates.current.fullStrikeRate = formulaSR(
        team2strikeRates.current.inFullRuns,
        team2strikeRates.current.inFullBalls,
        2
      );
      team2strikeRates.current.goodStrikeRate = formulaSR(
        team2strikeRates.current.inGoodRuns,
        team2strikeRates.current.inGoodBalls,
        2
      );
      team2strikeRates.current.shortStrikeRate = formulaSR(
        team2strikeRates.current.inShortRuns,
        team2strikeRates.current.inShortBalls,
        2
      );
      team2strikeRates.current.veryShortStrikeRate = formulaSR(
        team2strikeRates.current.veryShortRuns,
        team2strikeRates.current.veryShortBalls,
        2
      );
      team2strikeRates.current.directShotStrikeRate = formulaSR(
        team2strikeRates.current.directShotRuns,
        team2strikeRates.current.directShotBalls,
        2
      );
    }

    if (selectedTeam?.id === "both") {
      Object.keys(team1strikeRates.current).forEach((key) => {
        if (team2strikeRates.current.hasOwnProperty(key)) {
          setTeamStrikeRates((prev) => ({
            ...prev,
            [key]:
              team1strikeRates.current[key] + team2strikeRates.current[key],
          }));
        }
      });

      setTeamShotsMapDataFiltered([
        ...team1PitchMapData.current,
        ...team2PitchMapData.current,
      ]);
    } else if (selectedTeam?.id === "1") {
      setTeamShotsMapDataFiltered([...team1PitchMapData.current]);
      setTeamStrikeRates(team1strikeRates.current);
    } else if (selectedTeam?.id === "2") {
      setTeamShotsMapDataFiltered([...team2PitchMapData.current]);
      setTeamStrikeRates(team2strikeRates.current);
    }
  }, [
    team1Batsman,
    team2Batsman,
    selectedTeam,
    team1strikeRates,
    team2strikeRates,
    team1PitchMapData,
    team2PitchMapData,
  ]);

  const getPlayerBalls = useCallback((inningBalls, batsman) => {
    let tempData = [];
    if (inningBalls && inningBalls?.length > 0) {
      for (let i = 0; i < inningBalls?.length; i++) {
        let tempPitchMap = inningBalls[i]?.pitchMap;
        if (tempPitchMap && tempPitchMap?.indexOf("-") > 0) {
          if (batsman == 0) {
            tempData.push(inningBalls[i]);
          } else if (batsman == inningBalls[i].striker) {
            tempData.push(inningBalls[i]);
          }
        }
      }
    }
    return tempData;
  }, []);

  const getShotsMapData = useCallback(
    (ballsData, inning) => {
      let pitchMapData = [];
      if (inning == 1)
        team1strikeRates.current = {
          yorkerRuns: 0,
          yorkerBalls: 0,
          inFullRuns: 0,
          inFullBalls: 0,
          inGoodRuns: 0,
          inGoodBalls: 0,
          inShortRuns: 0,
          inShortBalls: 0,
          directShotBalls: 0,
          directShotRuns: 0,
          veryShortRuns: 0,
          veryShortBalls: 0,
          dotBallsCount: 0,
          boundariesCount: 0,
          runsCount: 0,
          yorkerStrikeRate: 0,
          fullStrikeRate: 0,
          goodStrikeRate: 0,
          shortStrikeRate: 0,
          veryShortStrikeRate: 0,
          directShotStrikeRate: 0,
        };
      if (inning == 2)
        team2strikeRates.current = {
          yorkerRuns: 0,
          yorkerBalls: 0,
          inFullRuns: 0,
          inFullBalls: 0,
          inGoodRuns: 0,
          inGoodBalls: 0,
          inShortRuns: 0,
          inShortBalls: 0,
          directShotBalls: 0,
          directShotRuns: 0,
          veryShortRuns: 0,
          veryShortBalls: 0,
          dotBallsCount: 0,
          boundariesCount: 0,
          runsCount: 0,
          yorkerStrikeRate: 0,
          fullStrikeRate: 0,
          goodStrikeRate: 0,
          shortStrikeRate: 0,
          veryShortStrikeRate: 0,
          directShotStrikeRate: 0,
        };

      for (let i = 0; i < ballsData?.length; i++) {
        let tempArr = ballsData[i]?.pitchMap.split("-");
        let line1Arr = tempArr[2]?.split(";");
        let line2Arr = tempArr[3]?.split(";");
        let tempColor =
          "#" +
          (0x1000000 + Math.random() * 0xffffff).toString(16).substr(1, 6);
        let ps1 = 200,
          ps2 = 680;
        let ballColor;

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

        if (ballsData[i].runs == 0) {
          ballColor = "#D73F49";
          if (inning == 1) team1strikeRates.current.dotBallsCount += 1;
          else team2strikeRates.current.dotBallsCount += 1;
        } else if (ballsData[i].runs == 4) {
          ballColor = "#FFDB54";
          if (inning == 1) team1strikeRates.current.boundariesCount += 1;
          else team2strikeRates.current.boundariesCount += 1;
        } else if (ballsData[i].runs == 6) {
          ballColor = "#FFDB54";
          if (inning == 1) team1strikeRates.current.boundariesCount += 1;
          else team2strikeRates.current.boundariesCount += 1;
        } else if (ballsData[i].runs > 0) {
          ballColor = "#485C92";
          if (inning == 1) team1strikeRates.current.runsCount += 1;
          else team2strikeRates.current.runsCount += 1;
        }

        if (tempArr[1] <= 3) {
          if (inning == 1) {
            team1strikeRates.current.yorkerBalls += 1;
            team1strikeRates.current.yorkerRuns += ballsData[i].runs;
          } else {
            team2strikeRates.current.yorkerBalls += 1;
            team2strikeRates.current.yorkerRuns += ballsData[i].runs;
          }
        } else if (tempArr[1] <= 6) {
          if (inning == 1) {
            team1strikeRates.current.inFullBalls += 1;
            team1strikeRates.current.inFullRuns += ballsData[i].runs;
          } else {
            team2strikeRates.current.inFullBalls += 1;
            team2strikeRates.current.inFullRuns += ballsData[i].runs;
          }
        } else if (tempArr[1] <= 9) {
          if (inning == 1) {
            team1strikeRates.current.inGoodBalls += 1;
            team1strikeRates.current.inGoodRuns += ballsData[i].runs;
          } else {
            team2strikeRates.current.inGoodBalls += 1;
            team2strikeRates.current.inGoodRuns += ballsData[i].runs;
          }
        } else if (tempArr[1] <= 12) {
          if (inning == 1) {
            team1strikeRates.current.inShortBalls += 1;
            team1strikeRates.current.inShortRuns += ballsData[i].runs;
          } else {
            team2strikeRates.current.inShortBalls += 1;
            team2strikeRates.current.inShortRuns += ballsData[i].runs;
          }
        } else if (tempArr[1] <= 15) {
          if (inning == 1) {
            team1strikeRates.current.veryShortBalls += 1;
            team1strikeRates.current.veryShortRuns += ballsData[i].runs;
          } else {
            team2strikeRates.current.veryShortBalls += 1;
            team2strikeRates.current.veryShortRuns += ballsData[i].runs;
          }
        } else {
          if (inning == 1) {
            team1strikeRates.current.directShotBalls += 1;
            team1strikeRates.current.directShotRuns += ballsData[i].runs;
          } else {
            team2strikeRates.current.directShotBalls += 1;
            team2strikeRates.current.directShotRuns += ballsData[i].runs;
          }
        }

        if (selectedTeam?.id === "both") {
          setTeamStrikeRates({
            yorkerRuns: 0,
            yorkerBalls: 0,
            inFullRuns: 0,
            inFullBalls: 0,
            inGoodRuns: 0,
            inGoodBalls: 0,
            inShortRuns: 0,
            inShortBalls: 0,
            directShotBalls: 0,
            directShotRuns: 0,
            veryShortRuns: 0,
            veryShortBalls: 0,
            dotBallsCount: 0,
            boundariesCount: 0,
            runsCount: 0,
            yorkerStrikeRate: 0,
            fullStrikeRate: 0,
            goodStrikeRate: 0,
            shortStrikeRate: 0,
            veryShortStrikeRate: 0,
            directShotStrikeRate: 0,
          });

          Object.keys(team1strikeRates.current).forEach((key) => {
            if (team2strikeRates.current.hasOwnProperty(key)) {
              setTeamStrikeRates((prev) => ({
                ...prev,
                [key]:
                  team1strikeRates.current[key] + team2strikeRates.current[key],
              }));
            }
          });
        } else if (selectedTeam?.id === "1") {
          setTeamStrikeRates(team1strikeRates.current);
        } else if (selectedTeam?.id === "2") {
          setTeamStrikeRates(team2strikeRates.current);
        }

        pitchMapData.push({
          ps1: ps1,
          ps2: ps2,
          px1: line1Arr[0],
          py1: line1Arr[1],
          px2: line2Arr[0],
          py2: line2Arr[1],
          lineColor: tempColor,
          // ballType: ballsData[i].ballType,
          ballColor: ballColor,
          runs: ballsData[i].runs,
        });
      }

      return pitchMapData;
    },
    [selectedTeam, team1strikeRates, team2strikeRates]
  );

  const formulaSR = useCallback((runsScored, ballsFaced, roundOff?): any => {
    let value: any;
    if (runsScored == 0) {
      if (roundOff == 0) return "0";
      else return "0.00";
    } else {
      value = (runsScored / ballsFaced) * 100;
      value = value?.toFixed(roundOff);
      return value;
    }
  }, []);

  const handleFilterAll = useCallback(
    (isChecked: boolean) => {
      if (isChecked) {
        if (selectedTeam?.id === "both") {
          setTeamShotsMapDataFiltered([
            ...team1PitchMapData.current,
            ...team2PitchMapData.current,
          ]);
        } else if (selectedTeam?.id === "1") {
          setTeamShotsMapDataFiltered(team1PitchMapData.current);
        } else if (selectedTeam?.id === "2") {
          setTeamShotsMapDataFiltered(team2PitchMapData.current);
        }
      } else {
        setTeamShotsMapDataFiltered([]);
      }
    },
    [selectedTeam, team1PitchMapData, team2PitchMapData]
  );

  const handleFilterChange = useCallback(() => {
    let data: any = [];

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
        selectedBadges.current?.some((badge) => badge?.value === item?.value)
      );

    if (areValuesTrue) {
      setTeamShotsMapDataFiltered(data);
    } else {
      let filteredData: any = [];

      if (
        selectedBadges.current?.some((badge) => badge?.value === BallTypes.Dot)
      ) {
        filteredData = data.filter((x) => x.runs == 0);
      }
      if (
        selectedBadges.current?.some((badge) => badge?.value === BallTypes.Runs)
      ) {
        filteredData = [
          ...filteredData,
          ...data.filter((x) => x.runs != 0 && x.runs != 4 && x.runs != 6),
        ];
      }
      if (
        selectedBadges.current?.some(
          (badge) => badge?.value === BallTypes.Boundary
        )
      ) {
        filteredData = [
          ...filteredData,
          ...data.filter((x) => x.runs == 4 || x.runs == 6),
        ];
      }

      setTeamShotsMapDataFiltered(filteredData);
    }
  }, [selectedTeam, selectedBadges, team1PitchMapData, team2PitchMapData]);

  const onSelectTeam = useCallback(
    (team: IdValue) => {
      selectedBadges.current = checkBoxData;
      handleFilterAll(true);

      let newFilteredPlayers: any = {};

      if (selectedTeam?.id === "1") {
        team1Batsman.current =
          selectedBatter.current?.id === ALL ? 0 : selectedBatter.current?.id;
        team2Batsman.current = 0;

        const batsman = inning1BatsmanList?.find(
          (x) => x.playerId == Number(selectedBatter.current?.id)
        );
        if (batsman) {
          newFilteredPlayers["batsman"] = batsman;
        }

        if (!_.isEmpty(filteredPlayers)) {
          filteredPlayers.current = newFilteredPlayers;
        }
      } else if (selectedTeam?.id === "2") {
        team1Batsman.current = 0;
        team2Batsman.current =
          selectedBatter.current?.id === ALL ? 0 : selectedBatter.current?.id;

        const batsman = inning2BatsmanList.find(
          (x) => x.playerId == Number(selectedBatter.current?.id)
        );
        if (batsman) {
          newFilteredPlayers["batsman"] = batsman;
        }

        if (!_.isEmpty(filteredPlayers)) {
          filteredPlayers.current = newFilteredPlayers;
        }
      } else {
        filteredPlayers.current = {};
        team1Batsman.current = 0;
        team2Batsman.current = 0;
      }

      showShotsMap();
    },
    [
      selectedTeam,
      team1Batsman,
      team2Batsman,
      selectedBadges,
      selectedBatter,
      filteredPlayers,
      inning1BatsmanList,
      inning2BatsmanList,
    ]
  );

  return (
    <VStack>
      <ConditionalRender
        condition={
          team1PitchMapData?.current?.length > 0 ||
          team2PitchMapData?.current?.length > 0
        }
        ifTrue={
          <AnalyticsHeader
            title={t("SHOTS_MAP")}
            enableShare={false}
            enableFilter={true}
            getSelectedTeam={onSelectTeam}
            onTeamChange={setSelectedTeam}
            batterData={getBattingPlayersList({
              matchInfo,
              selectedTeam,
            })}
            getSelectedBatter={(batter) => {
              selectedBatter.current = batter;
            }}
            selectedBatterData={selectedBatter.current}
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
                        source={{ uri: DEFAULT_PROFILE }}
                        style={{ height: 26, width: 26, borderRadius: 38 }}
                      />
                    ) : (
                      <FastImage
                        source={{ uri: DEFAULT_PROFILE }}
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
              </HStack>

              <ScoreCardBadges
                data={checkBoxData}
                selectedBadges={selectedBadges.current}
                onClickAll={(value) => {
                  if (!!ballByBall) {
                    showShotsMap();
                  }

                  handleFilterAll(value);
                }}
                setSelectedBadges={({ value }) => {
                  selectedBadges.current = value;

                  if (!!ballByBall) {
                    showShotsMap();
                  }

                  handleFilterChange();
                }}
              />

              <ScoreCardShotsMapDirections
                teamStrikeRates={memorizedTeamStrikeRates}
                teamShotsMapDataFiltered={memorizedTeamShotsMapDataFiltered}
              />
            </VStack>
          </AnalyticsHeader>
        }
        ifFalse={<></>}
      />
    </VStack>
  );
};

export const formatData = (value: string) => {
  // Remove any additional decimals beyond the first
  let cleanedValue = value?.replace(/(\.\d{2})\..*/, "$1");

  // Convert to a number and format to one decimal with two digits
  let formattedValue = parseFloat(cleanedValue).toFixed(2);

  return formattedValue;
};
