import {
  FlatList,
  HStack,
  Image,
  Spinner,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Animated, Easing, Platform } from "react-native";
import { CricketController } from "../../controllers/CricketController";
import { BallObject, IdValue } from "../../interfaces/ScoringInterface";
import {
  getActionsData,
  getAllBallsClientIds,
  getAllInningsData,
  getBattingTeamName,
  getBowlerData,
  getBowlingTeamName,
  getBowlingTeamPlayers,
  getCurrentInningNumber,
  getCurrentMatchBalls,
  getIsSuperOverClicked,
  getLiveMatchDetails,
  getPrevBowlerData,
} from "../../store/selector";
import { ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";
import {
  calculateRunsForExtras,
  eliminateCountBalls,
  getAvailableBowlingTeamPlayers,
} from "../../utils/cricketUtils";
import { triggerForceUpdateForCreateBall } from "../../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { rcc } from "../../utils/perf-improvement/useRenderCounter";
import { useSelectiveForceUpdate } from "../../utils/perf-improvement/useSelectiveForceUpdate";
import { scale } from "../../utils/scale";
import {
  BOWLER,
  PREV_BOWLER,
  SELECT_BOWLER,
  SELECT_PREV_BOWLER,
} from "../../utils/strings";
import { ConditionalRender } from "../ConditionalRender";
import { getTeamScores } from "../ScoringCard";
import { SelectPlayerModal } from "../SelectPlayerModal";
import { BowlerStats } from "./BowlerStats";
import {
  bowlingHeaderData,
  bowlingHeaderDataWidth,
} from "./BowlingStats.constants";
import { ballColorHandler, getLastSavedBall } from "./BowlingStats.helpers";

const balltypes = [
  "Auto Comment Ball",
  "Bowler Run-up Start",
  "Bowler Run-up Stop",
];

export default function FastSpinner() {
  const rotateValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotateValue, {
        toValue: 1,
        duration: 500, // Increase speed (default ~1000ms)
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== "web",
      })
    ).start();
  }, []);

  const rotateAnimation = rotateValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <Animated.View style={{ transform: [{ rotate: rotateAnimation }] }}>
      <Spinner size={10} color={newDesignColors.primaryColor} />
    </Animated.View>
  );
}

export const BowlingStats = () => {
  useSelectiveForceUpdate(rcc.scoring.bowlingStats);
  const cricketController = new CricketController();

  const isLoading = useGlSelector(
    (state: ReducerState) => state.continueScoring.meta.isLoading
  );

  const clientIds = useGlSelector(getAllBallsClientIds);

  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [playerRole, setPlayerRole] = useState("");

  const actionsData = useGlSelector(getActionsData);
  const bowlerDetails = useGlSelector(getBowlerData);
  const matchData = useGlSelector(getLiveMatchDetails);
  const ballsData = useGlSelector(getCurrentMatchBalls);
  const allInningsData = useGlSelector(getAllInningsData);
  const prevBowlerDetails = useGlSelector(getPrevBowlerData);
  const battingTeamName = useGlSelector(getBattingTeamName);
  const bowlingTeamName = useGlSelector(getBowlingTeamName);
  const bowlingTeamPlayers = useGlSelector(getBowlingTeamPlayers);
  const isSuperOverClicked = useGlSelector(getIsSuperOverClicked);
  const currentInningsNumber = useGlSelector(getCurrentInningNumber);

  const flatListRef = useRef<typeof FlatList>(null);

  // TODO glRedux
  const currentRunningOver = [
    ...useGlSelector(
      (state: ReducerState) => state.continueScoring.currentRunningOver
    ),
  ]
    ?.sort((a, b) => (a?.ball ?? 0) - (b?.ball ?? 0))
    ?.filter((item) => !balltypes?.includes(item?.ballType));

  const flatListData = useMemo(
    () => eliminateCountBalls(currentRunningOver),
    [currentRunningOver]
  );


  const lastSavedBallObject = useMemo(
    () => getLastSavedBall({ ballsData, currentInningsNumber }),
    [ballsData, currentInningsNumber]
  );

  const renderItem = useCallback(
    ({ item }: { item: BallObject }) => {
      return (
        <VStack gap={4} mr={10} alignItems="center">
          <VStack
            h={26}
            minWidth={26}
            borderRadius={26}
            alignItems="center"
            justifyContent="center"
            style={{ ...ballColorHandler(item, clientIds ?? []) }}
          >
            <Text
              variant="mediumText12Black"
              color={
                item?.isSaved ? newDesignColors.white : newDesignColors.black
              }
              fontSize={10}
              textAlign="center"
              flexWrap="wrap"
              flexShrink={1}
            >
              {calculateRunsForExtras({
                ballType: item?.ballType,
                runs: item?.runs ?? 0,
                outMethod: item?.outMethod,
              })}
            </Text>
          </VStack>

          <Text variant="mediumTextBlack" fontSize={10}>
            {matchData?.seriesType == "100b"
              ? (item?.over ?? 0) * 5 + (item?.ball ?? 0)
              : `${item?.over}.${item?.ball}`}
          </Text>
        </VStack>
      );
    },
    [clientIds]
  );

  const onClickHandleSave = async ({
    selectedPlayer,
    overType,
  }: {
    selectedPlayer: IdValue;
    overType: string;
  }) => {
    if (playerRole === SELECT_BOWLER) {
      await cricketController.editBowlerAndPrevBowler({
        newPlayerId: Number(selectedPlayer?.id),
        playerRole: SELECT_BOWLER,
        selectedOver: overType,
      });
    } else {
      await cricketController.editBowlerAndPrevBowler({
        newPlayerId: Number(selectedPlayer?.id),
        playerRole: SELECT_PREV_BOWLER,
        selectedOver: overType,
      });
    }

    triggerForceUpdateForCreateBall();
  };

  return (
    <VStack bg={newDesignColors.white} borderRadius={17}>
      <HStack
        py={scale(7)}
        px={13}
        alignItems="center"
        bg={newDesignColors.borderColor}
        borderRadius={30}
      >
        <Text flex={1} variant="cardText1">
          {t("BOWLING")}
        </Text>
        <HStack flex={1} alignItems="center">
          {bowlingHeaderData?.(matchData?.seriesType)?.map((item, index) => (
            <Text
              flex={bowlingHeaderDataWidth[index]}
              variant="cardText1"
              key={item}
            >
              {item}
            </Text>
          ))}
        </HStack>
      </HStack>
      <VStack
        bg={newDesignColors.white}
        borderBottomLeftRadius={13}
        borderBottomRightRadius={13}
        flex={1}
      >
        {bowlerDetails?.name && (
          <BowlerStats
            onClickEdit={() => {
              addActionsBeforeBallSave(ACTION_LOGS.EDIT_SELECT_BOWLER);
              setPlayerRole(SELECT_BOWLER);
              setIsPlayerModalOpen(true);
            }}
            bowlerDetails={bowlerDetails}
            style={{ backgroundColor: "transparent" }}
          />
        )}
        {prevBowlerDetails?.name && (
          <BowlerStats
            bowlerDetails={prevBowlerDetails}
            onClickEdit={() => {
              addActionsBeforeBallSave(ACTION_LOGS.EDIT_SELECT_BOWLER);
              setPlayerRole(SELECT_PREV_BOWLER);
              setIsPlayerModalOpen(true);
            }}
            style={{ backgroundColor: "transparent" }}
          />
        )}
        <HStack alignItems="center" justifyContent="space-between" gap={13}>
          {flatListData?.length > 0 && (
            <FlatList
              py={4}
              px={10}
              ref={flatListRef}
              horizontal={true}
              data={flatListData}
              onContentSizeChange={() =>
                flatListRef.current?.scrollToEnd({ animated: true })
              }
              renderItem={renderItem}
            />
          )}
          {currentRunningOver?.length > 0 && (
            <VStack alignItems="center" pr={13}>
              <Text variant="mediumText10Primary">
                {currentRunningOver?.reduce(
                  (total, item) => total + (Number(item?.runs) || 0),
                  0
                )}
                {` Runs`}
              </Text>
              <HStack alignItems="center" gap={3}>
                <ConditionalRender
                  condition={isLoading}
                  ifTrue={<FastSpinner />}
                  ifFalse={
                    <Image
                      source={require("../../../assets/icons/tick_icon.png")}
                      h={7}
                      w={11}
                      alt=""
                      resizeMode="contain"
                      tintColor={newDesignColors.primaryColor}
                    />
                  }
                />

                <Text
                  variant="mediumText10Primary"
                  ml={Platform.OS === "ios" ? 5 : 0}
                >
                  {isLoading ? "Saving" : "Saved"}
                </Text>
              </HStack>
              <HStack gap={3} alignItems="center">
                <Text variant="mediumText10Gray">{`at ${
                  getTeamScores({
                    inningsKey:
                      currentInningsNumber === 1 ||
                      (matchData?.isFollowon === 0 &&
                        currentInningsNumber == 3) ||
                      (matchData?.isFollowon === 1 && currentInningsNumber == 4)
                        ? "firstInningsData"
                        : "secondInningsData",
                    actionsData,
                    allInningsData,
                    ballsData,
                    battingTeamName,
                    bowlingTeamName,
                    cricketController,
                    currentInningsNumber,
                    isSuperOverClicked,
                    matchData,
                  })?.overs
                }`}</Text>
                {lastSavedBallObject?.inningsNumber && (
                  <Text variant="mediumText10Gray">
                    {`(${lastSavedBallObject?.inningsNumber} Inn)`}
                  </Text>
                )}
              </HStack>
            </VStack>
          )}
        </HStack>
      </VStack>

      {isPlayerModalOpen && (
        <SelectPlayerModal
          data={getAvailableBowlingTeamPlayers({
            players: bowlingTeamPlayers,
            bowlerId: bowlerDetails?.id,
            jerseyNumbers: matchData?.playersLatestJerseyNumbers,
          })}
          showModal={isPlayerModalOpen}
          onClose={() => setIsPlayerModalOpen(false)}
          onClickCancel={() => {
            addActionsBeforeBallSave(
              ACTION_LOGS.SELECT_PLAYER_CANCEL(
                playerRole === SELECT_BOWLER ? BOWLER : PREV_BOWLER
              )
            );
            setIsPlayerModalOpen(false);
          }}
          playerRole={playerRole}
          onClickSave={({ selectedPlayer, overType }) => {
            addActionsBeforeBallSave(
              ACTION_LOGS.SELECT_PLAYER_SAVE(
                playerRole === SELECT_BOWLER ? BOWLER : PREV_BOWLER
              )
            );
            onClickHandleSave({ selectedPlayer, overType });
          }}
          title={
            playerRole === SELECT_BOWLER
              ? t("REPLACE_BOWLER")
              : t("REPLACE_PREV_BOWLER")
          }
          currentPlayerName={
            playerRole === SELECT_BOWLER
              ? `${bowlerDetails?.name} (${
                  matchData?.playersLatestJerseyNumbers?.[bowlerDetails?.id]
                })`
              : `${prevBowlerDetails?.name} (${
                  matchData?.playersLatestJerseyNumbers?.[prevBowlerDetails?.id]
                })`
          }
          rightButtonTitle={t("SAVE")}
        />
      )}
    </VStack>
  );
};
