import {
  Divider,
  FlatList,
  HStack,
  Image,
  Input,
  InputField,
  Pressable,
  ScrollView,
  Spinner,
  Text,
  useToast,
  View,
  VStack,
} from "@gluestack-ui/themed";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { Dimensions, Platform } from "react-native";
import { ballColorHandler } from "../../components/BowlingStats/BowlingStats.helpers";
import { ConditionalRender } from "../../components/ConditionalRender";
import CustomButton from "../../components/CustomButton";
import { HtmlEntitiesText } from "../../components/HtmlEntitiesText";
import LoaderComponent from "../../components/LoaderComponent";
import ModalComponent from "../../components/ModalComponent";
import { Radio } from "../../components/Radio";
import { ScoringCard } from "../../components/ScoringCard";
import { SelectModalComponent } from "../../components/SelectModalComponent";
import { ShowToast } from "../../components/ShowToast";
import { CricketController } from "../../controllers/CricketController";
import {
  ballTypes,
  EditBallController,
  Extras,
  wickets,
} from "../../controllers/EditBallController";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import {
  BallObject,
  IdValue,
  StringOrNumber,
} from "../../interfaces/ScoringInterface";
import {
  getActionsBeforeBall,
  getActionsData,
  getAllBallsClientIds,
  getAllInningsData,
  getCurrentInningBalls,
  getCurrentInningNumber,
  getCurrentMatchBalls,
  getIsSuperOverClicked,
  getLiveMatchDetails,
} from "../../store/selector";
import { setShowBowlerRunup } from "../../store/slices/actionsSlice";
import {
  BallsData,
  setBallsData,
} from "../../store/slices/continueScoringSlice";
import { newDesignColors } from "../../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";
import { isNumber } from "../../utils/common";
import {
  calculateRunsForExtras,
  excuteFunction,
} from "../../utils/cricketUtils";
import { triggerForceUpdateForCreateBall } from "../../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import {
  glDispatch,
  useGlSelector,
} from "../../utils/perf-improvement/gl-redux/gl-redux";
import {
  ADD_BALLS_SCREEN,
  ALL_OVERS,
  CURRENT_BALL,
  CURRENT_OVER,
  SELECT_BATTER,
  SELECT_BOWLER,
  SELECT_RUNNER,
} from "../../utils/strings";
import SelectComponent from "./SelectComponent";
import { WidesBottomSheet } from "../../components/ScoringPanel/BallTypesPanel/WidesBottomSheet";
import { ByesBottomSheet } from "../../components/ScoringPanel/BallTypesPanel/ByesBottomSheet";
import { LegByesBottomSheet } from "../../components/ScoringPanel/BallTypesPanel/LegByesBottomSheet";
import { NoBallsBottomSheet } from "../../components/ScoringPanel/BallTypesPanel/NoBallsBottomSheet";
import { PenaltiesBottomSheet } from "../../components/ScoringPanel/BallTypesPanel/PenaltiesBottomSheet";

const windowWidth = Dimensions.get("window").width;

const balltypes = ["Bowler Run-up Start", "Bowler Run-up Stop"];

export const EditBallsScreenV1 = ({
  navigation,
}: StackParamsList<"EditBallsScreenV1">) => {
  const { t } = useTranslation();

  const bowlerData = [
    { label: t("CURRENT_BALL"), value: CURRENT_BALL },
    { label: t("CURRENT_OVER"), value: CURRENT_OVER },
    { label: t("ALL_OVERS"), value: ALL_OVERS },
  ];

  const cricketController = new CricketController();
  const editBallController = new EditBallController();
  const actionsBeforeBall = useGlSelector(getActionsBeforeBall);

  const toast = useToast();

  const currentInningNumber = useGlSelector(getCurrentInningNumber);
  const allInningsData = useGlSelector(getAllInningsData);
  const localBallsData = useGlSelector(getCurrentMatchBalls);
  const currentInningBalls = useGlSelector(getCurrentInningBalls);
  const matchData = useGlSelector(getLiveMatchDetails);
  const isSuperOverClicked = useGlSelector(getIsSuperOverClicked);
  const clientIds = useGlSelector(getAllBallsClientIds);

  const [selectedInnings, setSelectedInnings] = useState<IdValue>({
    id: isSuperOverClicked
      ? 2
      : currentInningNumber == 2 && currentInningBalls?.length == 0
        ? 1
        : currentInningNumber,
    value: `${isSuperOverClicked
      ? 2
      : currentInningNumber == 2 && currentInningBalls?.length == 0
        ? 1
        : currentInningNumber
      }`,
  });

  const currentInningsData = useMemo(() => {
    return editBallController.getInningsData({
      allInningsData,
      selectedInning: Number(selectedInnings?.id),
    });
  }, [allInningsData, selectedInnings]);

  const [isLoading, setIsLoading] = useState(false);
  const [isBallSaving, setIsBallSaving] = useState(false);
  const [isOversModalOpen, setIsOversModalOpen] = useState(false);
  const [isRunnerModalOpen, setIsRunnerModalOpen] = useState(false);
  const [isBowlerModalOpen, setIsBowlerModalOpen] = useState(false);
  const [isBatsmanModalOpen, setIsBatsmanModalOpen] = useState(false);
  const [isInningsModalOpen, setIsInningsModalOpen] = useState(false);
  const [isBallTypeModalOpen, setIsBallTypeModalOpen] = useState(false);
  const [isOutMethodModalOpen, setIsOutMethodModalOpen] = useState(false);
  const [isOutPersonModalOpen, setIsOutPersonModalOpen] = useState(false);
  const [isWicketTaker1ModalOpen, setIsWicketTaker1ModalOpen] = useState(false);
  const [isWicketTaker2ModalOpen, setIsWicketTaker2ModalOpen] = useState(false);
  const [selectedOver, setSelectedOver] = useState<IdValue>({
    id:
      Math.ceil(Number(currentInningsData?.overs)) == 0
        ? 1
        : Math.ceil(Number(currentInningsData?.overs)),
    value:
      Math.ceil(Number(currentInningsData?.overs)) == 0
        ? 1
        : Math.ceil(Number(currentInningsData?.overs)),
  });
  const [runs, setRuns] = useState<string>("0");
  const [runner, setRunner] = useState<number | null>();
  const [bowler, setBowler] = useState<number | null>();
  const [batsman, setBatsman] = useState<number | null>();
  const [isBallSaved, setIsBallSaved] = useState(false);
  const [playerRole, setPlayerRole] = useState<
    "Select Batter" | "Select Runner" | "Select Bowler"
  >();
  const [deleteBallModal, setDeleteBallModal] = useState(false);
  const [selectedBall, setSelectedBall] = useState<BallObject>();
  const [saveEditBallsModal, setSaveEditBallsModal] = useState(false);
  const [ballType, setBallType] = useState<keyof Extras | undefined>();
  const [outMethod, setOutMethod] = useState<StringOrNumber | undefined>("");
  const [outPerson, setOutPerson] = useState<StringOrNumber | null>("Select");
  const [wicketTaker1, setWicketTaker1] = useState<StringOrNumber | undefined>(
    "Select"
  );
  const [wicketTaker2, setWicketTaker2] = useState<StringOrNumber | undefined>(
    "Select"
  );
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [isAllBallsSelected, setIsAllBallsSelected] = useState(false);
  const [selectedBowlerType, setSelectedBowlerType] =
    useState<string>(CURRENT_BALL);

  const inputRef = useRef(null);

  const selectedInningBallsList = useMemo(() => {
    if (!localBallsData) return [];

    return editBallController.getBallsList({
      inningsNumber: Number(selectedInnings?.id),
    });
  }, [selectedInnings, localBallsData]);

  const selectedOverBalls = useMemo(() => {
    return editBallController.getSelectedOverBalls({
      selectedInningBallsList:
        selectedInningBallsList
          ?.filter(
            (item) =>
              ![
                "Auto Comment Ball",
                "No Count Ball",
                "Bowler Run-up Start",
                "Bowler Run-up Stop",
              ].includes(item?.ballType)
          )
          .sort((a, b) => (a?.ball ?? 0) - (b?.ball ?? 0)) || [],
      selectedOver: Number(selectedOver?.value),
    });
  }, [selectedOver, selectedInningBallsList]);
  const [runoutType, setRunoutType] = useState<string>("");
  const actionsData = useGlSelector(getActionsData);
  const [openWidesBottomSheet, setOpenWidesBottomSheet] = useState(false);
  const [openNoBallsBottomSheet, setOpenNoBallsBottomSheet] = useState(false);
  const [openByesBottomSheet, setOpenByesBottomSheet] = useState(false);
  const [openLegByesBottomSheet, setOpenLegByesBottomSheet] = useState(false);
  const [openPenaltiesBottomSheet, setOpenPenaltiesBottomSheet] =
    useState(false);

  useEffect(() => {
    setSelectedOver({
      id:
        Math.ceil(Number(currentInningsData?.overs)) == 0
          ? 1
          : Math.ceil(Number(currentInningsData?.overs)),
      value:
        Math.ceil(Number(currentInningsData?.overs)) == 0
          ? 1
          : Math.ceil(Number(currentInningsData?.overs)),
    });
  }, [selectedInnings]);

  useEffect(() => {
    const ball = editBallController.getLastBall({
      ballsData: selectedOverBalls ?? [],
    });
    setSelectedBall(ball);
  }, [selectedOverBalls]);

  useEffect(() => {
    setBallType(selectedBall?.ballType as keyof Extras);
    setOutPerson(selectedBall?.outPerson ?? "Select");
    setWicketTaker1(selectedBall?.wicketTaker1);
    setWicketTaker2(selectedBall?.wicketTaker2);
    setBatsman(selectedBall?.batsman);
    setRunner(selectedBall?.runner);
    setBowler(selectedBall?.bowler);
    setRuns(String(selectedBall?.runs));
    if (selectedBall?.outMethod) {
      setOutMethod(selectedBall?.outMethod);
    } else {
      setOutMethod("Select");
    }
  }, [selectedBall, selectedOver, selectedInnings]);

  const checkValidation = () => {
    if (
      Number(selectedBall?.batsman) === Number(batsman) &&
      Number(selectedBall?.runner) === Number(runner) &&
      Number(selectedBall?.bowler) === Number(bowler) &&
      String(selectedBall?.runs) === String(runs) &&
      String(selectedBall?.ballType) === String(ballType) &&
      (outMethod === "Select" ||
        (outMethod !== "Select" && selectedBall?.outMethod === outMethod)) &&
      (outPerson === "Select" ||
        (outPerson !== "Select" &&
          Number(selectedBall?.outPerson) === Number(outPerson))) &&
      (wicketTaker1 === "Select" ||
        (wicketTaker1 !== "Select" &&
          Number(selectedBall?.wicketTaker1) === Number(wicketTaker1))) &&
      (wicketTaker2 === "Select" ||
        (wicketTaker2 !== "Select" &&
          Number(selectedBall?.wicketTaker2) === Number(wicketTaker2)))
    ) {
      return true;
    }
    return false;
  };

  const onClickSave = async () => {
    const validationResponse = checkValidation();

    if (validationResponse) {
      ShowToast({
        title: "No Changes have been made",
        toast: toast,
        variant: "Warning",
      });
    } else {
      setIsBallSaving(true);
      setIsBallSaved(true);

      const data: BallObject = { ...selectedBall };

      const inningsBalls =
        localBallsData?.[`inning${Number(selectedInnings?.id)}Balls`];

      let deletedBallIds: number[];

      const lastBallObject = inningsBalls?.[(inningsBalls?.length ?? 0) - 1];

      if (
        balltypes?.includes(lastBallObject?.ballType) &&
        ballType !== "Good Ball" &&
        (lastBallObject?.ball ?? 0) - (selectedBall?.ball ?? 0) === 1 &&
        lastBallObject?.over === selectedBall?.over
      ) {
        const bowlerRunupBalls = inningsBalls?.filter(
          (item: BallObject) =>
            item?.ball === lastBallObject?.ball &&
            item?.over === lastBallObject?.over
        );

        const clientIds = bowlerRunupBalls?.map((item) => item?.clientId);
        cricketController.deleteBall(undefined, undefined, clientIds);
        deletedBallIds = clientIds;
      }

      data.ballRequestFrom = "EditBallApp";
      data.isSaved = false;

      if (batsman && Number(selectedBall?.batsman) !== Number(batsman)) {
        data.batsman = Number(batsman);
      }
      if (runner && Number(selectedBall?.runner) !== Number(runner)) {
        data.runner = Number(runner);
      }
      if (bowler && Number(selectedBall?.bowler) !== Number(bowler)) {
        data.bowler = Number(bowler);
      }
      if (runs && String(selectedBall?.runs) !== String(runs)) {
        data.runs = Number(
          Number(
            cricketController.getRunsWithWideOrNoBall(
              selectedBall?.ballType ?? ""
            ) ?? 0
          ) + Number(runs ?? 0)
        );
      }
      if (
        runs &&
        String(selectedBall?.runs) !== String(runs) &&
        Number(runs) < 4
      ) {
        data.isFour = false;
        data.isSix = false;
      }
      if (
        runs &&
        String(selectedBall?.runs) !== String(runs) &&
        Number(runs) >= 4 &&
        Number(runs) < 6
      ) {
        data.isFour = true;
        data.isSix = false;
      }
      if (
        runs &&
        String(selectedBall?.runs) !== String(runs) &&
        Number(runs) >= 6
      ) {
        data.isFour = false;
        data.isSix = true;
      }
      if (ballType && String(selectedBall?.ballType) !== String(ballType)) {
        data.ballType = String(ballType);
      }
      if (outMethod !== "Select" && selectedBall?.outMethod !== outMethod) {
        data.outMethod = String(outMethod);
      }
      if (
        outPerson !== "Select" &&
        Number(selectedBall?.outPerson) !== Number(outPerson)
      ) {
        data.outPerson = Number(outPerson);
      }
      if (
        wicketTaker1 !== "Select" &&
        Number(selectedBall?.wicketTaker1) !== Number(wicketTaker1)
      ) {
        data.wicketTaker1 = Number(wicketTaker1);
      }
      if (
        wicketTaker2 !== "Select" &&
        Number(selectedBall?.wicketTaker2) !== Number(wicketTaker2)
      ) {
        data.wicketTaker2 = Number(wicketTaker2);
      }

      const inningsKey = `inning${selectedInnings?.id}Balls` as keyof BallsData;

      let clonLocalBallsData = { ...(localBallsData ?? {}) };

      if (deletedBallIds) {
        glDispatch(setShowBowlerRunup(true));
        clonLocalBallsData = {
          ...(clonLocalBallsData ?? {}),
          [inningsKey]: clonLocalBallsData?.[inningsKey]?.filter(
            (item: BallObject) => !deletedBallIds?.includes(item?.clientId)
          ),
        };
      }

      if (
        isAllBallsSelected ||
        (selectedBowlerType &&
          bowler &&
          Number(selectedBall?.bowler) !== Number(bowler))
      ) {
        await editBallController.onClickSaveBalls({
          selectedPlayer:
            playerRole === SELECT_BATTER
              ? Number(selectedBall?.batsman)
              : playerRole === SELECT_RUNNER
                ? Number(selectedBall?.runner)
                : Number(selectedBall?.bowler),
          changedPlayer:
            playerRole === SELECT_BATTER
              ? {
                id: Number(batsman),
                value: String(
                  getPlayers({ battingTeam: true })?.[Number(batsman)]
                ).trim(),
              }
              : playerRole === SELECT_RUNNER
                ? {
                  id: Number(runner),
                  value: String(
                    getPlayers({ battingTeam: true })?.[Number(runner)]
                  )?.trim(),
                }
                : {
                  id: Number(bowler),
                  value: String(
                    getPlayers({ battingTeam: false })?.[Number(bowler)]
                  )?.trim(),
                },
          playerRole,
          isAllBallsSelected,
          selectedBowlerType,
          selectedBall,
        });
      } else {
        if (Number(selectedInnings?.id) == 1) {
          const updatedBalls = clonLocalBallsData?.inning1Balls?.map((ball) =>
            ball.clientId == selectedBall?.clientId
              ? { ...data, ballType: data.ballType || "" }
              : ball
          );

          glDispatch(
            setBallsData({
              ...clonLocalBallsData,
              inning1Balls: [...updatedBalls],
            })
          );
        } else if (Number(selectedInnings?.id) == 2) {
          const updatedBalls = clonLocalBallsData?.inning2Balls.map((ball) =>
            ball.clientId == selectedBall?.clientId
              ? { ...data, ballType: data.ballType || "" }
              : ball
          );

          glDispatch(
            setBallsData({
              ...clonLocalBallsData,
              inning2Balls: [...updatedBalls],
            })
          );
        } else if (Number(selectedInnings?.id) == 3) {
          const updatedBalls = clonLocalBallsData?.inning3Balls.map((ball) =>
            ball.clientId == selectedBall?.clientId
              ? { ...data, ballType: data.ballType || "" }
              : ball
          );

          glDispatch(
            setBallsData({
              ...clonLocalBallsData,
              inning3Balls: [...updatedBalls],
            })
          );
        } else if (Number(selectedInnings?.id) == 4) {
          const updatedBalls = clonLocalBallsData?.inning4Balls.map((ball) =>
            ball.clientId == selectedBall?.clientId
              ? { ...data, ballType: data.ballType || "" }
              : ball
          );

          glDispatch(
            setBallsData({
              ...clonLocalBallsData,
              inning4Balls: [...updatedBalls],
            })
          );
        }

        await cricketController.saveBallsInSever([
          {
            ...data,
            actionsBeforeBall: [
              ...(actionsBeforeBall ?? []),
              ACTION_LOGS.EDIT_BALL_SAVE(data),
            ],
          } as BallObject,
        ]);

        cricketController.calculateCurrentInningsData();
      }

      setIsBallSaving(false);
    }
  };

  const getPlayers = useCallback(
    ({ battingTeam = false }: { battingTeam: boolean }) => {
      return { ...matchData?.players1, ...matchData?.players2 };
    },
    [matchData, selectedInnings]
  );

  const renderItem = useCallback(
    ({ item }: { item: BallObject }) => {
      return (
        <Pressable
          gap={4}
          px={10}
          key={item?.ballId}
          onPress={() => {
            setSelectedBall(item);
          }}
          disabled={isBallSaving}
        >
          <VStack
            pb={5}
            alignItems="center"
            borderBottomColor={newDesignColors.dotColor}
            borderBottomWidth={
              Number(selectedBall?.ballId) === Number(item?.ballId) ? 2 : 0
            }
          >
            <VStack
              h={26}
              minWidth={26}
              borderRadius={26}
              alignItems="center"
              justifyContent="center"
              style={{ ...ballColorHandler(item, clientIds ?? []) }}
            >
              <Text
                fontSize={10}
                flexShrink={1}
                flexWrap="wrap"
                textAlign="center"
                variant="mediumText12Black"
                color={
                  item?.isSaved ? newDesignColors.white : newDesignColors.black
                }
              >
                {calculateRunsForExtras({
                  ballType: item?.ballType,
                  runs: Number(item?.runs) ?? 0,
                  outMethod: item?.outMethod,
                })}
              </Text>
            </VStack>

            <Text variant="mediumTextBlack">
              {matchData?.seriesType == "100b"
                ? (item?.over ?? 0) * 5 + (item?.ball ?? 0)
                : `${item?.over}.${item?.ball}`}
            </Text>
          </VStack>
        </Pressable>
      );
    },
    [
      matchData,
      selectedBall,
      ballColorHandler,
      calculateRunsForExtras,
      clientIds,
      isBallSaving,
    ]
  );

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <View flex={1} bg={newDesignColors.backgroundColor}>
      <View mx={13} mt={10}>
        <ScoringCard />
      </View>

      <ScrollView px={13} mt={15} bg={newDesignColors.white}>
        {isBallSaved && (
          <HStack
            px={6}
            mt={10}
            py={7.5}
            rounded={6}
            alignItems="center"
            justifyContent="space-between"
            bg={newDesignColors.ligntOrange}
          >
            <HStack gap={10} alignItems="center">
              <Text variant="mediumTextBlack">{`${selectedBall?.over}.${selectedBall?.ball}`}</Text>
              <HStack alignItems="center" gap={3}>
                <ConditionalRender
                  condition={isBallSaving}
                  ifTrue={
                    <Spinner size={10} color={newDesignColors.lightGreen} />
                  }
                  ifFalse={
                    <Image
                      source={require("../../../assets/icons/tickGreen.png")}
                      w={9}
                      h={6}
                      alt=""
                    />
                  }
                />

                <Text
                  variant="mediumText10LightGreen"
                  ml={Platform.OS === "ios" ? 5 : 0}
                >
                  {isBallSaving ? "Saving" : "Saved"}
                </Text>
              </HStack>
            </HStack>
            <Text
              pl={7}
              borderLeftWidth={1}
              variant="mediumText10Gray"
              borderColor={newDesignColors.dotColor}
            >
              Last Saved 3 sec ago
            </Text>
          </HStack>
        )}

        <HStack mt={10} gap={9} flex={1} alignItems="center">
          <SelectComponent
            open={isInningsModalOpen}
            value={selectedInnings}
            title={t("SELECT_INNINGS")}
            onClose={setIsInningsModalOpen}
            onClickSelectedValue={(value) => {
              let clonedValue = { ...value };
              clonedValue.value = (clonedValue?.value as string)?.split(" ")[1];
              setSelectedInnings(clonedValue);
            }}
            data={editBallController.generateInningsDataInEditBalls(
              currentInningNumber,
              isSuperOverClicked ?? false,
              currentInningBalls
            )}
          />

          <SelectComponent
            open={isOversModalOpen}
            value={selectedOver}
            title={t("SELECT_OVER")}
            onClose={setIsOversModalOpen}
            onClickSelectedValue={setSelectedOver}
            data={editBallController.generateOversDataInEditBalls(
              Math.floor(Number(currentInningsData?.overs))
            )}
          />
        </HStack>
        <Pressable
          my={13}
          alignSelf="flex-end"
          onPress={() => {
            excuteFunction({
              callback: () => {
                addActionsBeforeBallSave(ACTION_LOGS.EDIT_ADD_BALL_OPENED);
                navigation.navigate(ADD_BALLS_SCREEN, {
                  innings: Number(selectedInnings?.id),
                  over: Number(selectedOver?.id),
                });
              },
            });
          }}
        >
          <Text variant="mediumText12Primary">{`+ ${t("ADD_BALL")}`}</Text>
        </Pressable>
        {selectedOverBalls?.length > 0 && (
          <View>
            <Text mb={12} variant="mediumTextBlack">
              {t("SELECT_BALL")}
            </Text>

            <FlatList
              horizontal
              renderItem={renderItem}
              data={selectedOverBalls}
              keyExtractor={(item) => item?.ballId}
            />

            <VStack
              mt={12}
              px={13}
              py={12}
              rounded={15}
              borderWidth={1}
              borderColor={newDesignColors.borderColor}
            >
              <HStack flex={1} alignItems="center">
                <Pressable
                  flex={1}
                  onPress={() => {
                    setIsPlayerModalOpen(true);
                    // setIsBatsmanModalOpen(true);
                    setPlayerRole(SELECT_BATTER);
                  }}
                  disabled={isBallSaving}
                >
                  <View flex={1} gap={6}>
                    <Text variant="mediumText11DotColor">{t("BATTER")}</Text>
                    <HStack
                      mr={10}
                      flex={1}
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <HtmlEntitiesText
                        style={{ flex: 1 }}
                        numberOfLines={1}
                        text={
                          (batsman &&
                            String(
                              getPlayers({ battingTeam: true })?.[batsman]
                            ).trim()) ??
                          ""
                        }
                        variant="semiBoldText12Black"
                      />
                      <Image
                        w={23}
                        h={23}
                        alt=""
                        source={require("../../../assets/icons/arrow_drop_down.png")}
                      />
                    </HStack>
                  </View>
                </Pressable>

                <Pressable
                  flex={1}
                  onPress={() => {
                    setIsPlayerModalOpen(true);
                    // setIsRunnerModalOpen(true);
                    setPlayerRole(SELECT_RUNNER);
                  }}
                  disabled={isBallSaving}
                >
                  <VStack gap={6}>
                    <Text variant="mediumText11DotColor">{t("RUNNER")}</Text>
                    <HStack
                      flex={1}
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <HtmlEntitiesText
                        style={{ flex: 1 }}
                        numberOfLines={1}
                        text={
                          (runner &&
                            String(
                              getPlayers({ battingTeam: true })?.[runner]
                            )?.trim()) ??
                          ""
                        }
                        variant="semiBoldText12Black"
                      />
                      <Image
                        w={23}
                        h={23}
                        alt=""
                        source={require("../../../assets/icons/arrow_drop_down.png")}
                      />
                    </HStack>
                  </VStack>
                </Pressable>
              </HStack>

              <Divider h={1} my={10} bg={newDesignColors.borderColor} />

              <HStack flex={1} alignItems="center">
                <Pressable
                  flex={1}
                  onPress={() => {
                    setIsPlayerModalOpen(true);
                    // setIsBowlerModalOpen(true);
                    setPlayerRole(SELECT_BOWLER);
                  }}
                  disabled={isBallSaving}
                >
                  <VStack gap={6}>
                    <Text variant="mediumText11DotColor">{t("BOWLER")}</Text>
                    <HStack
                      mr={10}
                      flex={1}
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <HtmlEntitiesText
                        style={{ flex: 1 }}
                        numberOfLines={1}
                        text={
                          (bowler &&
                            String(
                              getPlayers({ battingTeam: false })?.[bowler]
                            )?.trim()) ??
                          ""
                        }
                        variant="semiBoldText12Black"
                      />
                      <Image
                        w={23}
                        h={23}
                        alt=""
                        source={require("../../../assets/icons/arrow_drop_down.png")}
                      />
                    </HStack>
                  </VStack>
                </Pressable>

                <Pressable
                  flex={1}
                  onPress={() => {
                    inputRef.current?.focus();
                  }}
                  disabled={isBallSaving}
                >
                  <VStack gap={6} flex={1}>
                    <Text variant="mediumText11DotColor">{t("RUNS1")}</Text>
                    <HStack
                      flex={1}
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <Input
                        m={0}
                        p={0}
                        h={20}
                        flex={1}
                        borderWidth={0}
                        variant="mediumText12Black"
                      >
                        <InputField
                          value={runs}
                          ref={inputRef}
                          paddingVertical={0}
                          paddingHorizontal={0}
                          onChangeText={(e) => {
                            if (isNumber(e[e.length - 1])) {
                              setRuns(e);
                            }
                          }}
                          keyboardType="number-pad"
                          editable={
                            runoutType === ''
                              ? true
                              : false
                          }
                        />
                      </Input>
                      <Pressable
                        onPress={() =>
                          runoutType == "Wide"
                            ? setOpenWidesBottomSheet(true)
                            : runoutType == "NoBall"
                              ? setOpenNoBallsBottomSheet(true)
                              : runoutType == 'Bye' ? setOpenByesBottomSheet(true) : runoutType == 'LegBye' ? setOpenLegByesBottomSheet(true) : runoutType == 'Penalties' ? setOpenPenaltiesBottomSheet(true) : {}
                        }
                      >
                        <Image
                          w={23}
                          h={23}
                          alt=""
                          source={require("../../../assets/icons/edit.png")}
                        />
                      </Pressable>
                    </HStack>
                  </VStack>
                </Pressable>
              </HStack>

              <Divider h={1} my={10} bg={newDesignColors.borderColor} />

              <HStack flex={1} alignItems="center">
                <Pressable
                  flex={1}
                  onPress={() => {
                    setIsBallTypeModalOpen(true);
                  }}
                  disabled={isBallSaving}
                >
                  <VStack gap={6}>
                    <Text variant="mediumText11DotColor">{t("BALL_TYPE")}</Text>
                    <HStack
                      mr={10}
                      flex={1}
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <Text variant="semiBoldText12Black">{ballType}</Text>

                      <Image
                        w={23}
                        h={23}
                        alt=""
                        source={require("../../../assets/icons/arrow_drop_down.png")}
                      />
                    </HStack>
                  </VStack>
                </Pressable>

                <Pressable
                  flex={1}
                  onPress={() => {
                    setIsOutMethodModalOpen(true);
                  }}
                  disabled={isBallSaving}
                >
                  <VStack gap={6}>
                    <Text variant="mediumText11DotColor">
                      {t("OUT_METHOD")}
                    </Text>
                    <HStack
                      flex={1}
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <Text variant="semiBoldText12Black">{outMethod}</Text>
                      <Image
                        w={23}
                        h={23}
                        alt=""
                        source={require("../../../assets/icons/arrow_drop_down.png")}
                      />
                    </HStack>
                  </VStack>
                </Pressable>
              </HStack>

              {outMethod !== "Select" && (
                <View>
                  <Divider h={1} my={10} bg={newDesignColors.borderColor} />

                  <HStack flex={1} alignItems="center">
                    <Pressable
                      flex={1}
                      onPress={() => {
                        setIsOutPersonModalOpen(true);
                      }}
                      disabled={isBallSaving}
                    >
                      <VStack gap={6}>
                        <Text variant="mediumText11DotColor">
                          {t("OUT_PERSON")}
                        </Text>
                        <HStack
                          mr={10}
                          flex={1}
                          alignItems="center"
                          justifyContent="space-between"
                        >
                          <HtmlEntitiesText
                            style={{ flex: 1 }}
                            numberOfLines={1}
                            text={
                              outPerson && outPerson === "Select"
                                ? outPerson
                                : outPerson &&
                                getPlayers({ battingTeam: true })?.[outPerson]
                            }
                            variant="semiBoldText12Black"
                          />
                          <Image
                            w={23}
                            h={23}
                            alt=""
                            source={require("../../../assets/icons/arrow_drop_down.png")}
                          />
                        </HStack>
                      </VStack>
                    </Pressable>

                    {outMethod !== "Select" && (
                      <Pressable
                        flex={1}
                        onPress={() => {
                          setIsWicketTaker1ModalOpen(true);
                        }}
                        disabled={isBallSaving}
                      >
                        <VStack gap={6}>
                          <Text variant="mediumText11DotColor">
                            {t("WICKET_TAKER1")}
                          </Text>
                          <HStack
                            flex={1}
                            alignItems="center"
                            justifyContent="space-between"
                          >
                            <HtmlEntitiesText
                              style={{ flex: 1 }}
                              numberOfLines={1}
                              text={
                                wicketTaker1 && wicketTaker1 === "Select"
                                  ? wicketTaker1
                                  : wicketTaker1 &&
                                  getPlayers({ battingTeam: false })?.[
                                  wicketTaker1
                                  ]
                              }
                              variant="semiBoldText12Black"
                            />
                            <Image
                              w={23}
                              h={23}
                              alt=""
                              source={require("../../../assets/icons/arrow_drop_down.png")}
                            />
                          </HStack>
                        </VStack>
                      </Pressable>
                    )}
                  </HStack>

                  <Divider h={1} my={10} bg={newDesignColors.borderColor} />

                  <HStack flex={1} alignItems="center">
                    {outMethod !== "Select" && (
                      <Pressable
                        flex={0.5}
                        onPress={() => {
                          setIsWicketTaker2ModalOpen(true);
                        }}
                        disabled={isBallSaving}
                      >
                        <VStack gap={6}>
                          <Text variant="mediumText11DotColor">
                            {t("WICKET_TAKER2")}
                          </Text>
                          <HStack
                            mr={10}
                            flex={1}
                            alignItems="center"
                            justifyContent="space-between"
                          >
                            <HtmlEntitiesText
                              style={{ flex: 1 }}
                              numberOfLines={1}
                              text={
                                wicketTaker2 && wicketTaker2 === "Select"
                                  ? wicketTaker2
                                  : wicketTaker2 &&
                                  getPlayers({ battingTeam: false })?.[
                                  wicketTaker2
                                  ]
                              }
                              variant="semiBoldText12Black"
                            />
                            <Image
                              w={23}
                              h={23}
                              alt=""
                              source={require("../../../assets/icons/arrow_drop_down.png")}
                            />
                          </HStack>
                        </VStack>
                      </Pressable>
                    )}
                  </HStack>
                </View>
              )}
            </VStack>

            <HStack
              my={20}
              gap={12}
              alignItems="center"
              justifyContent="flex-end"
            >
              <CustomButton
                title={t("DELETE")}
                onPress={() => {
                  excuteFunction({
                    callback: () => {
                      addActionsBeforeBallSave(ACTION_LOGS.EDIT_BALL_DELETE);
                      setDeleteBallModal(true);
                    },
                  });
                }}
                textStyle={{
                  textAlign: "center",
                  color: newDesignColors.red,
                }}
                textVariant="mediumText12Red"
                pressableStyle={{
                  flex: 1,
                  height: 41,
                  borderColor: newDesignColors.red,
                  backgroundColor: newDesignColors.white,
                  paddingHorizontal: 0,
                  paddingVertical: 0,
                  alignItems: "center",
                  justifyContent: "center",
                }}
                disabled={isBallSaving}
              />
              <CustomButton
                title={t("SAVE_CAMEL_CASE")}
                onPress={() => {
                  if (runs?.length === 0) {
                    setShowErrorModal(true);
                  } else {
                    excuteFunction({
                      callback: () => setSaveEditBallsModal(true),
                    });
                  }
                }}
                disabled={isBallSaving}
                textVariant="semiBoldText12White"
                textStyle={{ textAlign: "center" }}
                pressableStyle={{ flex: 1, height: 41 }}
              />
            </HStack>
          </View>
        )}
      </ScrollView>

      {showErrorModal && (
        <ModalComponent
          showModal={showErrorModal}
          onClose={() => {
            setShowErrorModal(false);
          }}
          onClickCancel={() => {
            setShowErrorModal(false);
          }}
          onClickOk={async () => {
            setShowErrorModal(false);
          }}
          rightButtonTitle={t("YES")}
          headerTitle={"Warning!"}
          contentStyle={{ width: "70%" }}
        >
          <Text variant="mediumText15DotColor">Runs are mandatory</Text>
        </ModalComponent>
      )}

      {deleteBallModal && (
        <ModalComponent
          showModal={deleteBallModal}
          onClose={() => {
            setDeleteBallModal(false);
          }}
          onClickCancel={() => {
            setDeleteBallModal(false);
          }}
          onClickOk={async () => {
            setDeleteBallModal(false);

            setIsLoading(true);

            if (selectedBall?.clientId) {
              addActionsBeforeBallSave(
                ACTION_LOGS.EDIT_BALL_DELETE_SAVE(selectedBall?.clientId)
              );
              await editBallController.onClickDeleteBall({
                clientId: selectedBall?.clientId,
                selectedInnings: Number(selectedInnings?.id),
              });

              setOutMethod("Select");
              setOutPerson(null);
              setWicketTaker1(undefined);
              setWicketTaker2(undefined);

              navigation.goBack();
            }

            setIsLoading(false);

            triggerForceUpdateForCreateBall();
          }}
          rightButtonTitle={t("YES")}
          headerTitle={t("DELETE_BALL")}
          contentStyle={{ width: "70%" }}
        >
          <Text variant="mediumText15DotColor">
            {t("ARE_YOU_SURE_TO_DELETE_THE_BALL")}
          </Text>
        </ModalComponent>
      )}

      {saveEditBallsModal && (
        <ModalComponent
          showHeaderDivider={true}
          showFooterDivider={true}
          headerTitle={t("UPDATE_BALLS")}
          showModal={saveEditBallsModal}
          rightButtonTitle={t("SAVE_CAMEL_CASE")}
          onClose={() => { }}
          onClickCancel={() => {
            setSaveEditBallsModal(false);
          }}
          onClickOk={() => {
            setSaveEditBallsModal(false);
            onClickSave();
          }}
          contentStyle={{ width: "70%" }}
        >
          <Text variant="mediumText15DotColor" lineHeight={27}>
            {t("CHANGES_CANNOT_BE_REVERTED")}
          </Text>
        </ModalComponent>
      )}

      {isPlayerModalOpen && (
        <ModalComponent
          headerTitle="Edit player"
          showModal={isPlayerModalOpen}
          onClose={() => {
            setIsPlayerModalOpen(false);
          }}
          onClickOk={() => {
            setIsPlayerModalOpen(false);
          }}
          onClickCancel={() => {
            setIsPlayerModalOpen(false);
          }}
          bodyStyle={{ backgroundColor: newDesignColors.white }}
          contentStyle={{ backgroundColor: newDesignColors.white }}
        >
          {playerRole === SELECT_BATTER && (
            <Pressable
              flex={1}
              onPress={() => {
                setIsBatsmanModalOpen(true);
              }}
              disabled={isBallSaving}
            >
              <HStack
                flex={1}
                gap={6}
                alignItems="center"
                justifyContent="space-between"
              >
                <Text flex={1} variant="mediumText14DotColor">
                  {t("BATTER")}
                </Text>
                <HStack alignItems="center">
                  <HtmlEntitiesText
                    numberOfLines={1}
                    text={
                      (batsman &&
                        String(
                          getPlayers({ battingTeam: true })?.[batsman]
                        ).trim()) ??
                      ""
                    }
                    variant="semiBoldText12Black"
                  />
                  <Image
                    w={23}
                    h={23}
                    alt=""
                    source={require("../../../assets/icons/arrow_drop_down.png")}
                  />
                </HStack>
              </HStack>
            </Pressable>
          )}

          {playerRole === SELECT_RUNNER && (
            <Pressable
              flex={1}
              onPress={() => {
                setIsRunnerModalOpen(true);
              }}
              disabled={isBallSaving}
            >
              <HStack
                flex={1}
                gap={6}
                alignItems="center"
                justifyContent="space-between"
              >
                <Text variant="mediumText14DotColor">{t("RUNNER")}</Text>
                <HStack alignItems="center">
                  <HtmlEntitiesText
                    numberOfLines={1}
                    text={
                      (runner &&
                        String(
                          getPlayers({ battingTeam: true })?.[runner]
                        )?.trim()) ??
                      ""
                    }
                    variant="semiBoldText12Black"
                  />
                  <Image
                    w={23}
                    h={23}
                    alt=""
                    source={require("../../../assets/icons/arrow_drop_down.png")}
                  />
                </HStack>
              </HStack>
            </Pressable>
          )}

          {playerRole === SELECT_BOWLER && (
            <Pressable
              flex={1}
              onPress={() => {
                setIsBowlerModalOpen(true);
              }}
              disabled={isBallSaving}
            >
              <HStack
                flex={1}
                gap={6}
                alignItems="center"
                justifyContent="space-between"
              >
                <Text variant="mediumText14DotColor">{t("BOWLER")}</Text>
                <HStack alignItems="center">
                  <HtmlEntitiesText
                    numberOfLines={1}
                    text={
                      (bowler &&
                        String(
                          getPlayers({ battingTeam: false })?.[bowler]
                        )?.trim()) ??
                      ""
                    }
                    variant="semiBoldText12Black"
                  />
                  <Image
                    w={23}
                    h={23}
                    alt=""
                    source={require("../../../assets/icons/arrow_drop_down.png")}
                  />
                </HStack>
              </HStack>
            </Pressable>
          )}

          <Divider h={1} my={10} bg={newDesignColors.borderColor} />

          <Pressable
            flexDirection="row"
            alignItems="center"
            maxWidth={windowWidth - 50}
            flexWrap="wrap"
            gap={15}
            onPress={() => { }}
          >
            {[SELECT_BATTER, SELECT_RUNNER].includes(playerRole) && (
              <Radio
                label={t("ALL_BALLS")}
                isActive={isAllBallsSelected}
                handlePress={() => {
                  setIsAllBallsSelected(true);
                }}
              />
            )}

            {playerRole == SELECT_BOWLER &&
              bowlerData?.map((type) => (
                <Radio
                  key={type.value}
                  label={type.label}
                  isActive={selectedBowlerType === type.value}
                  handlePress={() => {
                    setSelectedBowlerType(type.value);
                  }}
                />
              ))}
          </Pressable>
        </ModalComponent>
      )}

      {isBatsmanModalOpen && (
        <SelectModalComponent
          headerTitle={playerRole}
          showModal={isBatsmanModalOpen}
          value={
            batsman !== null
              ? editBallController.getPlayerById(Number(batsman)) ?? undefined
              : undefined
          }
          contentStyle={{ maxWidth: "70%", maxHeight: "45%" }}
          onClose={() => setIsBatsmanModalOpen(false)}
          onClickCancel={() => setIsBatsmanModalOpen(false)}
          onClickOk={(data) => {
            setBatsman(Number(data?.id));
            setIsBatsmanModalOpen(false);
          }}
          data={
            selectedBall
              ? editBallController.getBattingTeamPlayers(selectedBall)
              : []
          }
        />
      )}

      {isRunnerModalOpen && (
        <SelectModalComponent
          headerTitle={playerRole}
          showModal={isRunnerModalOpen}
          value={
            runner !== null
              ? editBallController.getPlayerById(Number(runner)) ?? undefined
              : undefined
          }
          contentStyle={{ maxWidth: "70%", maxHeight: "45%" }}
          onClose={() => setIsRunnerModalOpen(false)}
          onClickCancel={() => setIsRunnerModalOpen(false)}
          onClickOk={(data) => {
            setRunner(Number(data?.id));
            setIsRunnerModalOpen(false);
          }}
          data={
            selectedBall
              ? editBallController.getBattingTeamPlayers(selectedBall)
              : []
          }
        />
      )}

      {isBowlerModalOpen && (
        <SelectModalComponent
          headerTitle={playerRole}
          showModal={isBowlerModalOpen}
          value={
            bowler !== null
              ? editBallController.getPlayerById(Number(bowler)) ?? undefined
              : undefined
          }
          contentStyle={{ maxWidth: "70%", maxHeight: "45%" }}
          onClose={() => setIsBowlerModalOpen(false)}
          onClickCancel={() => setIsBowlerModalOpen(false)}
          onClickOk={(data) => {
            setBowler(Number(data?.id));
            setIsBowlerModalOpen(false);
          }}
          data={
            selectedBall
              ? editBallController.getCurrentBallBowlingTeamPlayers(
                selectedBall
              )
              : []
          }
        />
      )}

      {isBallTypeModalOpen && (
        <SelectModalComponent
          data={ballTypes}
          headerTitle={t("BALL_TYPE")}
          showFooterDivider={true}
          showHeaderDivider={true}
          showModal={isBallTypeModalOpen}
          value={ballType ? { id: ballType, value: ballType } : undefined}
          contentStyle={{ maxWidth: "70%", maxHeight: "45%" }}
          onClose={() => setIsBallTypeModalOpen(false)}
          onClickCancel={() => setIsBallTypeModalOpen(false)}
          onClickOk={(data) => {
            const value = data?.value;
           
            // if (typeof value === "string") {
            //   // setBallType(value as keyof Extras);
            // }
            if (data?.value === "Wide") {
              setBallType(value as keyof Extras);
              setRuns('1')
              setOpenWidesBottomSheet(true);
              setIsBallTypeModalOpen(false);
              setRunoutType('Wide')
            }
            else if (data?.value === "No Ball" || data?.value === "No Ball of Bat") {
              setRuns(`${actionsData?.noballRuns}`);
              setRunoutType("NoBall");
              setRuns('1')
              setOpenNoBallsBottomSheet(true);
              setIsBallTypeModalOpen(false);
              setBallType(value as keyof Extras);

            }
            else if (data?.value === "Leg Bye") {
              setRunoutType("LegBye");
              setRuns('1')
              setOpenLegByesBottomSheet(true);
              setIsBallTypeModalOpen(false);
              setBallType(value as keyof Extras);
            }
            else if (data?.value === "Bye") {
              setOpenByesBottomSheet(true);
              setIsBallTypeModalOpen(false);
              setRunoutType("Bye");
              setRuns('1')
              setBallType(value as keyof Extras);
            }
            else if (data?.value === "Penalties") {
              setRunoutType("Penalties");
              setRuns('0')
              setOpenPenaltiesBottomSheet(true);
              setIsBallTypeModalOpen(false);
              setBallType(value as keyof Extras);
            }
            else {
              setRunoutType("");
              setBallType(value as keyof Extras);
              setIsBallTypeModalOpen(false);

            }


          }}
        />
      )}

      {isOutMethodModalOpen && (
        <SelectModalComponent
          headerTitle={t("OUT_METHOD")}
          showModal={isOutMethodModalOpen}
          contentStyle={{ maxWidth: "70%", maxHeight: "45%" }}
          onClose={() => setIsOutMethodModalOpen(false)}
          onClickCancel={() => setIsOutMethodModalOpen(false)}
          onClickOk={(data) => {
            setOutPerson("Select");
            setWicketTaker1("Select");
            setWicketTaker2("Select");
            setOutMethod(data?.id);
            setIsOutMethodModalOpen(false);
          }}
          data={[{ id: "Select", value: "Select" }, ...wickets]}
          value={
            outMethod == "Select"
              ? { id: outMethod, value: outMethod }
              : typeof outMethod === "string"
                ? editBallController.getWicketValueById(outMethod) ?? undefined
                : undefined
          }
        />
      )}

      {isOutPersonModalOpen && (
        <SelectModalComponent
          headerTitle={t("OUT_PERSON")}
          contentStyle={{ maxWidth: "70%" }}
          onClose={() => setIsOutPersonModalOpen(false)}
          onClickCancel={() => setIsOutPersonModalOpen(false)}
          onClickOk={(data) => {
            setOutPerson(Number(data?.id));
            setIsOutPersonModalOpen(false);
          }}
          data={
            selectedBall
              ? [
                { id: "Select", value: "Select" },
                ...editBallController.getCurrentBallBattingTeamPlayers(
                  selectedBall
                ),
              ]
              : []
          }
          showModal={isOutPersonModalOpen}
          value={
            outPerson == "Select"
              ? { id: outPerson, value: outPerson }
              : outPerson !== null
                ? editBallController.getPlayerById(Number(outPerson)) ?? undefined
                : undefined
          }
        />
      )}

      {isWicketTaker1ModalOpen && (
        <SelectModalComponent
          headerTitle={t("WICKET_TAKER1")}
          contentStyle={{ maxWidth: "70%" }}
          showModal={isWicketTaker1ModalOpen}
          onClose={() => setIsWicketTaker1ModalOpen(false)}
          onClickCancel={() => setIsWicketTaker1ModalOpen(false)}
          onClickOk={(data) => {
            setWicketTaker1(Number(data?.id));
            setIsWicketTaker1ModalOpen(false);
          }}
          data={
            selectedBall
              ? [
                { id: "Select", value: "Select" },
                ...editBallController.getCurrentBallBowlingTeamPlayers(
                  selectedBall
                ),
              ]
              : []
          }
          value={
            wicketTaker1 == "Select"
              ? { id: wicketTaker1, value: wicketTaker1 }
              : wicketTaker1 !== null
                ? editBallController.getPlayerById(Number(wicketTaker1)) ??
                undefined
                : undefined
          }
        />
      )}

      {isWicketTaker2ModalOpen && (
        <SelectModalComponent
          headerTitle={t("WICKET_TAKER2")}
          contentStyle={{ maxWidth: "70%" }}
          showModal={isWicketTaker2ModalOpen}
          onClose={() => setIsWicketTaker2ModalOpen(false)}
          onClickCancel={() => setIsWicketTaker2ModalOpen(false)}
          onClickOk={(data) => {
            setWicketTaker2(Number(data?.id));
            setIsWicketTaker2ModalOpen(false);
          }}
          data={
            selectedBall
              ? [
                { id: "Select", value: "Select" },
                ...editBallController.getCurrentBallBowlingTeamPlayers(
                  selectedBall
                ),
              ]
              : []
          }
          value={
            wicketTaker2 == "Select"
              ? { id: wicketTaker2, value: wicketTaker2 }
              : wicketTaker2 !== null
                ? editBallController.getPlayerById(Number(wicketTaker2)) ??
                undefined
                : undefined
          }
        />
      )}


      <WidesBottomSheet
        isOpen={openWidesBottomSheet}
        onClose={() => setOpenWidesBottomSheet(false)}
        callback={(data) => {
          setBallType(data?.ballType as keyof Extras);
          addActionsBeforeBallSave(
            ACTION_LOGS.SAVE_WIDES(
              `Wides Save ${data?.ballType} ${data?.runs} runs`
            )
          );

          setRuns(data?.runs.toString());

        }}
      />

      <ByesBottomSheet
        isOpen={openByesBottomSheet}
        onClose={() => setOpenByesBottomSheet(false)}
        callback={(data) => {
          setBallType(data?.ballType as keyof Extras);
          addActionsBeforeBallSave(ACTION_LOGS.SAVE_BYES(data?.runs));
          setRuns(data?.runs.toString());
        }}
      />
      <LegByesBottomSheet
        isOpen={openLegByesBottomSheet}
        onClose={() => setOpenLegByesBottomSheet(false)}
        callback={(data) => {
          setBallType(data?.ballType as keyof Extras);
          addActionsBeforeBallSave(ACTION_LOGS.SAVE_LEG_BYES(data?.runs));
          setRuns(data?.runs.toString());
        }}
      />

      <NoBallsBottomSheet
        isOpen={openNoBallsBottomSheet}
        onClose={() => setOpenNoBallsBottomSheet(false)}
        callback={(data) => {
          setBallType(data?.ballType as keyof Extras);
          console.log("NoBallsBottomSheet data", data);
          addActionsBeforeBallSave(
            ACTION_LOGS.SAVE_NOBALL(
              `NoBall Save ${data?.ballType} ${data?.runs} runs`
            )
          );

          if (
            data?.runs - (actionsData?.noballRuns ?? 0) >= 4 &&
            [
              "No Ball",
              "Good No Ball",
              "No Ball of Bat",
              "Good No Ball of Bat",
            ]?.includes(data?.ballType)
          ) {
            setRuns(data?.runs.toString());
          } else {
            setRuns(data?.runs.toString());
          }
        }}
      />
      <PenaltiesBottomSheet
        isOpen={openPenaltiesBottomSheet}
        onClose={() => setOpenPenaltiesBottomSheet(false)}
        callback={(data) => {
          setBallType(data?.ballType as keyof Extras);
          addActionsBeforeBallSave(
            ACTION_LOGS.SAVE_PENALTY(`${data?.ballType} ${data?.runs} runs`)
          );
          if (
            (data?.runs == 4 || data?.runs == 6) &&
            data?.ballType == "Good Ball"
          ) {
            setRuns(data?.runs.toString());
          }

          else {
            setRuns(data?.runs.toString())
          }
        }}
      />
    </View>
  );
};
