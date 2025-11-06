import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  Divider,
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { getScoreCardThunk } from "../../api/thunks/scoreCardsThunk";
import { InlineAdBanner } from "../../components/AdComponent/AdBanner";
import { CaptainIcon } from "../../components/CaptainIcon";
import { ConditionalRender } from "../../components/ConditionalRender";
import { FallOfWickets } from "../../components/FallOfWickets";
import { FixtureCardAnimatedScrollView } from "../../components/FixtureCardAnimatedScrollView";
import { getTotalBalls } from "../../components/FixtureCardComponent";
import { HtmlEntitiesText } from "../../components/HtmlEntitiesText";
import LoaderComponent from "../../components/LoaderComponent";
import { PlayerStats } from "../../components/PlayerStats";
import { ScoreCardBattingStats } from "../../components/ScoreCardBattingStats";
import { ScoreCardBowlingStats } from "../../components/ScoreCardBowlingStats";
import { StatsProps } from "../../components/Stats/Stats.interfaces";
import { WicketIcon } from "../../components/WicketIcon";
import { ManOfTheMatch } from "../../interfaces/ScoreCardInterface";
import {
  getMatchInfo,
  getMatchInfoHeaders,
  getScoreCard,
} from "../../store/selector";
import {
  setError,
  setErrorTitle,
  setIsErrorModalOpen,
} from "../../store/slices/errorSlice";
import { setSelectedPlayerId } from "../../store/slices/userProfileSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { scorecardAdUnitIds } from "../../utils/constants";
import { stripHtmlTags } from "../ScoreCardLiveScreen/ScoreCard.helpers";
import {
  formatExtrasData,
  getYetToBatPlayers,
  transformBattingPlayerData,
  transformBowlingPlayerData,
} from "./ScoreCardFullScreen.helpers";

export const ScoreCardFullScreen = React.memo(() => {
  const navigation = useNavigation();

  const matchInfo = useSelector(getMatchInfo);
  const scoreCardData = useSelector(getScoreCard);
  const matchInfoHeaders = useSelector(getMatchInfoHeaders);

  const selectedMatch = useSelector(
    (state: ReducerState) => state.myMatches.selectedMatch
  );

  const isFocused = useIsFocused();
  const initialRender = useRef(true);

  const [isLoading, setIsLoading] = useState(false);
  const adViewCreated = useRef(false);
  const createdAdView = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const adView = useMemo(() => {
    if (isLoaded && !adViewCreated.current) {
      createdAdView.current = (
        <InlineAdBanner
          style={{
            marginBottom: 10,
          }}
          adUnitId={scorecardAdUnitIds[2].id}
        />
      );
      adViewCreated.current = true;

      return createdAdView.current;
    } else {
      return createdAdView.current;
    }
  }, [isLoaded]);

  const getScoreCardData = async () => {
    try {
      if (initialRender.current && !scoreCardData) setIsLoading(true);
      const response = await unwrapResult(
        await dispatch(
          getScoreCardThunk({
            clubId: Number(selectedMatch?.clubId),
            matchId: Number(selectedMatch?.matchId),
          })
        )
      );

      if (response?.data?.errorCode === "RPE400") {
        dispatch(setError(response?.data?.errorMessage));
        dispatch(setErrorTitle(t("ERROR")));
        dispatch(setIsErrorModalOpen(true));
      }
    } catch (error) {
      console.error("Error fetching scorecard data:", error);
      // Handle any unexpected errors here
    } finally {
      initialRender.current = false;
      // setIsDataLoaded(true);
      setIsLoading(false);
      setIsLoaded(true);
    }
  };

  // useFocusEffect(
  //   useCallback(() => {
  //     if (isFocused) {
  //       getScoreCardData();
  //     }
  //   }, [isFocused])
  // );

  const inning1BattingPlayers = useMemo(
    () =>
      scoreCardData &&
      transformBattingPlayerData(scoreCardData?.innings1?.batting),
    [scoreCardData]
  );

  const inning1BowlingPlayers = useMemo(
    () =>
      scoreCardData &&
      transformBowlingPlayerData(
        scoreCardData?.innings1?.bowling,
        matchInfo?.seriesType ?? ""
      ),
    [scoreCardData, matchInfo?.seriesType]
  );

  const inning1YetToBatPlayersList = useMemo(
    () => scoreCardData && getYetToBatPlayers(scoreCardData?.innings1?.batting),
    [scoreCardData]
  );

  const inning2BattingPlayers = useMemo(
    () =>
      scoreCardData &&
      transformBattingPlayerData(scoreCardData?.innings2?.batting),
    [scoreCardData]
  );

  const inning2BowlingPlayers = useMemo(
    () =>
      scoreCardData &&
      transformBowlingPlayerData(
        scoreCardData?.innings2?.bowling,
        matchInfo?.seriesType ?? ""
      ),
    [scoreCardData, matchInfo?.seriesType]
  );

  const inning2YetToBatPlayersList = useMemo(
    () => scoreCardData && getYetToBatPlayers(scoreCardData?.innings2?.batting),
    [scoreCardData]
  );

  const inning3BattingPlayers = useMemo(
    () =>
      scoreCardData &&
      transformBattingPlayerData(scoreCardData?.innings3?.batting),
    [scoreCardData]
  );

  const inning3BowlingPlayers = useMemo(
    () =>
      scoreCardData &&
      transformBowlingPlayerData(
        scoreCardData?.innings3?.bowling,
        matchInfo?.seriesType ?? ""
      ),
    [scoreCardData, matchInfo?.seriesType]
  );

  const inning3YetToBatPlayersList = useMemo(
    () => scoreCardData && getYetToBatPlayers(scoreCardData?.innings3?.batting),
    [scoreCardData]
  );

  const inning4BattingPlayers = useMemo(
    () =>
      scoreCardData &&
      transformBattingPlayerData(scoreCardData?.innings4?.batting),
    [scoreCardData]
  );

  const inning4BowlingPlayers = useMemo(
    () =>
      scoreCardData &&
      transformBowlingPlayerData(
        scoreCardData?.innings4?.bowling,
        matchInfo?.seriesType ?? ""
      ),
    [scoreCardData, matchInfo?.seriesType]
  );

  const inning4YetToBatPlayersList = useMemo(
    () => scoreCardData && getYetToBatPlayers(scoreCardData?.innings4?.batting),
    [scoreCardData]
  );

  const inningsData = useMemo(
    () => ({
      innings1: {
        battingPlayers: inning1BattingPlayers,
        bowlingPlayers: inning1BowlingPlayers,
        yetToBatPlayers: inning1YetToBatPlayersList,
      },
      innings2: {
        battingPlayers: inning2BattingPlayers,
        bowlingPlayers: inning2BowlingPlayers,
        yetToBatPlayers: inning2YetToBatPlayersList,
      },
      innings3: {
        battingPlayers: inning3BattingPlayers,
        bowlingPlayers: inning3BowlingPlayers,
        yetToBatPlayers: inning3YetToBatPlayersList,
      },
      innings4: {
        battingPlayers: inning4BattingPlayers,
        bowlingPlayers: inning4BowlingPlayers,
        yetToBatPlayers: inning4YetToBatPlayersList,
      },
    }),
    [
      inning1BattingPlayers,
      inning2BattingPlayers,
      inning3BattingPlayers,
      inning4BattingPlayers,
      inning1BowlingPlayers,
      inning2BowlingPlayers,
      inning3BowlingPlayers,
      inning4BowlingPlayers,
      inning1YetToBatPlayersList,
      inning2YetToBatPlayersList,
      inning3YetToBatPlayersList,
      inning4YetToBatPlayersList,
    ]
  );

  const getStatsData = useCallback(
    (item: ManOfTheMatch): StatsProps[] => [
      {
        title: "Runs:",
        value: String(item?.runsScored ?? ""),
      },
      {
        title: "Wickets:",
        value: String(item?.wickets ?? ""),
      },
      {
        title: "Catches:",
        value: String(item?.catches ?? ""),
      },
    ],
    []
  );

  const getAccordionDefaultValue = useMemo(() => {
    const data = Object.keys(scoreCardData ?? {})?.filter(
      (item) =>
        ["innings1", "innings2", "innings3", "innings4"].includes(item) &&
        !!scoreCardData?.[item] &&
        (scoreCardData?.[item]?.overs !== "0.0" ||
          scoreCardData?.[item]?.total > 0)
    );

    return data?.length > 1 ? data?.[(data?.length ?? 0) - 1] : data?.[0];
  }, [scoreCardData]);

  const accordionComponent = useMemo(() => {
    return (
      <Accordion
        width="100%"
        type="multiple"
        variant="unfilled"
        isDisabled={false}
        gap={10}
        defaultValue={
          matchInfo?.isComplete === 1
            ? ["innings1", "innings2", "innings3", "innings4"]
            : [getAccordionDefaultValue]
        }
      >
        {scoreCardData &&
          Object.keys(scoreCardData)
            ?.filter(
              (item) =>
                ["innings1", "innings2", "innings3", "innings4"].includes(
                  item
                ) &&
                !!scoreCardData?.[item] &&
                (scoreCardData?.[item]?.overs !== "0.0" ||
                  scoreCardData?.[item]?.total > 0)
              // &&
              // inningsData?.[item]?.battingPlayers?.length > 0
            )
            ?.map((item, index) => {
              const { total, extras } = formatExtrasData(
                scoreCardData?.[item]?.extras
              );

              return (
                <AccordionItem value={item} key={index}>
                  <AccordionHeader>
                    <AccordionTrigger px={0} py={0}>
                      {({ isExpanded }) => {
                        return (
                          <HStack
                            px={12}
                            py={10}
                            borderTopWidth={isExpanded ? 0 : 1}
                            borderBottomWidth={isExpanded ? 0 : 1}
                            bg={
                              isExpanded
                                ? newDesignColors.secondaryColor2
                                : newDesignColors.white
                            }
                            borderColor={newDesignColors.borderColor}
                          >
                            <HStack
                              flex={1}
                              alignItems="center"
                              justifyContent="space-between"
                            >
                              <Text variant="cardText1">
                                {scoreCardData?.[item]?.teamName}
                              </Text>
                              <HStack gap={6} alignItems="center">
                                <Text variant="cardText1">
                                  {scoreCardData?.[item]?.total}/
                                  {scoreCardData?.[item]?.wickets}
                                </Text>
                                <Text variant="mediumText">
                                  (
                                  {matchInfo?.seriesType === "100b"
                                    ? `${getTotalBalls(
                                        scoreCardData?.[item]?.overs,
                                        5
                                      )}b`
                                    : `${scoreCardData?.[item]?.overs} OV`}
                                  )
                                </Text>
                              </HStack>
                            </HStack>
                            <Image
                              w={23}
                              h={23}
                              alt=""
                              transform={[
                                {
                                  rotate: isExpanded ? "180deg" : "0deg",
                                },
                              ]}
                              source={require("../../../assets/icons/arrowDropdown.png")}
                            />
                          </HStack>
                        );
                      }}
                    </AccordionTrigger>
                  </AccordionHeader>
                  <AccordionContent
                    px={0}
                    mt={0}
                    bg={newDesignColors.backgroundColor}
                  >
                    <ScoreCardBattingStats
                      showIcon={true}
                      data={inningsData?.[item]?.battingPlayers}
                      containerStyle={{
                        backgroundColor: newDesignColors?.backgroundColor,
                      }}
                      headerStyle={{
                        borderTopWidth: 1,
                        borderBottomWidth: 1,
                        borderColor: newDesignColors.borderColor,
                      }}
                    />
                    <VStack bg={newDesignColors.white}>
                      <HStack px={13} my={15} flex={1} alignItems="center">
                        <Text flex={3.5} variant="textSmallSemiBold">
                          {t("EXTRAS")}
                        </Text>
                        {/* <Text flex={6.5} variant="textSemiBold13DotColor">
                              {formatExtrasData(scoreCardData?.[item]?.extras)}
                            </Text> */}
                        <HStack
                          flex={6.5}
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <HStack flex={1}>
                            <Text variant="semiBoldText13Black">
                              {`${t("TOTAL")} : `}
                            </Text>
                            <Text variant="regularText13Black">{total}</Text>
                          </HStack>
                          <HStack flex={1} justifyContent="center">
                            {extras && (
                              <Text
                                flex={6.5}
                                variant="textSemiBold13DotColor"
                                textAlign="center"
                              >
                                {extras}
                              </Text>
                            )}
                          </HStack>
                        </HStack>
                      </HStack>
                      <Divider />
                      <HStack px={13} flex={1} alignItems="center">
                        <Text my={15} flex={3.5} variant="textSmallSemiBold">
                          {t("TOTAL_RUNS")}
                        </Text>
                        <HStack my={15} flex={4} alignItems="center">
                          <Text variant="semiBoldText13Black">
                            {scoreCardData?.[item]?.total}/
                            {scoreCardData?.[item]?.wickets}{" "}
                          </Text>
                          <Text variant="textSemiBold13DotColor">
                            (
                            {matchInfo?.seriesType === "100b"
                              ? `${getTotalBalls(
                                  scoreCardData?.[item]?.overs,
                                  5
                                )}b`
                              : `${scoreCardData?.[item]?.overs} OV`}
                            )
                          </Text>
                        </HStack>
                        <HStack my={15} gap={2} flex={2.5} alignItems="center">
                          <Text variant="regularText13Black">{t("RR")}:</Text>
                          <Text variant="cardText">
                            {scoreCardData?.[item]?.runRate}
                          </Text>
                        </HStack>
                      </HStack>
                      <Divider />
                      {inningsData?.[item]?.yetToBatPlayers &&
                        inningsData?.[item]?.yetToBatPlayers?.length > 0 && (
                          <>
                            <VStack mx={13} py={15} gap={10}>
                              <Text variant="mediumText11">
                                {t("YET_TO_BAT")}
                              </Text>
                              <HStack flexWrap="wrap" alignItems="center">
                                {inningsData?.[item]?.yetToBatPlayers?.map(
                                  (player, index) => (
                                    <HStack alignItems="center">
                                      <Pressable
                                        onPress={() => {
                                          dispatch(
                                            setSelectedPlayerId(
                                              player?.playerId
                                            )
                                          );
                                          navigation.navigate(
                                            "UserProfileTabs"
                                          );
                                        }}
                                        flexDirection="row"
                                        alignItems="center"
                                        gap={3}
                                      >
                                        <HtmlEntitiesText
                                          text={player?.name}
                                          variant="mediumText11DotColor"
                                          key={index}
                                        />
                                        {(matchInfo?.team1WicketKeeper ===
                                          player?.playerId ||
                                          matchInfo?.team2WicketKeeper ===
                                            player?.playerId) && <WicketIcon />}
                                        {(matchInfo?.team1Captain ===
                                          player?.playerId ||
                                          matchInfo?.team2Captain ===
                                            player?.playerId) && (
                                          <CaptainIcon
                                            style={{ fontSize: 10 }}
                                          />
                                        )}
                                      </Pressable>
                                      {inningsData?.[item]?.yetToBatPlayers
                                        ?.length -
                                        1 !==
                                        index && (
                                        <VStack
                                          mx={8}
                                          w={1}
                                          h={9}
                                          bg={newDesignColors.borderColor}
                                        />
                                      )}
                                    </HStack>
                                  )
                                )}
                              </HStack>
                            </VStack>
                            <Divider mb={15} bg={newDesignColors.borderColor} />
                          </>
                        )}

                      {item === "innings2" && (
                        <View maxHeight={300}>{adView}</View>
                      )}
                      {/* {item === "innings2" && isDataLoaded && (
                        <View maxHeight={300}>
                          <InlineAdBanner
                            style={{
                              marginBottom: 10,
                            }}
                            adUnitId={scorecardAdUnitIds[2].id}
                          />
                        </View>
                      )} */}

                      <ScoreCardBowlingStats
                        showIcon={true}
                        data={inningsData?.[item]?.bowlingPlayers}
                        containerStyle={{
                          backgroundColor: newDesignColors.backgroundColor,
                        }}
                        seriesType={matchInfo?.seriesType}
                        headerStyle={{
                          borderTopWidth: 1,
                          borderBottomWidth: 1,
                          borderColor: newDesignColors.borderColor,
                        }}
                      />
                      {scoreCardData &&
                        scoreCardData?.[item]?.fallOfWickets?.length > 0 && (
                          <FallOfWickets
                            data={scoreCardData?.[item]?.fallOfWickets}
                          />
                        )}
                    </VStack>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
      </Accordion>
    );
  }, [scoreCardData, matchInfo, inningsData, adView, getAccordionDefaultValue]);

  return (
    <ConditionalRender
      condition={isLoading}
      ifTrue={
        <View h={200}>
          <LoaderComponent />
        </View>
      }
      ifFalse={
        <FixtureCardAnimatedScrollView
          scrollViewStyle={{
            paddingHorizontal: 0,
            flexGrow: 1,
          }}
        >
          {accordionComponent}
          {matchInfo?.manOfTheMatch && (
            <VStack px={13} mt={10}>
              <Text variant="bold15Black" pb={15}>
                {t("PLAYER_OF_THE_MATCH")}
              </Text>
              <PlayerStats
                name={matchInfo?.manOfTheMatch?.playerName ?? ""}
                stats={getStatsData(matchInfo?.manOfTheMatch) ?? ""}
                teamName={matchInfo?.manOfTheMatch?.teamName}
                profileUrl={matchInfo?.manOfTheMatch?.profilePicFilePath}
              />
            </VStack>
          )}

          {/* <AdScreen
            adUnitId={stickyFooterAdUnitId[0].id}
            sizes={stickyFooterAdUnitId[0].sizes}
            style={{ marginVertical: 10 }}
          /> */}
        </FixtureCardAnimatedScrollView>
      }
    />
  );
});
