import {
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import { capitalize } from "lodash";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Dimensions, Platform } from "react-native";
import { useSelector } from "react-redux";
import { convertBallsToOvers } from "../../screens/MyGamesScreen/MatchesScreen/MatchesScreen.helpers";
import { getIsBeginFixtureCardAnimation } from "../../store/selector";
import { MyMatchDetails } from "../../store/slices/myMatchesSlice";
import { newDesignColors } from "../../styles/colors";
import {
  convertToTimeString,
  formatDate,
  formatTime,
  getMatchType,
  openYoutubeUrl,
} from "../../utils/common";
import { ConditionalRender } from "../ConditionalRender";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { TeamComponentV1 } from "./TeamComponentV1";

interface FixtureCardComponentProps {
  item: MyMatchDetails;
  onPress?: (data: any) => void;
  seriesName: string;
  date: string;
  time?: string;
  t1Logo: string;
  t2Logo: string;
  t1Name: string;
  t2Name: string;
  groundName: string | null;
  isComplete: number;
  result: string;
  lastUpdated: string;
  t1_1total: number;
  t1_2total: number;
  t2_1total: number;
  t2_2total: number;
  t1_1overs: string;
  t1_2overs: string;
  t2_1overs: string;
  t2_2overs: string;
  t1_1wickets: number;
  t1_2wickets: number;
  t2_1wickets: number;
  t2_2wickets: number;
  overs?: number;
  canDelete?: boolean;
  seriesType?: string;
  showAnimation?: boolean;
  status: string;
  showTeam1Scores?: boolean;
  showTeam2Scores?: boolean;
  t1total?: number;
  t2total?: number;
  t1overs?: string;
  t2overs?: string;
  t1wickets?: number;
  t2wickets?: number;
  onClickMore?: () => void;
  t2RevisedOvers?: number;
  liveStreamingLink?: string;
  onPressYoutube?: (data: string[]) => void;
}

const width = Dimensions.get("window").width;

export const getTotalBalls = (overs: string, ballsPerOver: number): number => {
  const [completedOvers, currentBalls] = overs?.split(".")?.map(Number);
  return completedOvers * ballsPerOver + (currentBalls || 0);
};

export const FixtureCardComponent = ({
  item,
  onPress,
  date,
  groundName,
  isComplete,
  lastUpdated,
  overs,
  result,
  seriesName,
  t1Logo,
  t1Name,
  t1_1total,
  t1_1wickets,
  t1_2total,
  t1_2wickets,
  t2Logo,
  t2Name,
  t2_1total,
  t2_1wickets,
  t2_2total,
  t2_2wickets,
  time,
  t1_1overs,
  t1_2overs,
  t2_1overs,
  t2_2overs,
  t1overs,
  t1total,
  t1wickets,
  t2total,
  t2wickets,
  t2overs,
  status,
  seriesType,
  t2RevisedOvers,
  showAnimation = false,
  showTeam1Scores = true,
  showTeam2Scores = true,
}: FixtureCardComponentProps) => {
  const [isVisible, setIsVisible] = useState(true);
  const [areTeamsVisible, setAreTeamsVisible] = useState(false); // Track if team components should be shown
  const beginAnimation = useSelector(getIsBeginFixtureCardAnimation);
  const opacity = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  const ballsPerOver = useMemo(() => {
    if (seriesType === "100b") return 5;
    else return 6;
  }, [seriesType]);

  const hideHStack = () => {
    setIsVisible(false);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 100,
        useNativeDriver: Platform.OS !== "web",
      }),
    ]).start();
  };

  const showHStack = () => {
    setIsVisible(true);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: Platform.OS !== "web",
      }),
    ]).start();
  };

  useEffect(() => {
    if (showAnimation) {
      if (beginAnimation) {
        hideHStack();
      } else {
        showHStack();

        // Delay rendering team components after animation completes
      }
    }
  }, [beginAnimation]);

  const Teams = () => {
    if (seriesType === "Test") {
      return (
        <View style={{ marginVertical: 10, gap: 10, flex: 1 }}>
          <TeamComponentV1
            logo={t1Logo}
            teamName={t1Name}
            inning1Details={
              showTeam1Scores
                ? {
                    score: `${t1_1total}/${t1_1wickets}`,
                    // overs: `(${t1_1overs}${overs ? `/${overs}` : ""} OV)`,
                    overs: "",
                  }
                : undefined
            }
            inning2Details={
              showTeam1Scores
                ? {
                    score: `${t1_2total}/${t1_2wickets}`,
                    // overs: `(${t1_2overs}${overs ? `/${overs}` : ""} OV)`,
                    overs: "",
                  }
                : undefined
            }
            showTeam2Details={!!t1_2total}
          />
          <TeamComponentV1
            logo={t2Logo}
            teamName={t2Name}
            inning1Details={
              showTeam2Scores
                ? {
                    score: `${t2_1total}/${t2_1wickets}`,
                    // overs: `(${t2_1overs}${overs ? `/${overs}` : ""} OV)`,
                    overs: "",
                  }
                : undefined
            }
            inning2Details={
              showTeam2Scores
                ? {
                    score: `${t2_2total}/${t2_2wickets}`,
                    // overs: `(${t2_2overs}${overs ? `/${overs}` : ""} OV)`,
                    overs: "",
                  }
                : undefined
            }
            showTeam2Details={!!t2_2total}
          />
        </View>
      );
    } else {
      return (
        <View style={{ marginVertical: 10, gap: 10, flex: 1 }}>
          <TeamComponentV1
            logo={t1Logo}
            teamName={t1Name}
            inning1Details={
              showTeam1Scores
                ? {
                    score: `${t1total}/${t1wickets}`,
                    overs:
                      seriesType === "100b"
                        ? `(${getTotalBalls(t1overs, 5)}/${overs * 5}b)`
                        : `(${t1overs}${overs ? `/${overs}` : ""} OV)`,
                  }
                : undefined
            }
          />
          <TeamComponentV1
            logo={t2Logo}
            teamName={t2Name}
            inning1Details={
              showTeam2Scores
                ? {
                    score: `${t2total}/${t2wickets}`,
                    overs:
                      seriesType === "100b"
                        ? t2RevisedOvers
                          ? `(${getTotalBalls(t2overs, 5)}/${t2RevisedOvers}b)`
                          : `(${getTotalBalls(t2overs, 5)}/${overs * 5}b)`
                        : `(${t2overs}${
                            t2RevisedOvers
                              ? `/${convertBallsToOvers(t2RevisedOvers)}`
                              : overs
                              ? `/${overs}`
                              : ""
                          } OV)`,
                  }
                : undefined
            }
          />
        </View>
      );
    }
  };

  const TimeLine = () => (
    <HStack alignItems="center" justifyContent="space-between" gap={5}>
      {isComplete === 1 || (!isComplete && result && seriesType === "Test") ? (
        <HtmlEntitiesText
          text={result}
          style={{ textAlign: "left", flex: 1 }}
          variant="mediumText9DotColor"
        />
      ) : lastUpdated ? (
        <HStack>
          <Text textAlign="left" variant="mediumText9DotColor">
            {t("LAST_UPDATED")}
          </Text>
          <Text textAlign="left" variant="mediumText9Orange">
            {` ${lastUpdated}`}
          </Text>
        </HStack>
      ) : (
        <Text>{""}</Text>
      )}
      <VStack>
        <HtmlEntitiesText
          text={getMatchType(item?.matchType)}
          variant="mediumText9Grey1"
          style={{ textAlign: "right" }}
        />
      </VStack>
    </HStack>
  );

  return (
    <Pressable
      mx={13}
      mb={12}
      px={13}
      py={10}
      borderWidth={1}
      borderRadius={15}
      position={"relative"}
      flex={1}
      flexGrow={1}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
      onPress={() => {
        onPress?.(item);
      }}
    >
      <ConditionalRender
        condition={isVisible}
        ifTrue={
          <View
            style={{
              // opacity: opacity, // Bind animated opacity
              flex: 1,
            }}
          >
            <HStack alignItems="center" justifyContent="space-between">
              <Text
                variant="mediumText11Orange"
                flex={1}
                numberOfLines={1}
                mr={10}
              >
                {seriesName}
              </Text>
              <ConditionalRender
                condition={isComplete === 1}
                ifTrue={
                  <Text variant="mediumText11Green">{t("COMPLETED")}</Text>
                }
                ifFalse={
                  <ConditionalRender
                    condition={!!status}
                    ifTrue={
                      <HStack alignItems="center">
                        <View
                          w={3}
                          h={3}
                          mr={6}
                          borderRadius={"$full"}
                          bg={newDesignColors.red}
                        />
                        <Text variant="semiBoldText11Red">
                          {status?.length > 0 ? capitalize(status) : t("LIVE")}
                        </Text>
                      </HStack>
                    }
                    ifFalse={<></>}
                  />
                }
              />
            </HStack>

            <HStack mt={8} w={width - 56} alignItems="flex-start">
              {date && (
                <Text variant="mediumText11DotColor">
                  {formatDate({
                    dateString: date,
                  })}
                </Text>
              )}
              {time && (
                <HStack alignItems="center" mx={6}>
                  <View
                    w={3}
                    h={3}
                    mr={6}
                    borderRadius={"$full"}
                    bg={newDesignColors.dotColor}
                  />
                  <Text variant="mediumText11DotColor">
                    {/* {convertToTimeString(time)} */}
                    {formatTime(time)}
                  </Text>
                </HStack>
              )}
              {groundName && (
                <HStack maxWidth={"60%"}>
                  <View
                    w={3}
                    h={3}
                    mr={6}
                    mt={7}
                    borderRadius={"$full"}
                    bg={newDesignColors.dotColor}
                  />
                  <Text variant="mediumText11DotColor">{groundName}</Text>
                </HStack>
              )}
            </HStack>
            <Teams />
            <TimeLine />
          </View>
        }
        ifFalse={
          <View
            style={{
              flex: 1,
            }}
          >
            <Teams />
            <TimeLine />
          </View>
        }
      />
      {/* Delay rendering of team components */}
    </Pressable>
  );
};

export const FixtureCardComponent2 = ({
  item,
  onPress,
  date,
  groundName,
  isComplete,
  lastUpdated,
  overs,
  result,
  seriesName,
  t1Logo,
  t1Name,
  t1_1total,
  t1_1wickets,
  t1_2total,
  t1_2wickets,
  t2Logo,
  t2Name,
  t2_1total,
  t2_1wickets,
  t2_2total,
  t2_2wickets,
  time,
  seriesType,
  t1_1overs,
  t1_2overs,
  t2_1overs,
  t2_2overs,
  status,
  t1overs,
  t1total,
  t1wickets,
  t2overs,
  t2total,
  t2wickets,
  canDelete,
  onClickMore,
  liveStreamingLink,
  onPressYoutube,
}: FixtureCardComponentProps) => {
  const Teams = () =>
    seriesType === "Test" ? (
      <View flex={1} mt={8} gap={10}>
        <View flex={1} mt={10} mb={15}>
          <TeamComponentV1
            logo={t1Logo}
            teamName={t1Name}
            inning1Details={{
              score: `${t1_1total}/${t1_1wickets}`,
              // overs: `(${t1_1overs} OV)`,
              overs: "",
            }}
            inning2Details={{
              score: `${t1_2total}/${t1_2wickets}`,
              // overs: `(${t1_2overs} OV)`,
              overs: "",
            }}
            showTeam2Details={!!t1_2total}
          />
        </View>
        <TeamComponentV1
          logo={t2Logo}
          teamName={t2Name}
          inning1Details={{
            score: `${t2_1total}/${t2_1wickets}`,
            // overs: `(${t2_1overs} OV)`,
            overs: "",
          }}
          inning2Details={{
            score: `${t2_2total}/${t2_2wickets}`,
            // overs: `(${t2_2overs} OV)`,
            overs: "",
          }}
          showTeam2Details={!!t2_2total}
        />
      </View>
    ) : (
      <View flex={1} mt={8} gap={10}>
        <View flex={1} mt={10} mb={15}>
          <TeamComponentV1
            logo={t1Logo}
            teamName={t1Name}
            inning1Details={{
              score: `${t1total}/${t1wickets}`,
              overs: `(${t1overs}${overs ? `/${overs}` : ""} OV)`,
            }}
          />
        </View>
        <TeamComponentV1
          logo={t2Logo}
          teamName={t2Name}
          inning1Details={{
            score: `${t2total}/${t2wickets}`,
            overs: `(${t2overs}${overs ? `/${overs}` : ""} OV)`,
          }}
        />
      </View>
    );

  const TimeLine = () => (
    <HStack
      mt={10}
      alignItems="center"
      justifyContent="space-between"
      gap={5}
      flex={1}
    >
      {isComplete === 1 ? (
        <HtmlEntitiesText
          text={result}
          variant="mediumText9DotColor"
          style={{ flex: 1 }}
        />
      ) : (
        <HStack alignItems="center">
          <Text textAlign="center" variant="mediumText9DotColor">
            {`${t("LAST_SCORED")}`}
          </Text>
          <Text textAlign="center" variant="mediumText9Red">
            {` ${lastUpdated}`}
          </Text>
        </HStack>
      )}
      <Text variant="mediumText9DotColor">{getMatchType(item?.matchType)}</Text>
    </HStack>
  );

  return (
    <Pressable
      mx={13}
      mb={12}
      px={13}
      py={10}
      borderWidth={1}
      borderRadius={15}
      position={"relative"}
      flexGrow={1}
      bg={newDesignColors.white}
      borderColor={newDesignColors.borderColor}
      onPress={() => {
        onPress?.(item);
      }}
    >
      <VStack flex={1}>
        <Text
          flexWrap="wrap"
          maxWidth={width - 150}
          variant="mediumText12Orange"
        >
          {seriesName}
        </Text>

        <HStack mt={8}>
          {date && (
            <Text variant="mediumText11DotColor">
              {formatDate({
                dateString: date,
                format: "MMM DD, YYYY",
              })}
            </Text>
          )}
          {time && (
            <HStack alignItems="center" mx={6}>
              <View
                w={3}
                h={3}
                mr={6}
                borderRadius={"$full"}
                bg={newDesignColors.dotColor}
              />
              <Text variant="mediumText11DotColor">
                {convertToTimeString(time)}
              </Text>
            </HStack>
          )}
          {groundName && (
            <HStack alignItems="center" flex={1}>
              <View
                w={3}
                h={3}
                mx={6}
                borderRadius={"$full"}
                bg={newDesignColors.dotColor}
              />
              <Text variant="mediumText11DotColor">{groundName}</Text>
            </HStack>
          )}
        </HStack>
        <Teams />
        <TimeLine />
        <View
          style={{
            top: 0,
            right: 0,
            alignItems: "center",
            position: "absolute",
          }}
        >
          <HStack gap={8} alignItems="center">
            {liveStreamingLink && (
              <Pressable
                onPress={() => {
                  const urlArray = liveStreamingLink?.split(",");

                  if (urlArray?.length === 1) {
                    openYoutubeUrl(urlArray[0]);
                  } else {
                    onPressYoutube?.(urlArray);
                  }
                }}
              >
                <Image
                  w={17}
                  h={17}
                  alt=""
                  source={require("../../../assets/icons/youtube_icon.png")}
                />
              </Pressable>
            )}
            <ConditionalRender
              condition={isComplete === 1}
              ifTrue={<Text variant="mediumText12Green">{t("COMPLETED")}</Text>}
              ifFalse={
                <ConditionalRender
                  condition={!!status}
                  ifTrue={
                    <HStack alignItems="center">
                      <View
                        w={3}
                        h={3}
                        mr={6}
                        borderRadius={"$full"}
                        bg={newDesignColors.red}
                      />
                      <Text variant="semiBoldText11Red">
                        {status?.length > 0 ? capitalize(status) : t("LIVE")}
                      </Text>
                    </HStack>
                  }
                  ifFalse={<></>}
                />
              }
            />

            {canDelete && (
              <Pressable onPress={onClickMore}>
                <Image
                  w={16}
                  h={18}
                  alt=""
                  source={require("../../../assets/icons/more.png")}
                />
              </Pressable>
            )}
          </HStack>
        </View>
      </VStack>
    </Pressable>
  );
};
