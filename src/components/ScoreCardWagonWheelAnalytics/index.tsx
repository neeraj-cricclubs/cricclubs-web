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
import { ScoreCardWagonWheel } from "../../../assets/svgs/ScoreCardWagonWheel";
import { CheckBoxItem } from "../../interfaces/ScoreCardInterface";
import { IdValue } from "../../interfaces/ScoringInterface";
import { objectToArray } from "../../screens/ScoreCardLiveScreen/ScoreCard.helpers";
import { getBallByBall, getMatchInfo } from "../../store/selector";
import { newDesignColors } from "../../styles/colors";
import { DEFAULT_PROFILE } from "../../utils/constants";
import { ALL } from "../../utils/strings";
import { AnalyticsHeader } from "../AnalyticsHeader";
import { ConditionalRender } from "../ConditionalRender";
import { ScoreCardBadges } from "../ScoreCardBadges";
import {
  BallLengthTypes,
  getBattingPlayersList,
  getBowlingPlayersList,
} from "../ScoreCardPitchMapAnalytics/ScoreCardPitchMapAnalytics.helpers";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const checkBoxData: CheckBoxItem[] = [
  {
    id: 1,
    label: BallLengthTypes.All,
    value: BallLengthTypes.All,
    color: newDesignColors.primaryColor,
  },
  { id: 0, label: 0, value: 0, color: "#e0720a" },
  { id: 1, label: 1, value: 1, color: "#bce7fc" },
  { id: 2, label: 2, value: 2, color: "#d47df7" },
  { id: 3, label: 3, value: 3, color: "#8B8000" },
  { id: 4, label: 4, value: 4, color: "#272beb" },
  { id: 5, label: 6, value: 6, color: "#bb0505" },
];

export const ScoreCardWagonWheelAnalytics = () => {
  const matchInfo = useSelector(getMatchInfo);
  const ballByBall = useSelector(getBallByBall);

  const [selectedTeam, setSelectedTeam] = useState<IdValue>({
    id: "both",
    value: "both",
  });
  const [inning1BatsmanList, setInning1BatsmanList] = useState<any>([]);
  const [inning2BatsmanList, setInning2BatsmanList] = useState<any>([]);
  const [inning1BowlersList, setInning1BowlersList] = useState<any>([]);
  const [inning2BowlersList, setInning2BowlersList] = useState<any>([]);
  const [teamWagonWheelDataFiltered, setTeamWagonWheelDataFiltered] = useState(
    []
  );

  const team1Batsman = useRef<any>(0);
  const team2Batsman = useRef<any>(0);
  const team1Bowler = useRef<any>(0);
  const team2Bowler = useRef<any>(0);
  const filteredPlayers = useRef({});
  const selectedBatter = useRef<IdValue | undefined>({ id: ALL, value: ALL });
  const selectedBowler = useRef<IdValue | undefined>({ id: ALL, value: ALL });
  0;
  const selectedBadges = useRef<CheckBoxItem[]>(checkBoxData);
  const team1WagonWheelData = useRef([]);
  const team2WagonWheelData = useRef([]);

  // let team1WagonWheelData: any = [];
  // let team2WagonWheelData: any = [];

  const memorizedTeamWagonWheelDataFiltered = useMemo(
    () => teamWagonWheelDataFiltered,
    [teamWagonWheelDataFiltered]
  );

  useEffect(() => {
    if (!!ballByBall) {
      showWagonWheel();
    }
  }, [ballByBall]);

  const getInningBalls = useCallback(
    (inningNumber: number) => {
      let tempOversMap = [];
      let tempInningBalls = [];
      if (inningNumber == 1) {
        tempOversMap = objectToArray(ballByBall?.innings1Balls?.oversMap);
      } else if (inningNumber == 2) {
        tempOversMap = objectToArray(ballByBall?.innings2Balls?.oversMap);
      }
      for (const over of tempOversMap) {
        let tempBalls = objectToArray(over?.balls);

        for (let i = 0; i < tempBalls?.length; i++) {
          tempInningBalls.push(tempBalls[i]);
        }
      }

      return tempInningBalls;
    },
    [ballByBall]
  );

  const showWagonWheel = useCallback(() => {
    let inning1Balls = getInningBalls(1);
    let inning2Balls = getInningBalls(2);

    // if (!playerId) {
    //   if (Number(ballByBall.innings2Balls.overs) > 0)
    //     showBallByBallInning2 = true;
    //   if (Number(ballByBall.innings1Balls.overs) > 0)
    //     showBallByBallInning1 = true;
    // }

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
      if (tempInning1Balls)
        team1WagonWheelData.current = getWagonWheelData(tempInning1Balls);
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
      if (tempInning2Balls)
        team2WagonWheelData.current = getWagonWheelData(tempInning2Balls);
    }
    if (selectedTeam?.id === "both") {
      setTeamWagonWheelDataFiltered([
        ...team1WagonWheelData.current,
        ...team2WagonWheelData.current,
      ]);
    } else if (selectedTeam?.id === "1") {
      setTeamWagonWheelDataFiltered([...team1WagonWheelData.current]);
    } else if (selectedTeam?.id === "2") {
      setTeamWagonWheelDataFiltered([...team2WagonWheelData.current]);
    }
  }, [
    team1Bowler,
    team2Bowler,
    team1Batsman,
    selectedTeam,
    team2Batsman,
    team1WagonWheelData,
    team2WagonWheelData,
  ]);

  const getPlayerBalls = useCallback((inningBalls, batsman, bowler) => {
    let tempData = [];
    if (inningBalls && inningBalls?.length > 0) {
      for (let i = 0; i < inningBalls?.length; i++) {
        let tempDirection = inningBalls[i]?.direction;
        if (tempDirection) {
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
  }, []);

  const getWagonWheelData = useCallback((ballsData): any[] => {
    let tempData = [];
    for (let i = 0; i < ballsData?.length; i++) {
      if (
        ballsData[i]?.direction &&
        ballsData[i]?.direction.indexOf("-") != -1
      ) {
        let tempArr = ballsData[i]?.direction.split("-");
        let line1Arr = tempArr[1]?.split(",");
        // let tempColor = '#'+(0x1000000+(Math.random())*0xffffff).toString(16).substr(1,6);
        let tempColor;

        if (ballsData[i].runs == 0) tempColor = "#e0720a";
        if (ballsData[i].runs == 1) tempColor = "#bce7fc";
        else if (ballsData[i].runs == 2) tempColor = "#d47df7";
        else if (ballsData[i].runs == 3) tempColor = "#f7f43f";
        else if (ballsData[i].runs == 4) tempColor = "#272beb";
        else if (ballsData[i].runs == 6) tempColor = "#bb0505";

        tempData.push({
          pX: line1Arr[0],
          pY: line1Arr[1],
          lineColor: tempColor,
          runs: ballsData[i]?.runs,
        });
      }
    }
    return tempData;
  }, []);

  const checkPlayerExists = useCallback((player, playerList): boolean => {
    for (let i = 0; i < playerList?.length; i++) {
      if (player == playerList[i]?.playerId) {
        return true;
      }
    }
    return false;
  }, []);

  const getBatsmanList = useCallback((ballsList): any[] => {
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

  const getBowlersList = useCallback((ballsList): any[] => {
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

  const getBowlersStats = useCallback((balls, bolwersList): any[] => {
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

  const handleFilterAll = useCallback(
    (isChecked: boolean) => {
      if (isChecked) {
        if (selectedTeam?.id === "both") {
          setTeamWagonWheelDataFiltered([
            ...team1WagonWheelData.current,
            ...team2WagonWheelData.current,
          ]);
        } else if (selectedTeam?.id === "1") {
          setTeamWagonWheelDataFiltered(team1WagonWheelData.current);
        } else if (selectedTeam?.id === "2") {
          setTeamWagonWheelDataFiltered(team2WagonWheelData.current);
        }
      } else {
        setTeamWagonWheelDataFiltered([]);
      }
    },
    [selectedTeam, team1WagonWheelData, team2WagonWheelData]
  );

  const handleFilterChange = useCallback(() => {
    let data = [];
    if (selectedTeam?.id === "both") {
      data = [...team1WagonWheelData.current, ...team2WagonWheelData.current];
    } else if (selectedTeam?.id === "1") {
      data = team1WagonWheelData.current;
    } else if (selectedTeam?.id === "2") {
      data = team2WagonWheelData.current;
    }

    const areValuesTrue = checkBoxData
      .filter((item) => item.label !== BallLengthTypes.All)
      .every((item) =>
        selectedBadges.current?.some((badge) => badge.value === item.value)
      );

    if (areValuesTrue) {
      setTeamWagonWheelDataFiltered(data);
    } else {
      const filteredData = data.filter((x) => {
        const selectedValues = selectedBadges.current
          .filter((item) => item.value !== BallLengthTypes.All)
          .map((item) => item.value);

        return selectedValues.includes(x.runs);
      });

      setTeamWagonWheelDataFiltered(filteredData);
    }
  }, [
    selectedTeam,
    checkBoxData,
    selectedBadges,
    team1WagonWheelData,
    team2WagonWheelData,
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

      showWagonWheel();
      handleFilterAll(true);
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
      inning1BowlersList,
      inning2BatsmanList,
      inning2BowlersList,
    ]
  );

  return (
    <VStack>
      <ConditionalRender
        condition={
          team1WagonWheelData?.current?.length > 0 ||
          team2WagonWheelData?.current?.length > 0
        }
        ifTrue={
          <AnalyticsHeader
            title={t("WAGON_WHEEL_DIRECTIONS")}
            enableShare={true}
            enableFilter={true}
            getSelectedTeam={onSelectTeam}
            onTeamChange={setSelectedTeam}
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
                  showWagonWheel();
                  handleFilterAll(value);
                }}
                setSelectedBadges={({ value }) => {
                  selectedBadges.current = value;

                  showWagonWheel();
                  handleFilterChange();
                }}
              />

              <ScoreCardWagonWheel
                teamWagonWheelDataFiltered={memorizedTeamWagonWheelDataFiltered}
              />
            </VStack>
          </AnalyticsHeader>
        }
        ifFalse={<></>}
      />
    </VStack>
  );
};
