import {
  Divider,
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useIsFocused } from "@react-navigation/native";
import { t } from "i18next";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import {
  getBallByBallThunk,
  getMatchHeadersInfoThunk,
} from "../../api/thunks/scoreCardsThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../components/ActionSheetComponent";
import { ConditionalRender } from "../../components/ConditionalRender";
import { EmptyDataComponent } from "../../components/EmptyDataComponent";
import { EndOfOverComponent } from "../../components/EndOfOverComponent";
import { FixtureCardAnimatedScrollView } from "../../components/FixtureCardAnimatedScrollView";
import LoaderComponent from "../../components/LoaderComponent";
import { ScoreCardBattingStats } from "../../components/ScoreCardBattingStats";
import { ScoreCardBowlingStats } from "../../components/ScoreCardBowlingStats";
import { liveTableFlexs } from "../../components/ScoreCardBowlingStats/ScoreCardBowlingStats.interface";
import { ScoreCardController } from "../../controllers/ScoreCardController";
import { ScoreCardBall } from "../../interfaces/ScoreCardInterface";
import {
  getBallByBall,
  getMatchInfo,
  getMatchInfoHeaders,
} from "../../store/selector";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  calculateEconomy,
  calculateStrikeRate,
} from "../../utils/cricketUtils";
import { ALL, BOUNDARIES, WICKETS } from "../../utils/strings";
import { BallByBallCommentary } from "./BallByBallCommentary";
import {
  calculateRunRate,
  Categories,
  formulaRR,
  getPartnershipScore,
  getProjectedScore,
  getTeamsWithOversData,
} from "./ScoreCard.helpers";

export const ScoreCardLiveScreen = React.memo(() => {
  const scoreCardController = new ScoreCardController();

  const ballByBallData = useSelector(getBallByBall);
  const matchHeadersInfo = useSelector(getMatchInfoHeaders);
  const selectedMatch = useSelector(
    (state: ReducerState) => state.myMatches.selectedMatch
  );
  const matchInfo = useSelector(getMatchInfo);

  const isFocused = useIsFocused();

  const isFirstFetch = useRef(true);

  const [isNew, setIsNew] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [innings, setInnings] = useState<
    { value: string; label: string } | undefined
  >(undefined);

  const [categories, setCategories] = useState<{
    value: string;
    label: string;
  }>({
    value: ALL,
    label: ALL,
  });

  const inningsActionSheetRef = useRef<ActionSheetComponentRefProps>();
  const categoriesActionSheetRef = useRef<ActionSheetComponentRefProps>();

  const inningsDropdownData = useMemo(() => {
    if (!ballByBallData) return [];

    const teamsWithOvers = getTeamsWithOversData(
      ballByBallData,
      matchInfo?.seriesType
    );

    if (!teamsWithOvers) return [];

    return teamsWithOvers?.map((item) => ({
      title: item.title,
      action: () => setInnings({ label: item?.title, value: item?.key }),
      key: item?.key,
    }));
  }, [ballByBallData]);

  const actionSheetCategoriesData = useMemo(
    () =>
      Categories?.map((item) => ({
        title: item?.label,
        action: () => setCategories(item),
      })),
    [Categories]
  );

  const inningsData = useMemo(
    () => ballByBallData?.[innings?.value],
    [ballByBallData, innings]
  );

  const flatlistData = useMemo(() => {
    const oversMap = inningsData?.oversMap ?? {};

    // Transform oversMap into an array of overs with filtered balls
    const oversData = Object.keys(oversMap).map((key) => ({
      over: key,
      balls:
        categories?.value === WICKETS
          ? oversMap[key].balls.filter((ball) => ball.runsDisplay === "W")
          : categories?.value === BOUNDARIES
          ? oversMap[key].balls.filter(
              (ball) => ball.runsDisplay === "4" || ball.runsDisplay === "6"
            )
          : oversMap[key].balls,
    }));

    const filteredData = oversData.filter((over) => over.balls.length > 0);

    return isNew
      ? filteredData.reverse().map((item) => item.over)
      : filteredData.map((item) => item.over);
  }, [isNew, inningsData, categories]);

  const renderBalls = useCallback(
    ({
      item,
      data,
      index,
      showDivider,
    }: {
      item: ScoreCardBall;
      index: number;
      showDivider: boolean;
      data: ScoreCardBall[];
    }) => {
      return (
        <VStack key={index}>
          <BallByBallCommentary
            ballNumber={item?.ball}
            overNumber={item?.over}
            runsDisplay={item?.runsDisplay === "." ? "0" : item?.runsDisplay}
            // runs={item?.runsDisplay === "." ? "0" : item?.runsDisplay}
            runs={item?.runs}
            comment={item?.commentary}
            ballType={item?.ballType}
            bowlerName={item?.bowlerName}
            batsmanName={
              item?.strikerName
                ? item?.strikerName
                : data[index + 1]?.strikerName
            }
            seriesType={matchInfo?.seriesType as string}
          />
          {showDivider && <Divider bg={newDesignColors.borderColor} />}
        </VStack>
      );
    },
    [inningsData]
  );

  const renderItem = useCallback(
    ({ item }) => {
      const ballsData =
        categories?.value === WICKETS
          ? inningsData?.oversMap?.[item]?.balls.filter(
              (ball) => ball.runsDisplay === "W"
            )
          : categories?.value === BOUNDARIES
          ? inningsData?.oversMap?.[item]?.balls.filter(
              (ball) => ball.runsDisplay === "4" || ball.runsDisplay === "6"
            )
          : inningsData?.oversMap?.[item]?.balls;
      return (
        <VStack>
          {categories?.value === ALL && (
            <EndOfOverComponent
              teamName={inningsData?.teamName}
              over={inningsData?.oversMap?.[item]}
              seriesType={matchInfo?.seriesType as string}
            />
          )}
          <FlatList
            mx={13}
            data={isNew ? ballsData ?? [] : [...ballsData]?.reverse() ?? []}
            renderItem={({ item: item1, index }) =>
              renderBalls({
                item: item1,
                index,
                showDivider:
                  inningsData?.oversMap?.[item]?.balls?.length - 1 === index
                    ? false
                    : true,
                data: isNew ? ballsData ?? [] : [...ballsData]?.reverse() ?? [],
              })
            }
            contentContainerStyle={{ flexGrow: 1 }}
            ListEmptyComponent={<EmptyDataComponent title="No Results Found" />}
          />
        </VStack>
      );
    },
    [isNew, inningsData, categories]
  );

  const strikerDetails = useMemo(
    () => ({
      name: `${ballByBallData?.latestBatting?.batsman1?.firstName} ${ballByBallData?.latestBatting?.batsman1?.lastName}`,
      logo: ballByBallData?.latestBatting?.batsman1?.profilepic_file_path,
      details: [
        ballByBallData?.latestBatting?.batsman1?.runsScored,
        ballByBallData?.latestBatting?.batsman1?.ballsFaced,
        ballByBallData?.latestBatting?.batsman1?.fours,
        ballByBallData?.latestBatting?.batsman1?.sixers,
        calculateStrikeRate({
          ballsFaced: ballByBallData?.latestBatting?.batsman1?.ballsFaced,
          runsScored: ballByBallData?.latestBatting?.batsman1?.runsScored,
        }),
      ],
      outDetails:
        ballByBallData?.latestBatting?.batsman1?.outStringNickNamesNoLink,
      playerId: ballByBallData?.latestBatting?.batsman1?.playerID,
      teamName: scoreCardController.getTeamNameByPlayerId(
        ballByBallData?.latestBatting?.batsman1?.playerID
      ),
      impactPlayerIn: ballByBallData?.latestBatting?.batsman1?.impactPlayerIn,
      impactPlayerOut: ballByBallData?.latestBatting?.batsman1?.impactPlayerOut,
    }),
    [ballByBallData]
  );

  const nonStrikerDetails = useMemo(
    () => ({
      name: `${ballByBallData?.latestBatting?.batsman2?.firstName} ${ballByBallData?.latestBatting?.batsman2?.lastName}`,
      logo: ballByBallData?.latestBatting?.batsman2?.profilepic_file_path,
      details: [
        ballByBallData?.latestBatting?.batsman2?.runsScored,
        ballByBallData?.latestBatting?.batsman2?.ballsFaced,
        ballByBallData?.latestBatting?.batsman2?.fours,
        ballByBallData?.latestBatting?.batsman2?.sixers,
        calculateStrikeRate({
          ballsFaced: ballByBallData?.latestBatting?.batsman2?.ballsFaced,
          runsScored: ballByBallData?.latestBatting?.batsman2?.runsScored,
        }),
      ],
      outDetails:
        ballByBallData?.latestBatting?.batsman2?.outStringNickNamesNoLink,
      playerId: ballByBallData?.latestBatting?.batsman2?.playerID,
      teamName: scoreCardController.getTeamNameByPlayerId(
        ballByBallData?.latestBatting?.batsman2?.playerID
      ),
      impactPlayerIn: ballByBallData?.latestBatting?.batsman2?.impactPlayerIn,
      impactPlayerOut: ballByBallData?.latestBatting?.batsman2?.impactPlayerOut,
    }),
    [ballByBallData]
  );

  const bowlerDetails = useMemo(() => {
    const bowler = ballByBallData?.latestBowling?.bowler1;

    if (!bowler?.firstName && !bowler?.lastName) {
      return null;
    }

    return {
      name: `${ballByBallData?.latestBowling?.bowler1?.firstName} ${ballByBallData?.latestBowling?.bowler1?.lastName}`,
      logo: ballByBallData?.latestBowling?.bowler1?.profilepic_file_path,
      details: [
        ballByBallData?.latestBowling?.bowler1?.overs,
        ballByBallData?.latestBowling?.bowler1?.maidens,
        ballByBallData?.latestBowling?.bowler1?.runs,
        ballByBallData?.latestBowling?.bowler1?.wickets,
        calculateEconomy({
          oversBowled: ballByBallData?.latestBowling?.bowler1?.overs,
          runsConceded: ballByBallData?.latestBowling?.bowler1?.runs,
        }),
        // ballByBallData?.latestBowling?.bowler1?.wides,
        // ballByBallData?.latestBowling?.bowler1?.noBalls,
      ],
      playerId: ballByBallData?.latestBowling?.bowler1?.playerID,
      teamName: scoreCardController.getTeamNameByPlayerId(
        ballByBallData?.latestBowling?.bowler1?.playerID
      ),
      impactPlayerIn: ballByBallData?.latestBowling?.bowler1?.impactPlayerIn,
      impactPlayerOut: ballByBallData?.latestBowling?.bowler1?.impactPlayerOut,
    };
  }, [ballByBallData]);

  const prevBowlerDetails = useMemo(
    () => ({
      name: `${ballByBallData?.latestBowling?.bowler2?.firstName} ${ballByBallData?.latestBowling?.bowler2?.lastName}`,
      logo: ballByBallData?.latestBowling?.bowler2?.profilepic_file_path,
      details: [
        ballByBallData?.latestBowling?.bowler2?.overs,
        ballByBallData?.latestBowling?.bowler2?.maidens,
        ballByBallData?.latestBowling?.bowler2?.runs,
        ballByBallData?.latestBowling?.bowler2?.wickets,
        calculateEconomy({
          oversBowled: ballByBallData?.latestBowling?.bowler2?.overs,
          runsConceded: ballByBallData?.latestBowling?.bowler2?.runs,
        }),
        // ballByBallData?.latestBowling?.bowler2?.wides,
        // ballByBallData?.latestBowling?.bowler2?.noBalls,
      ],
      playerId: ballByBallData?.latestBowling?.bowler2?.playerID,
      teamName: scoreCardController.getTeamNameByPlayerId(
        ballByBallData?.latestBowling?.bowler2?.playerID
      ),
      impactPlayerIn: ballByBallData?.latestBowling?.bowler2?.impactPlayerIn,
      impactPlayerOut: ballByBallData?.latestBowling?.bowler2?.impactPlayerOut,
    }),
    [ballByBallData]
  );

  useEffect(() => {
    let intervalId: NodeJS.Timeout | undefined;

    const fetchData = async () => {
      if (isFirstFetch.current) {
        setIsLoading(true);
      }

      await Promise.all([
        dispatch(
          getMatchHeadersInfoThunk({
            clubId: Number(selectedMatch?.clubId),
            matchId: Number(selectedMatch?.matchId),
          })
        ),

        dispatch(
          getBallByBallThunk({
            clubId: selectedMatch?.clubId ?? 0,
            matchId: selectedMatch?.matchId ?? 0,
          })
        ),
      ]);

      if (isFirstFetch.current) {
        setIsLoading(false);
        isFirstFetch.current = false;
      }
    };

    if (isFocused) {
      fetchData();

      if (selectedMatch?.isComplete !== 1) {
        intervalId = setInterval(fetchData, 30000);
      }
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [dispatch, selectedMatch, isFocused]);

  useEffect(() => {
    // if (ballByBallData && !innings)
    if (ballByBallData && !innings) {
      setInnings({
        label:
          inningsDropdownData?.[inningsDropdownData?.length - 1]?.title ??
          "Innings Name",
        value:
          inningsDropdownData?.[inningsDropdownData?.length - 1]?.key ?? "",
      });
    }
  }, [ballByBallData, inningsDropdownData]);

  if (!innings && !ballByBallData)
    return <EmptyDataComponent title={t("NO_UPDATES_YET")} hideImage />;

  return (
    // <ConditionalRender
    //   condition={isFocused}
    //   ifTrue={
    <ConditionalRender
      condition={isLoading}
      ifTrue={
        <View h={200}>
          <LoaderComponent />
        </View>
      }
      ifFalse={
        <View flex={1} bg={newDesignColors.white}>
          <HStack
            py={10}
            px={13}
            gap={10}
            alignItems="center"
            justifyContent="center"
          >
            <Pressable
              onPress={() => {
                setIsNew((prev) => !prev);
              }}
              alignSelf="flex-start"
            >
              <HStack
                p={6}
                pr={10}
                gap={14}
                borderWidth={1}
                borderRadius={10}
                alignItems="center"
                borderColor={newDesignColors.borderColor}
              >
                <Text variant="mediumText10DotColor">
                  {isNew ? t("NEW") : t("OLD")}
                </Text>
                <Image
                  w={15}
                  h={15}
                  alt=""
                  source={require("../../../assets/icons/swap.png")}
                />
              </HStack>
            </Pressable>
            <VStack position="relative" flex={1}>
              <Pressable onPress={() => inningsActionSheetRef.current?.open()}>
                <HStack
                  py={2}
                  px={6}
                  gap={14}
                  borderWidth={1}
                  borderRadius={10}
                  alignItems="center"
                  borderColor={newDesignColors.borderColor}
                >
                  <Text
                    variant="mediumText10DotColor"
                    numberOfLines={1}
                    flex={1}
                    textAlign="center"
                  >
                    {innings?.label}
                  </Text>
                  <Image
                    w={23}
                    h={23}
                    alt=""
                    source={require("../../../assets/icons/arrowDropdown.png")}
                  />
                </HStack>
              </Pressable>

              <ActionSheetComponent
                actionSheetItems={inningsDropdownData ?? []}
                ref={inningsActionSheetRef}
              />
              {/* 
<VStack
                  left={5}
                  top={30}
                  zIndex={9999}
                  maxWidth={150}
                  position="absolute"
                  bg={newDesignColors.white}
                  borderBottomLeftRadius={8}
                  borderBottomRightRadius={8}>
                  {inningsDropdownData?.map((item, index) => (
                    <Pressable
                      p={8}
                      key={index}
                      borderBottomWidth={
                        inningsDropdownData?.length - 1 === index ? 0 : 1
                      }
                      borderBottomColor={newDesignColors.borderColor}
                      onPress={() => {
                        setInnings(item);
                        setIsInningsDropDownOpen(false);
                      }}>
                      <Text>{item?.label}</Text>
                    </Pressable>
                  ))}
                </VStack> */}
            </VStack>
            <VStack position="relative">
              <Pressable
                onPress={() => {
                  categoriesActionSheetRef.current?.open();
                }}
              >
                <HStack
                  py={2}
                  px={6}
                  gap={14}
                  borderWidth={1}
                  borderRadius={10}
                  alignItems="center"
                  borderColor={newDesignColors.borderColor}
                >
                  <Text variant="mediumText10DotColor">
                    {categories?.value}
                  </Text>
                  <Image
                    w={23}
                    h={23}
                    alt=""
                    source={require("../../../assets/icons/arrowDropdown.png")}
                  />
                </HStack>
              </Pressable>
              <ActionSheetComponent
                actionSheetItems={actionSheetCategoriesData ?? []}
                ref={categoriesActionSheetRef}
              />

              {/* {isCategoriesDropDownOpen && (
                <VStack
                  right={0}
                  top={30}
                  zIndex={9999}
                  width={82}
                  position="absolute"
                  bg={newDesignColors.white}
                  borderBottomLeftRadius={8}
                  borderBottomRightRadius={8}>
                  {Categories?.map((item, index) => (
                    <Pressable
                      p={8}
                      key={index}
                      borderBottomWidth={1}
                      borderBottomColor={newDesignColors.borderColor}
                      onPress={() => {
                        setCategories(item);
                        setIsCategoriesDropDownOpen(false);
                      }}>
                      <Text>{item?.label}</Text>
                    </Pressable>
                  ))}
                </VStack>
              )} */}
            </VStack>
          </HStack>

          <FixtureCardAnimatedScrollView
            scrollViewStyle={{
              paddingHorizontal: 0,
              justifyContent: flatlistData?.length === 0 ? "center" : undefined,
            }}
          >
            {(selectedMatch?.isComplete === 0 ||
              matchHeadersInfo?.isComplete === 0) && (
              <VStack pb={20}>
                {![strikerDetails?.name, nonStrikerDetails?.name].some((name) =>
                  name?.includes("undefined")
                ) && (
                  <ScoreCardBattingStats
                    data={[strikerDetails, nonStrikerDetails]}
                  />
                )}

                <VStack />

                {bowlerDetails &&
                  bowlerDetails?.name &&
                  !bowlerDetails?.name.includes("undefined") && (
                    <ScoreCardBowlingStats
                      data={[
                        bowlerDetails,
                        ...(!!ballByBallData?.latestBowling?.bowler2
                          ? [prevBowlerDetails]
                          : []),
                      ]}
                      seriesType={matchInfo?.seriesType}
                      customHeaderLabels={["O", "M", "R", "W", "ER"]}
                      customFlexValues={liveTableFlexs}
                    />
                  )}
                <HStack
                  py={9}
                  px={13}
                  alignItems="center"
                  justifyContent="space-between"
                  bg={newDesignColors.paleGreen}
                >
                  <Text variant="semiBoldMediumText10Black">
                    {t("CRR")}:{" "}
                    {calculateRunRate({
                      totalRuns: inningsData?.runs,
                      overs: Number(inningsData?.overs),
                    })}
                  </Text>
                  {innings?.value === "innings1Balls" && (
                    <Text variant="semiBoldMediumText10Black">
                      {t("PROJECTED_SCORE")}:{" "}
                      {getProjectedScore({
                        matchOvers: matchHeadersInfo?.matchOvers,
                        runs: inningsData?.runs ?? 0,
                        oversMap: inningsData?.oversMap,
                        completedOvers: inningsData?.overs ?? "0.0",
                      })}
                    </Text>
                  )}
                  {innings?.value === "innings2Balls" && (
                    <Text variant="semiBoldMediumText10Black">
                      {t("RRR")}:
                      {formulaRR({
                        matchHeadersInfo: matchHeadersInfo,
                        completedOvers: ballByBallData?.innings2Balls?.overs,
                        currentRuns:
                          (ballByBallData &&
                            ballByBallData?.innings2Balls?.runs) ??
                          0,
                        target:
                          (ballByBallData &&
                            ballByBallData?.innings1Balls?.runs + 1) ??
                          0,
                      })}
                    </Text>
                  )}
                  <Text variant="semiBoldMediumText10Black">
                    {t("CURRENT_PARTNERSHIP")}:
                    {
                      getPartnershipScore(inningsData?.oversMap)
                        ?.partnershipRuns
                    }
                    (
                    {
                      getPartnershipScore(inningsData?.oversMap)
                        ?.partnershipBalls
                    }
                    )
                  </Text>
                </HStack>
              </VStack>
            )}

            <FlatList
              bg={newDesignColors.white}
              data={flatlistData}
              renderItem={renderItem}
              keyExtractor={(item, index) =>
                `${item.over}-${item.ball}-${index}`
              }
              ListEmptyComponent={
                <EmptyDataComponent
                  title={t("SCORECARD_COMMENTARY_EMPTY_DEFAULT")}
                  hideImage
                />
              }
              contentContainerStyle={{ flexGrow: 1 }}
            />
          </FixtureCardAnimatedScrollView>
        </View>
      }
    />
    //   }
    //   ifFalse={<LoaderComponent />}
    // />
  );
});
