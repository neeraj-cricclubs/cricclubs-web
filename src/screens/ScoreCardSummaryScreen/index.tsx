import {
  HStack,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { decode } from "html-entities";
import { t } from "i18next";
import moment from "moment";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import { getScoreCardSummaryThunk } from "../../api/thunks/scoreCardsThunk";
import {
  ActionSheetComponent,
  ActionSheetComponentRefProps,
} from "../../components/ActionSheetComponent";
import { Avatar } from "../../components/Avatar";
import { ConditionalRender } from "../../components/ConditionalRender";
import { EmptyDataComponent } from "../../components/EmptyDataComponent";
import LoaderComponent from "../../components/LoaderComponent";
import { ViewShotComponent } from "../../components/ViewShotComponent";
import { ViewShotComponentHandlerProps } from "../../components/ViewShotComponent/ViewShotComponent.interface";
import {
  CurrentBatsman,
  CurrentBowler,
  ScoreCardSummaryProps,
} from "../../interfaces/ScoreCardInterface";
import {
  getMatchInfo,
  getMatchInfoHeaders,
  getScoreCardSummary,
  getSelectedMatch,
} from "../../store/selector";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { RESOURCE_URL } from "../../utils/constants";
import { HOME_SCREEN } from "../../utils/strings";
import { scoreCardSummaryColors } from "./ScoreCardSummaryScreen.helpers";

let FastImage: any;
if (Platform.OS !== "web") {
  FastImage = require("react-native-fast-image").default;
}

export const ScoreCardSummaryScreen = React.memo(() => {
  const selectedMatch = useSelector(getSelectedMatch);
  const scoreCardSummary = useSelector(getScoreCardSummary);
  const matchInfo = useSelector(getMatchInfo);
  const matchInfoHeaders = useSelector(getMatchInfoHeaders);

  const [loading, setLoading] = useState(false);
  const [scoreCardSummaryColor, setScoreCardSummaryColor] = useState(
    scoreCardSummaryColors[0]
  );
  const viewShotRef = useRef<ViewShotComponentHandlerProps>();
  const actionSheetRef = useRef<ActionSheetComponentRefProps>();

  const navigation = useNavigation();

  const isFirstFetch = useRef(true);

  const isFocused = useIsFocused();

  const RenderBatters = ({
    battersData,
  }: {
    battersData: CurrentBatsman[];
  }) => {
    return (
      <VStack
        flex={1}
        borderRightWidth={1}
        borderColor={newDesignColors.white}
        pr={10}
        gap={5}
      >
        {battersData.map((batter, index) => (
          <HStack
            key={index}
            alignItems="center"
            justifyContent="space-between"
          >
            <HStack alignItems="center" gap={5} flex={1}>
              <Text variant="semiBoldText11White">{batter?.batsmanName}</Text>
              {batter?.isOut === "0" && (
                <Image
                  source={require("../../../assets/icons/star.png")}
                  w={12}
                  h={12}
                  alt=""
                />
              )}
            </HStack>
            <HStack
              alignItems="center"
              gap={20}
              flex={1}
              justifyContent="flex-end"
            >
              <Text variant="semiBoldText11White">{batter?.runsScored}</Text>
              <Text variant="semiBoldText11White">{batter?.ballsFaced}</Text>
            </HStack>
          </HStack>
        ))}
      </VStack>
    );
  };

  const RenderBowlers = ({ bowlersData }: { bowlersData: CurrentBowler[] }) => {
    return (
      <VStack flex={1} gap={5}>
        {bowlersData.map((bowler, index) => (
          <HStack
            key={index}
            alignItems="center"
            justifyContent="space-between"
          >
            <HStack alignItems="center" gap={5} flex={1}>
              <Text variant="semiBoldText11White">{bowler?.bowlerName}</Text>
            </HStack>
            <HStack alignItems="center" gap={20} flex={1}>
              <Text variant="semiBoldText11White">{`${bowler?.wickets}-${bowler?.runsGiven}`}</Text>
              <Text variant="semiBoldText11White" fontWeight={300}>
                {bowler?.overs}
              </Text>
            </HStack>
          </HStack>
        ))}
      </VStack>
    );
  };

  const TeamScores = ({ team }: { team: "1" | "2" }) => {
    const logoKey = team === "1" ? "team1LogoPath" : "team2LogoPath";
    const teamName = team === "1" ? "team1Name" : "team2Name";
    const runs =
      team === "1"
        ? scoreCardSummary?.team1Score
        : scoreCardSummary?.team2Score;
    const overs =
      team === "1"
        ? scoreCardSummary?.team1Overs
        : scoreCardSummary?.team2Overs;
    const wickets =
      team === "1"
        ? scoreCardSummary?.team1Wickets
        : scoreCardSummary?.team2Wickets;

    const teamOvers1 = team === "1" ? "team1Overs1" : "team2Overs1";
    const teamOvers2 = team === "1" ? "team1Overs2" : "team2Overs2";

    const teamScore1 = team === "1" ? "team1Score1" : "team2Score1";
    const teamScore2 = team === "1" ? "team1Score2" : "team2Score2";

    const teamWickets1 = team === "1" ? "team1Wickets1" : "team2Wickets1";
    const teamWickets2 = team === "1" ? "team1Wickets2" : "team2Wickets2";

    return (
      <HStack
        alignItems="center"
        justifyContent="space-between"
        flex={1}
        gap={5}
      >
        <HStack alignItems="center" gap={7} flex={1}>
          {/* <FastImage
            source={{
              uri: getProfileImageUrl(scoreCardSummary?.[logoKey] ?? ""),
            }}
            style={{ height: 30, width: 30, borderRadius: 30 }}
          /> */}

          <Avatar
            logoFilePath={scoreCardSummary?.[logoKey] ?? ""}
            size={30}
            title={scoreCardSummary?.[teamName]}
            fontSize={13}
          />

          <Text variant="semiBoldText11White" numberOfLines={1}>
            {scoreCardSummary?.[teamName]}
          </Text>
        </HStack>
        <ConditionalRender
          condition={scoreCardSummary?.seriesType !== "Test"}
          ifTrue={
            <HStack gap={7}>
              <Text variant="semiBoldText11White">{`${runs}/${wickets}`}</Text>
              <Text variant="semiBoldText11White">{`(${overs})`}</Text>
            </HStack>
          }
          ifFalse={
            <HStack>
              {scoreCardSummary?.[teamOvers1] != "0.0" && (
                <Text variant="semiBoldText11White">{`${
                  scoreCardSummary?.[teamScore1]
                }${
                  (scoreCardSummary?.[teamWickets1] ?? 0) < 10
                    ? `/${scoreCardSummary?.[teamWickets1] ?? ""}`
                    : ""
                }  ${
                  (scoreCardSummary?.[teamWickets1] ?? 0) < 10 &&
                  (scoreCardSummary?.currentInnings ?? 0) >
                    (team === "1" ? 1 : 2)
                    ? "d"
                    : ""
                }`}</Text>
              )}
              {scoreCardSummary?.[teamOvers2] != "0.0" && (
                <Text variant="semiBoldText11White">{`&  ${
                  scoreCardSummary?.[teamScore2]
                }${
                  (scoreCardSummary?.[teamWickets2] ?? 0) < 10
                    ? `/${scoreCardSummary?.[teamWickets2] ?? ""}`
                    : ""
                } ${
                  (scoreCardSummary?.[teamWickets2] ?? 0) < 10 &&
                  scoreCardSummary?.isFollowon &&
                  (team === "1"
                    ? (scoreCardSummary?.isCompleted ?? 0) > 0
                    : (scoreCardSummary?.currentInnings ?? 0) > 3)
                    ? "d"
                    : ""
                } ${
                  (scoreCardSummary?.[teamWickets2] ?? 0) < 10 &&
                  scoreCardSummary?.isFollowon &&
                  team === "1"
                    ? (scoreCardSummary?.currentInnings ?? 0) > 2
                    : (scoreCardSummary?.isCompleted ?? 0) > 0
                    ? "d"
                    : ""
                }`}</Text>
              )}
            </HStack>
          }
        />
      </HStack>
    );
  };

  const CompletedTeamScores = ({
    team,
    innings,
  }: {
    team: "1" | "2";
    innings?: "3" | "4";
  }) => {
    const logoKey = team === "1" ? "team1LogoPath" : "team2LogoPath";
    const teamName = team === "1" ? "team1Name" : "team2Name";
    const runs =
      team === "1"
        ? scoreCardSummary?.team1Score
        : scoreCardSummary?.team2Score;
    const overs =
      team === "1"
        ? scoreCardSummary?.team1Overs
        : scoreCardSummary?.team2Overs;
    const wickets =
      team === "1"
        ? scoreCardSummary?.team1Wickets
        : scoreCardSummary?.team2Wickets;

    let battersKey: keyof ScoreCardSummaryProps = "team1TopBatsman";
    let bowlersKey: keyof ScoreCardSummaryProps = "team1TopBowlers";
    let teamOvers: keyof ScoreCardSummaryProps = "team1Overs2";
    let teamScore: keyof ScoreCardSummaryProps = "team1Score1";
    let teamWickets: keyof ScoreCardSummaryProps = "team1Wickets";

    if (scoreCardSummary?.seriesType !== "Test") {
      battersKey = team === "1" ? "team1TopBatsman" : "team2TopBatsman";
      bowlersKey = team === "1" ? "team2TopBowlers" : "team1TopBowlers";
    } else {
      if (team === "1" && !innings) {
        battersKey = "team1TopBatsman";
        bowlersKey = "team2TopBowlers";
        teamOvers = "team1Overs1";
        teamScore = "team1Score1";
        teamWickets = "team1Wickets1";
      } else if (team === "2" && !innings) {
        battersKey = "team2TopBatsman";
        bowlersKey = "team1TopBowlers";
        teamOvers = "team2Overs1";
        teamScore = "team2Score1";
        teamWickets = "team2Wickets1";
      } else if (team === "1" && innings === "3") {
        battersKey = "team1TopBatsman2";
        bowlersKey = "team2TopBowlers2";
        teamOvers = "team1Overs2";
        teamScore = "team1Score2";
        teamWickets = "team1Wickets2";
      } else if (team === "2" && innings === "4") {
        battersKey = "team2TopBatsman2";
        bowlersKey = "team1TopBowlers2";
        teamOvers = "team2Overs2";
        teamScore = "team2Score2";
        teamWickets = "team2Wickets2";
      }
    }

    return (
      <VStack>
        <HStack
          alignItems="center"
          justifyContent="space-between"
          bg={newDesignColors.white}
          borderRadius={10}
          p={3}
        >
          <HStack alignItems="center" gap={7}>
            {/* <FastImage
              source={{
                uri: getProfileImageUrl(scoreCardSummary?.[logoKey] ?? ""),
              }}
              style={{ height: 30, width: 30, borderRadius: 30 }}
            /> */}

            <Avatar
              logoFilePath={scoreCardSummary?.[logoKey] ?? ""}
              size={30}
              title={scoreCardSummary?.[teamName]}
              fontSize={13}
            />

            <Text variant="boldText12Black">
              {scoreCardSummary?.[teamName]}
            </Text>
          </HStack>
          <ConditionalRender
            condition={scoreCardSummary?.seriesType !== "Test"}
            ifTrue={
              <HStack gap={7}>
                <Text variant="boldText12Black">{`${runs}/${wickets}`}</Text>
                <Text variant="boldText12Black">{`(${overs})`}</Text>
              </HStack>
            }
            ifFalse={
              <HStack gap={7}>
                <Text variant="boldText12Black">{`${scoreCardSummary?.[teamScore]}/${scoreCardSummary?.[teamWickets]}`}</Text>
                <Text variant="boldText12Black">{`(${scoreCardSummary?.[teamOvers]})`}</Text>
              </HStack>
            }
          />
        </HStack>
        <HStack flex={1} gap={10} py={10}>
          <RenderBatters battersData={scoreCardSummary?.[battersKey] ?? []} />
          <RenderBowlers bowlersData={scoreCardSummary?.[bowlersKey] ?? []} />
        </HStack>
      </VStack>
    );
  };

  useEffect(() => {
    let intervalId: NodeJS.Timeout | undefined;

    const fetchData = async () => {
      if (selectedMatch) {
        if (isFirstFetch.current && !scoreCardSummary) {
          setLoading(true);
        }
        await dispatch(
          getScoreCardSummaryThunk({
            clubId: selectedMatch.clubId,
            matchId: selectedMatch.matchId,
          })
        );
        if (isFirstFetch.current) {
          setLoading(false);
          isFirstFetch.current = false; // Set to false after the first fetch
        }
      }
    };

    if (isFocused) {
      fetchData(); // Initial call
      intervalId = setInterval(fetchData, 30000); // Repeat every 30 seconds
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId); // Cleanup interval on unmount or dependency change
      }
    };
  }, [selectedMatch, isFocused, dispatch]);

  const actionSheetItems = useMemo(
    () => [
      {
        title: `Share as a Post`,
        action: () => {
          let scorecardLink = `${RESOURCE_URL}/viewScorecard.do?&matchId=${
            selectedMatch?.matchId
          }&clubId=${Number(selectedMatch?.clubId)}`;

          navigation.navigate("ManagePostScreen", {
            mode: "Add",
            clubId: `${selectedMatch?.clubId}`,
            matchId: `${selectedMatch?.matchId}`,
            post: `Hey! Check this match between ${matchInfoHeaders?.teamOneName} and ${matchInfoHeaders?.teamTwoName} on CricClubs. <br>Scorecard: <a href="${scorecardLink}" target="_new"> ${scorecardLink} </a>`,
            onSuccess: () =>
              navigation.navigate("HOME_TABS", { screen: HOME_SCREEN }),
          });
        },
        imageSource: "",
      },
      {
        title: `Share Externally`,
        action: () => {
          viewShotRef.current?.captureHandler();
        },
        imageSource: "",
      },
    ],
    []
  );

  return (
    // <ConditionalRender
    //   condition={isFocused}
    //   ifTrue={
    <ConditionalRender
      condition={loading}
      ifTrue={
        <View h={200}>
          <LoaderComponent />
        </View>
      }
      ifFalse={
        <ConditionalRender
          condition={!!scoreCardSummary}
          ifTrue={
            <ScrollView pb={50}>
              <HStack
                px={13}
                py={15}
                alignItems="center"
                justifyContent="space-between"
              >
                <HStack gap={15}>
                  {scoreCardSummaryColors?.map((item, index) => (
                    <Pressable
                      key={index}
                      onPress={() => setScoreCardSummaryColor(item)}
                      h={20}
                      w={20}
                      bg={item}
                      borderRadius={20}
                    ></Pressable>
                  ))}
                </HStack>
                <Pressable onPress={() => actionSheetRef.current?.open()}>
                  <Image
                    source={require("../../../assets/icons/share.png")}
                    h={20}
                    w={20}
                    alt=""
                  />
                </Pressable>
              </HStack>
              <ScrollView flexGrow={1}>
                <ViewShotComponent
                  title="Score Card Summary"
                  // message="Check out this Score Card Summary!"
                  message={`Check out this Score Card Summary!\n${RESOURCE_URL}/viewScorecard.do?&matchId=${
                    selectedMatch?.matchId
                  }&clubId=${Number(selectedMatch?.clubId)}`}
                  ref={viewShotRef}
                >
                  <VStack bg={scoreCardSummaryColor} p={8} gap={10}>
                    {scoreCardSummary?.isCompleted === 0 && (
                      <HStack
                        alignItems="center"
                        justifyContent="space-between"
                      >
                        <Text variant="semiBoldText11White">
                          {moment(
                            scoreCardSummary?.matchDate,
                            "MM/DD/YYYY"
                          ).format("MMM DD, YYYY") ?? ""}
                        </Text>
                        <HStack alignItems="center">
                          <View
                            w={3}
                            h={3}
                            mr={6}
                            borderRadius={"$full"}
                            bg={newDesignColors.red}
                          />
                          <Text variant="mediumText12Red">{t("LIVE")}</Text>
                        </HStack>
                      </HStack>
                    )}

                    {/* // Match details */}

                    <HStack gap={10} flex={1} alignItems="center">
                      {/* <FastImage
                        source={{
                          uri: getProfileImageUrl(
                            scoreCardSummary?.leagueLogoPath ?? ""
                          ),
                        }}
                        style={{ height: 50, width: 50, borderRadius: 50 }}
                      /> */}

                      <Avatar
                        logoFilePath={scoreCardSummary?.leagueLogoPath ?? ""}
                        size={30}
                        title={decode(scoreCardSummary?.leagueName)}
                        fontSize={13}
                      />

                      <VStack justifyContent="center" flex={1}>
                        <Text
                          variant="textMediumSemiBoldWhite"
                          numberOfLines={1}
                        >
                          {decode(scoreCardSummary?.leagueName)}
                        </Text>
                        <Text variant="semiBoldText11White" numberOfLines={1}>
                          {scoreCardSummary?.seriesName}
                        </Text>
                      </VStack>
                    </HStack>

                    <VStack>
                      <ConditionalRender
                        condition={scoreCardSummary?.isCompleted === 1}
                        ifTrue={
                          <VStack>
                            <CompletedTeamScores team="1" />
                            <CompletedTeamScores team="2" />
                            {scoreCardSummary?.seriesType === "Test" &&
                              (Number(scoreCardSummary?.team1Overs2) ?? 0) >
                                0 &&
                              scoreCardSummary?.isFollowon === 0 && (
                                <CompletedTeamScores team={"1"} innings={"3"} />
                              )}
                            {scoreCardSummary?.seriesType === "Test" &&
                              (Number(scoreCardSummary.team2Overs2) ?? 0) >
                                0 && (
                                <CompletedTeamScores team={"2"} innings={"4"} />
                              )}
                            {scoreCardSummary?.seriesType === "Test" &&
                              (Number(scoreCardSummary?.team1Overs2) ?? 0) >
                                0 &&
                              scoreCardSummary?.isFollowon === 1 && (
                                <CompletedTeamScores team={"1"} innings={"3"} />
                              )}
                            <View
                              bg={newDesignColors.white}
                              borderRadius={8}
                              alignItems="center"
                              p={5}
                              mt={5}
                              mb={20}
                            >
                              <Text
                                variant="bold15Black"
                                textAlign="center"
                                numberOfLines={2}
                              >
                                {scoreCardSummary?.matchResult}
                              </Text>
                            </View>
                            <View alignItems="center" mb={5}>
                              <Image
                                source={require("../../../assets/icons/logo1.png")}
                                h={30}
                                w={200}
                                alt=""
                              />
                            </View>
                          </VStack>
                        }
                        ifFalse={
                          <VStack>
                            <View
                              bg={newDesignColors.white}
                              borderRadius={8}
                              alignItems="center"
                              p={5}
                            >
                              <Text
                                variant="bold15Black"
                                textAlign="center"
                                numberOfLines={2}
                              >
                                {scoreCardSummary?.tossResult}
                              </Text>
                            </View>
                            <VStack gap={10} py={10}>
                              <TeamScores team="1" />
                              <TeamScores team="2" />
                            </VStack>
                            <HStack
                              justifyContent="space-between"
                              alignItems="center"
                              borderTopWidth={1}
                              borderTopColor={newDesignColors.white}
                              py={10}
                            >
                              {scoreCardSummary?.currentBatsman && (
                                <HStack gap={5}>
                                  <Text variant="semiBoldText11White">
                                    {
                                      scoreCardSummary?.currentBatsman
                                        ?.batsmanName
                                    }
                                  </Text>
                                  <Text variant="semiBoldText11White">{`${scoreCardSummary?.currentBatsman?.runsScored}/${scoreCardSummary?.currentBatsman?.ballsFaced}`}</Text>
                                </HStack>
                              )}
                              {scoreCardSummary?.currentRunner && (
                                <HStack gap={5}>
                                  <Text variant="semiBoldText11White">
                                    {
                                      scoreCardSummary?.currentRunner
                                        ?.batsmanName
                                    }
                                  </Text>
                                  <Text variant="semiBoldText11White">{`${scoreCardSummary?.currentRunner?.runsScored}/${scoreCardSummary?.currentRunner?.ballsFaced}`}</Text>
                                </HStack>
                              )}
                            </HStack>
                            {scoreCardSummary?.currentBowler && (
                              <HStack gap={5}>
                                <Text variant="semiBoldText11White">
                                  {scoreCardSummary?.currentBowler?.bowlerName}
                                </Text>
                                <Text variant="semiBoldText11White">{`${scoreCardSummary?.currentBowler?.overs}-${scoreCardSummary?.currentBowler?.maidens}-${scoreCardSummary?.currentBowler?.runsGiven}-${scoreCardSummary?.currentBowler?.wickets}`}</Text>
                              </HStack>
                            )}
                            {scoreCardSummary?.matchStatus && (
                              <View
                                bg={newDesignColors.white}
                                borderRadius={8}
                                alignItems="center"
                                p={5}
                                mt={20}
                              >
                                <Text variant="bold15Black">
                                  {scoreCardSummary?.matchStatus}
                                </Text>
                              </View>
                            )}
                          </VStack>
                        }
                      />
                    </VStack>
                  </VStack>
                </ViewShotComponent>
              </ScrollView>

              <ActionSheetComponent
                ref={actionSheetRef}
                actionSheetItems={actionSheetItems}
              />

              {/* <AdScreen
                adUnitId={stickyFooterAdUnitId[0].id}
                sizes={stickyFooterAdUnitId[0].sizes}
                style={{ marginVertical: 10 }}
              /> */}
            </ScrollView>
          }
          ifFalse={
            <EmptyDataComponent
              title={t("SCORECARD_SUMMARY_EMPTY")}
              hideImage
            />
          }
        />
      }
    />
    //   }
    //   ifFalse={<LoaderComponent />}
    // />
  );
});
