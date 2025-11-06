import {
  Divider,
  FlatList,
  HStack,
  Image,
  Input,
  InputField,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import React, { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CheckBox } from "../../components/CheckBox";
import CustomButton from "../../components/CustomButton";
import { FloatingInput } from "../../components/FloatingInput";
import { HtmlEntitiesText } from "../../components/HtmlEntitiesText";
import LoaderComponent from "../../components/LoaderComponent";
import { Radio } from "../../components/Radio";
import { SelectModalComponent } from "../../components/SelectModalComponent";
import { CricketController } from "../../controllers/CricketController";
import {
  ballTypes,
  Extras,
  wicketIdByType,
} from "../../controllers/EditBallController";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { IdValue } from "../../interfaces/ScoringInterface";
import {
  getActionsData,
  getBowlerDetails,
  getBowlingTeamPlayers,
  getCurrentInningNumber,
  getLiveMatchDetails,
  getNonStrikerData,
  getStrikerData,
} from "../../store/selector";
import {
  setNonStriker,
  setStriker,
} from "../../store/slices/continueScoringSlice";
import { newDesignColors } from "../../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";
import { convertObjectToArray, isNumber } from "../../utils/common";
import {
  appendJerseyNumbersToPlayers,
  strikerNonStrikerInitialValues,
} from "../../utils/cricketUtils";
import {
  useGlDispatch,
  useGlSelector,
} from "../../utils/perf-improvement/gl-redux/gl-redux";
import {
  PITCH_MAP_DIRECTIONS,
  SUBSTITUTE,
  WAGON_WHEEL_DIRECTIONS,
} from "../../utils/strings";
import { WidesBottomSheet } from "../../components/ScoringPanel/BallTypesPanel/WidesBottomSheet";
import { NoBallsBottomSheet } from "../../components/ScoringPanel/BallTypesPanel/NoBallsBottomSheet";
import { OpenBoundaryPopupProps } from "../../components/ScoringPanel/BallTypesPanel/BallTypesPanel.interfaces";
import { ByesBottomSheet } from "../../components/ScoringPanel/BallTypesPanel/ByesBottomSheet";
import { LegByesBottomSheet } from "../../components/ScoringPanel/BallTypesPanel/LegByesBottomSheet";
import { PenaltiesBottomSheet } from "../../components/ScoringPanel/BallTypesPanel/PenaltiesBottomSheet";

export enum Wickets {
  Bowled = "Bowled",
  Catch_Fielder = "Catch Fielder",
  Catch_Wicket_Keeper = "Catch Wicket Keeper",
  LBW = "LBW",
  Stumped = "Stumped",
  Run_Out = "Run Out",
  Hit_Wicket = "Hit Wicket",
  Handled_Ball = "Handled Ball",
  Hit_Ball_Twice = "Hit Ball Twice",
  Timed_Out = "Timed Out",
  Run_Out_Mankad = "Run Out (Mankad)",
  Obstructing_The_Field = "Obstructing The Field",
  Retired_Out = "Retired Out",
}

export interface WicketItem {
  label: string;
  value: string;
}

export const wickets: WicketItem[] = [
  { label: Wickets.Bowled, value: Wickets.Bowled },
  { label: Wickets.Catch_Fielder, value: Wickets.Catch_Fielder },
  { label: Wickets.Catch_Wicket_Keeper, value: Wickets.Catch_Wicket_Keeper },
  { label: Wickets.LBW, value: Wickets.LBW },
  { label: Wickets.Stumped, value: Wickets.Stumped },
  { label: Wickets.Run_Out, value: Wickets.Run_Out },
  { label: Wickets.Hit_Wicket, value: Wickets.Hit_Wicket },
  { label: Wickets.Handled_Ball, value: Wickets.Handled_Ball },
  { label: Wickets.Hit_Ball_Twice, value: Wickets.Hit_Ball_Twice },
  { label: Wickets.Timed_Out, value: Wickets.Timed_Out },
  { label: Wickets.Run_Out_Mankad, value: Wickets.Run_Out_Mankad },
  {
    label: Wickets.Obstructing_The_Field,
    value: Wickets.Obstructing_The_Field,
  },
  { label: Wickets.Retired_Out, value: Wickets.Retired_Out },
];

export const WicketsScreenV1 = ({
  navigation,
}: StackParamsList<"WicketsScreenV1">) => {
  const { t } = useTranslation();

  const cricketController = new CricketController();
  const glDispatch = useGlDispatch();

  const actionsData = useGlSelector(getActionsData);
  const strikerDetails = useGlSelector(getStrikerData);
  const matchData = useGlSelector(getLiveMatchDetails);
  const bowlerDetails = useGlSelector(getBowlerDetails);
  const nonStrikerDetails = useGlSelector(getNonStrikerData);
  const bowlingTeamPlayers = useGlSelector(getBowlingTeamPlayers);
  const currentInningNumber = useGlSelector(getCurrentInningNumber);
  const [openWidesBottomSheet, setOpenWidesBottomSheet] = useState(false);
  const [openNoBallsBottomSheet, setOpenNoBallsBottomSheet] = useState(false);
  const [openByesBottomSheet, setOpenByesBottomSheet] = useState(false);
  const [openLegByesBottomSheet, setOpenLegByesBottomSheet] = useState(false);
  const [openPenaltiesBottomSheet, setOpenPenaltiesBottomSheet] =
    useState(false);

  const batsmansOptions = [
    {
      label: `${strikerDetails?.name} (${matchData?.playersLatestJerseyNumbers?.[strikerDetails?.id]
        })`,
      value: strikerDetails?.name,
    },
    {
      label: `${nonStrikerDetails?.name} (${matchData?.playersLatestJerseyNumbers?.[nonStrikerDetails?.id]
        })`,
      value: nonStrikerDetails?.name,
    },
  ];

  const [runs, setRuns] = useState<any>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isBallWide, setIsBallWide] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModal2Open, setIsModal2Open] = useState(false);
  const [substituteName, setSubstituteName] = useState("");
  const [outType, setOutType] = useState<WicketItem>(null);
  const [isButtonEnabled, setIsButtonEnabled] = useState(true);
  const [runoutPlayer, setRunOutPlayer] = useState<string | null>();
  const [obstructingTheField, setObstructingTheField] = useState("");
  const [ballType, setBallType] = useState<keyof Extras | null>("Good Ball");
  const [showSubstituteName, setShowSubstituteName] = useState(false);
  const [selectedFielder, setSelectedFielder] = useState<IdValue>(null);
  const [isBallTypeModalOpen, setIsBallTypeModalOpen] = useState(false);
  const [selectedFielder2, setSelectedFielder2] = useState<IdValue>(null);
  const [isClickedOnce, setIsClickedOnce] = useState(false);
  const [runoutType, setRunoutType] = useState<string>("");
  const inputRef = useRef(null);
  const [openBoundaryPopup, setOpenBoundaryPopup] =
    useState<OpenBoundaryPopupProps>({
      show: false,
      data: undefined,
    });
  const handleOnChange = useCallback(
    (item: WicketItem) => {
      if (item?.label === outType?.label) {
        setRuns("");
        setBallType(null);
        setOutType(null);
        setIsBallWide(false);
        setSubstituteName("");
        setRunOutPlayer(null);
        setIsButtonEnabled(true);
        setSelectedFielder(null);
        setSelectedFielder2(null);
        setShowSubstituteName(false);
      } else {
        setIsButtonEnabled(false);
        if (
          [Wickets.Catch_Fielder, Wickets.Run_Out].includes(
            item?.value as Wickets
          )
        )
          setSelectedFielder({
            id: bowlerDetails?.id,
            value: `${bowlerDetails?.name} (${matchData?.playersLatestJerseyNumbers?.[bowlerDetails?.id]
              })`,
          });

        if (
          [Wickets.Catch_Wicket_Keeper, Wickets.Stumped].includes(
            item?.value as Wickets
          )
        ) {
          if (currentInningNumber == 1)
            setSelectedFielder({
              id: matchData?.team2WicketKeeper,
              value:
                bowlingTeamPlayers?.[matchData?.team2WicketKeeper] &&
                `${bowlingTeamPlayers?.[matchData?.team2WicketKeeper]} (${matchData?.playersLatestJerseyNumbers?.[
                matchData?.team2WicketKeeper
                ]
                })`,
            });
          if (currentInningNumber == 2)
            setSelectedFielder({
              id: matchData?.team1WicketKeeper,
              value:
                bowlingTeamPlayers?.[matchData?.team1WicketKeeper] &&
                `${bowlingTeamPlayers?.[matchData?.team1WicketKeeper]} (${matchData?.playersLatestJerseyNumbers?.[
                matchData?.team1WicketKeeper
                ]
                })`,
            });
          if (currentInningNumber == 3) {
            if (matchData?.isFollowon == 1) {
              setSelectedFielder({
                id: matchData?.team1WicketKeeper,
                value:
                  bowlingTeamPlayers?.[matchData?.team1WicketKeeper] &&
                  `${bowlingTeamPlayers?.[matchData?.team1WicketKeeper]} (${matchData?.playersLatestJerseyNumbers?.[
                  matchData?.team1WicketKeeper
                  ]
                  })`,
              });
            } else {
              setSelectedFielder({
                id: matchData?.team2WicketKeeper,
                value:
                  bowlingTeamPlayers?.[matchData?.team2WicketKeeper] &&
                  `${bowlingTeamPlayers?.[matchData?.team2WicketKeeper]} (${matchData?.playersLatestJerseyNumbers?.[
                  matchData?.team2WicketKeeper
                  ]
                  })`,
              });
            }
          }
          if (currentInningNumber == 4) {
            if (matchData?.isFollowon == 1) {
              setSelectedFielder({
                id: matchData?.team2WicketKeeper,
                value:
                  bowlingTeamPlayers?.[matchData?.team2WicketKeeper] &&
                  `${bowlingTeamPlayers?.[matchData?.team2WicketKeeper]} (${matchData?.playersLatestJerseyNumbers?.[
                  matchData?.team2WicketKeeper
                  ]
                  })`,
              });
            } else {
              setSelectedFielder({
                id: matchData?.team1WicketKeeper,
                value:
                  bowlingTeamPlayers?.[matchData?.team1WicketKeeper] &&
                  `${bowlingTeamPlayers?.[matchData?.team1WicketKeeper]} (${matchData?.playersLatestJerseyNumbers?.[
                  matchData?.team1WicketKeeper
                  ]
                  })`,
              });
            }
          }
        }

        if (item?.value === Wickets.Run_Out)
          setRunOutPlayer(strikerDetails?.name);

        if (item?.value === Wickets.Obstructing_The_Field) {
          setObstructingTheField(strikerDetails?.name);
        }

        setOutType(item);
      }
    },
    [outType, matchData, bowlerDetails, currentInningNumber, bowlingTeamPlayers]
  );
  console.log("====================", runs);
  console.log("runoutType=============", runoutType);


  const resetStriker = () => {
    if (matchData?.seriesType === "PairCricket") return;
    glDispatch(setStriker(strikerNonStrikerInitialValues));
  };

  const resetNonStriker = () => {
    if (matchData?.seriesType === "PairCricket") return;
    glDispatch(setNonStriker(strikerNonStrikerInitialValues));
  };

  const resetStrikerAndNonStriker = ({ player }: { player: string }) => {
    if (player === strikerDetails?.name) {
      resetStriker();
    } else if (player === nonStrikerDetails?.name) {
      resetNonStriker();
    }
  };

  const onClickSave = async ({ item }: { item: WicketItem }) => {
    setIsLoading(true);

    addActionsBeforeBallSave(
      ACTION_LOGS.SAVE_WICKET(wicketIdByType[item?.value as any])
    );

    if (item?.value === Wickets.Bowled) {
      resetStriker();
      await cricketController.createBall({
        ballType: "Good Ball",
        outMethod: "b",
        outPerson: strikerDetails?.id,
        wicketTaker1: bowlerDetails?.id,
        batsman: strikerDetails?.id,
        runs: 0,
      });
      navigation.goBack();
    } else if (item?.value === Wickets.Catch_Fielder) {
      const data = {
        ballType: "Good Ball",
        outMethod: "ct",
        outPerson: strikerDetails?.id,
        wicketTaker1: bowlerDetails?.id,
        wicketTaker2:
          selectedFielder?.value === SUBSTITUTE
            ? -1
            : Number(selectedFielder?.id),
        runs: 0,
        substituteName,
        batsman: strikerDetails?.id,
        bowler: bowlerDetails?.id,
        runner: nonStrikerDetails?.id,
      };

      if (actionsData?.enablePitchMap) {
        navigation.navigate(PITCH_MAP_DIRECTIONS, {
          data,
        });
      } else if (actionsData?.enableDirections) {
        navigation.navigate(WAGON_WHEEL_DIRECTIONS, {
          data,
        });
      } else {
        await cricketController.createBall(data);
        navigation.goBack();
      }

      resetStriker();
    } else if (item?.value === Wickets.Catch_Wicket_Keeper) {
      const data = {
        ballType: "Good Ball",
        outMethod: "ctw",
        outPerson: strikerDetails?.id,
        wicketTaker1: bowlerDetails?.id,
        wicketTaker2:
          selectedFielder?.value === SUBSTITUTE
            ? -1
            : Number(selectedFielder?.id),
        runs: 0,
        substituteName,
        batsman: strikerDetails?.id,
        bowler: bowlerDetails?.id,
        runner: nonStrikerDetails?.id,
      };

      if (actionsData?.enablePitchMap) {
        navigation.navigate(PITCH_MAP_DIRECTIONS, {
          data,
        });
      } else if (actionsData?.enableDirections) {
        navigation.navigate(WAGON_WHEEL_DIRECTIONS, {
          data,
        });
      } else {
        await cricketController.createBall(data);
        navigation.goBack();
      }

      resetStriker();
    } else if (item?.value === Wickets.LBW) {
      await cricketController.createBall({
        ballType: "Good Ball",
        outMethod: "lbw",
        outPerson: strikerDetails?.id,
        wicketTaker1: bowlerDetails?.id,
        wicketTaker2: 0,
        runs: 0,
      });
      resetStriker();
      navigation.goBack();
    } else if (item?.value === Wickets.Stumped) {
      await cricketController.createBall({
        ballType: isBallWide ? "Wide" : "Good Ball",
        outMethod: "st",
        outPerson: strikerDetails?.id,
        wicketTaker1: bowlerDetails?.id,
        wicketTaker2:
          selectedFielder?.value === SUBSTITUTE
            ? -1
            : Number(selectedFielder?.id),
        runs: isBallWide ? 1 : 0,
        substituteName,
      });
      resetStriker();
      navigation.goBack();
    } else if (item?.value === Wickets.Run_Out) {
      let batsman = { ...strikerDetails };
      let runner = { ...nonStrikerDetails };

      resetStrikerAndNonStriker({ player: runoutPlayer });

      const data = {
        ballType: ballType,
        batsman: batsman?.id ?? 0,
        runner: runner?.id ?? 0,
        outMethod: "ro",
        outPerson:
          runoutPlayer == runner?.name
            ? runner?.id
            : runoutPlayer == batsman?.name
              ? batsman?.id
              : 0,
        wicketTaker1:
          selectedFielder?.value === SUBSTITUTE
            ? -1
            : Number(selectedFielder?.id),
        wicketTaker2:
          selectedFielder?.value === SUBSTITUTE
            ? -1
            : Number(selectedFielder2?.id),
        runs: runs ? Number(runs) : 0,
        // isFour: runs,
        // isSix: runs,
        substituteName,
      };

      if (actionsData?.enablePitchMap) {
        navigation.navigate(PITCH_MAP_DIRECTIONS, {
          data,
        });
      } else if (actionsData?.enableDirections) {
        navigation.navigate(WAGON_WHEEL_DIRECTIONS, {
          data,
        });
      } else {
        await cricketController.createBall(data);
        navigation.goBack();
      }
    } else if (item?.value === Wickets.Hit_Wicket) {
      await cricketController.createBall({
        ballType: isBallWide ? "Wide" : "Good Ball",
        outMethod: "ht",
        outPerson: strikerDetails?.id,
        wicketTaker1: bowlerDetails?.id,
        wicketTaker2: 0,
        runs: isBallWide ? 1 : 0,
      });
      resetStriker();
      navigation.goBack();
    } else if (item?.value === Wickets.Handled_Ball) {
      const data = {
        ballType: "Good Ball",
        outMethod: "hdb",
        outPerson: strikerDetails?.id,
        wicketTaker1: bowlerDetails?.id,
        wicketTaker2: 0,
        runs: 0,
        batsman: strikerDetails?.id,
        bowler: bowlerDetails?.id,
        runner: nonStrikerDetails?.id,
      };

      // Call ptichmap

      if (actionsData?.enablePitchMap) {
        navigation.navigate(PITCH_MAP_DIRECTIONS, {
          data,
        });
      } else if (actionsData?.enableDirections) {
        navigation.navigate(WAGON_WHEEL_DIRECTIONS, {
          data,
        });
      } else {
        await cricketController.createBall(data);
        navigation.goBack();
      }

      resetStriker();
    } else if (item?.value === Wickets.Hit_Ball_Twice) {
      // Call ptichmap

      const data = {
        ballType: "Good Ball",
        outMethod: "hbt",
        outPerson: strikerDetails?.id,
        wicketTaker1: bowlerDetails?.id,
        wicketTaker2: 0,
        runs: 0,
        batsman: strikerDetails?.id,
        bowler: bowlerDetails?.id,
        runner: nonStrikerDetails?.id,
      };

      if (actionsData?.enablePitchMap) {
        navigation.navigate(PITCH_MAP_DIRECTIONS, {
          data,
        });
      } else if (actionsData?.enableDirections) {
        navigation.navigate(WAGON_WHEEL_DIRECTIONS, {
          data,
        });
      } else {
        await cricketController.createBall(data);
        navigation.goBack();
      }

      resetStriker();
    } else if (item?.value === Wickets.Timed_Out) {
      await cricketController.createBall({
        ballType: "No Count Ball",
        outMethod: "to",
        outPerson: strikerDetails?.id,
        wicketTaker1: bowlerDetails?.id,
        wicketTaker2: 0,
        runs: 0,
      });
      resetStriker();
      navigation.goBack();
    } else if (item?.value === Wickets.Run_Out_Mankad) {
      // Call ptichmap

      const data = {
        ballType: "No Count Ball",
        outMethod: "mk",
        outPerson: nonStrikerDetails?.id,
        wicketTaker1: bowlerDetails?.id,
        wicketTaker2: 0,
        runs: 0,
        batsman: strikerDetails?.id,
        bowler: bowlerDetails?.id,
        runner: nonStrikerDetails?.id,
      };

      if (actionsData?.enablePitchMap) {
        navigation.navigate(PITCH_MAP_DIRECTIONS, {
          data,
        });
      } else if (actionsData?.enableDirections) {
        navigation.navigate(WAGON_WHEEL_DIRECTIONS, {
          data,
        });
      } else {
        await cricketController.createBall(data);
        navigation.goBack();
      }

      resetNonStriker();
    } else if (item?.value === Wickets.Retired_Out) {
      await cricketController.createBall({
        ballType: "No Count Ball",
        outMethod: "rto",
        outPerson: strikerDetails?.id,
        wicketTaker1: bowlerDetails?.id,
        wicketTaker2: 0,
        runs: 0,
      });
      resetStriker();
      navigation.goBack();
    } else if (item?.value === Wickets.Obstructing_The_Field) {
      let batsman = { ...strikerDetails };
      let runner = { ...nonStrikerDetails };

      resetStrikerAndNonStriker({ player: obstructingTheField });

      const data = {
        ballType: ballType,
        batsman: batsman?.id ?? 0,
        runner: runner?.id ?? 0,
        outMethod: "obf",
        outPerson:
          obstructingTheField == runner?.name
            ? runner?.id
            : obstructingTheField == batsman?.name
              ? batsman?.id
              : 0,
        wicketTaker1: bowlerDetails?.id,
        wicketTaker2: 0,
        runs: runs ? Number(runs) : 0,
        // isFour: runs.isFour,
        // isSix: runs.isSix,
        substituteName,
      };

      if (actionsData?.enablePitchMap) {
        navigation.navigate(PITCH_MAP_DIRECTIONS, {
          data,
        });
      } else if (actionsData?.enableDirections) {
        navigation.navigate(WAGON_WHEEL_DIRECTIONS, {
          data,
        });
      } else {
        await cricketController.createBall(data);
        navigation.goBack();
      }
    }

    setIsLoading(false);
  };

  const renderItem = useCallback(
    ({ item }: { item: WicketItem }) => (
      <View
        mb={10}
        rounded={10}
        borderWidth={1}
        bg={newDesignColors.white}
        borderColor={newDesignColors.borderColor}
      >
        <Pressable
          onPress={async () => {
            setIsClickedOnce(true);
            setShowSubstituteName(false);

            if (
              ![
                Wickets.Stumped,
                Wickets.Run_Out,
                Wickets.Hit_Wicket,
                Wickets.Catch_Fielder,
                Wickets.Catch_Wicket_Keeper,
                Wickets.Obstructing_The_Field,
              ].includes(item?.value as Wickets)
              //  &&
              // !isClickedOnce
            ) {
              setOutType(item);
              onClickSave({ item });
              // setIsClickedOnce(false);
            } else {
              handleOnChange(item);
              // setIsClickedOnce(false);
            }
          }}
        >
          <HStack p={10} alignItems="center" justifyContent="space-between">
            <Text variant="mediumTextBlack">{item?.label}</Text>
            <CheckBox
              onPress={async () => {
                setIsClickedOnce(true);
                setShowSubstituteName(false);

                if (
                  ![
                    Wickets.Stumped,
                    Wickets.Run_Out,
                    Wickets.Hit_Wicket,
                    Wickets.Catch_Fielder,
                    Wickets.Catch_Wicket_Keeper,
                    Wickets.Obstructing_The_Field,
                  ].includes(item?.value as Wickets)
                  //  &&
                  // !isClickedOnce
                ) {
                  await onClickSave({ item });
                  // setIsClickedOnce(false);
                } else {
                  handleOnChange(item);
                  // setIsClickedOnce(false);
                }
              }}
              checked={item?.value === outType?.value}
              style={{ paddingBottom: 0 }}
            />
          </HStack>
        </Pressable>

        {[
          Wickets.Stumped,
          Wickets.Catch_Fielder,
          Wickets.Catch_Wicket_Keeper,
        ].includes(outType?.value as Wickets) &&
          item?.value === outType?.value && (
            <VStack
              mx={10}
              mb={10}
              borderTopWidth={1}
              borderColor={newDesignColors.borderColor}
            >
              <Text my={12} variant="cardText">
                {t("CAUGHT_BY")}
              </Text>
              <Pressable
                onPress={() => {
                  setIsModalOpen(true);
                }}
              >
                <HStack alignItems="center" justifyContent="space-between">
                  <Text variant="mediumText11">
                    {Wickets.Catch_Fielder === outType?.value
                      ? t("CHOOSE_FIELDER")
                      : t("CHOOSE_WICKET_KEEPER")}
                  </Text>
                  <HStack
                    gap={10}
                    alignItems="center"
                    justifyContent="flex-end"
                  >
                    <HtmlEntitiesText
                      text={selectedFielder?.value}
                      variant="mediumText11"
                    />
                    {/* <Text variant="mediumText11">{selectedFielder?.value}</Text> */}
                    <Image
                      w={22}
                      h={22}
                      alt=""
                      source={require("../../../assets/icons/arrow_drop_down.png")}
                    />
                  </HStack>
                </HStack>
              </Pressable>

              {Wickets.Stumped !== outType?.value && (
                <HStack
                  mt={15}
                  gap={12}
                  alignItems="center"
                  justifyContent="flex-end"
                >
                  <CustomButton
                    title={t("CANCEL")}
                    pressableStyle={{
                      flex: 1,
                      paddingVertical: 12,
                      paddingHorizontal: 20,
                      backgroundColor: newDesignColors.white,
                      borderWidth: 1,
                      borderColor: newDesignColors.dotColor,
                    }}
                    textStyle={{ color: newDesignColors.dotColor }}
                    textVariant="semiBoldText11Grey1"
                    onPress={() => {
                      navigation.goBack();
                    }}
                  />
                  <CustomButton
                    title={t("SAVE_CAMEL_CASE")}
                    disabled={isButtonEnabled}
                    pressableStyle={{
                      flex: 1,
                      paddingVertical: 12,
                      paddingHorizontal: 27.5,
                      borderWidth: 1,
                      borderColor: newDesignColors.primaryColor,
                    }}
                    textVariant="semiBoldText11White"
                    onPress={() => {
                      onClickSave({ item });
                    }}
                  />
                </HStack>
              )}
            </VStack>
          )}

        {[Wickets.Stumped, Wickets.Hit_Wicket].includes(
          outType?.value as Wickets
        ) &&
          item?.value === outType?.value && (
            <View m={10} mt={0}>
              <Divider h={1} mb={12} bg={newDesignColors.borderColor} />
              <Pressable
                onPress={() => {
                  setIsBallWide(!isBallWide);
                }}
              >
                <HStack alignItems="center" justifyContent="space-between">
                  <Text variant="mediumTextBlack">{t("IS_BALL_WIDE")}</Text>
                  <CheckBox
                    label={""}
                    checked={isBallWide}
                    style={{ paddingBottom: 0 }}
                    onPress={(checked) => {
                      setIsBallWide(checked);
                    }}
                  />
                </HStack>
              </Pressable>

              <HStack
                mt={15}
                gap={12}
                alignItems="center"
                justifyContent="flex-end"
              >
                <CustomButton
                  title={t("CANCEL")}
                  pressableStyle={{
                    flex: 1,
                    paddingVertical: 12,
                    paddingHorizontal: 20,
                    backgroundColor: newDesignColors.white,
                    borderWidth: 1,
                    borderColor: newDesignColors.dotColor,
                  }}
                  textStyle={{ color: newDesignColors.dotColor }}
                  textVariant="semiBoldText11Grey1"
                  onPress={() => {
                    navigation.goBack();
                  }}
                />
                <CustomButton
                  title={t("SAVE_CAMEL_CASE")}
                  disabled={isButtonEnabled}
                  pressableStyle={{
                    flex: 1,
                    paddingVertical: 12,
                    paddingHorizontal: 27.5,
                    borderWidth: 1,
                    borderColor: newDesignColors.primaryColor,
                  }}
                  textVariant="semiBoldText11White"
                  onPress={() => onClickSave({ item })}
                />
              </HStack>
            </View>
          )}

        {Wickets.Run_Out === outType?.value &&
          item?.value === outType?.value && (
            <VStack
              mx={10}
              borderTopWidth={1}
              borderColor={newDesignColors.borderColor}
            >
              <Text mt={12} variant="cardText">
                {t("RUNOUT_BATTER")}
              </Text>
              <HStack my={14}>
                {batsmansOptions?.map((type) => (
                  <View key={type?.value} flex={1}>
                    <Radio
                      label={type.label}
                      isActive={runoutPlayer === type?.value}
                      handlePress={() => setRunOutPlayer(type?.value)}
                      pressableStyle={{ paddingVertical: 0 }}
                    />
                  </View>
                ))}
              </HStack>

              <Divider h={1} mb={10} bg={newDesignColors.borderColor} />

              <HStack alignItems="center">
                <View
                  pr={15}
                  gap={10}
                  flex={1}
                  borderRightWidth={1}
                  borderColor={newDesignColors.borderColor}
                >
                  <Text variant="cardText">{t("FIELDER1")}</Text>
                  <Pressable
                    onPress={() => {
                      setIsModalOpen(true);
                    }}
                  >
                    <HStack alignItems="center" justifyContent="space-between">
                      <HtmlEntitiesText
                        text={
                          selectedFielder?.value
                            ? String(selectedFielder?.value)?.trim()
                            : t("CHOOSE_FIELDER")
                        }
                        variant="mediumTextBlack"
                      />
                      {/* <Text variant="mediumTextBlack">
                        {selectedFielder?.value
                          ? String(selectedFielder?.value)?.trim()
                          : CHOOSE_FIELDER}
                      </Text> */}
                      <Image
                        w={22}
                        h={22}
                        alt=""
                        source={require("../../../assets/icons/arrow_drop_down.png")}
                      />
                    </HStack>
                  </Pressable>
                </View>
                <View ml={14} gap={10} flex={1}>
                  <Text variant="cardText">{t("FIELDER2")}</Text>

                  <Pressable
                    onPress={() => {
                      setIsModal2Open(true);
                    }}
                  >
                    <HStack alignItems="center" justifyContent="space-between">
                      <HtmlEntitiesText
                        text={
                          selectedFielder2?.value
                            ? String(selectedFielder2?.value)?.trim()
                            : t("CHOOSE_FIELDER2")
                        }
                        variant="mediumTextBlack"
                      />
                      {/* <Text variant="mediumTextBlack">
                        {selectedFielder2?.value
                          ? String(selectedFielder2?.value)?.trim()
                          : CHOOSE_FIELDER2}
                      </Text> */}

                      <Image
                        w={22}
                        h={22}
                        alt=""
                        source={require("../../../assets/icons/arrow_drop_down.png")}
                      />
                    </HStack>
                  </Pressable>
                </View>
              </HStack>

              <Divider h={1} my={12} bg={newDesignColors.borderColor} />

              <HStack flex={1} alignItems="center">
                <Pressable
                  flex={1}
                  onPress={() => {
                    setIsBallTypeModalOpen(true);
                  }}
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
                    inputRef.current?.focus();
                  }}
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
                          placeholder="Enter"
                          ref={inputRef}
                          fontSize={12}
                          paddingVertical={0}
                          paddingHorizontal={0}
                          editable={
                            runoutType === ''
                              ? true
                              : false
                          }
                          // onChangeText={setRuns}
                          onChangeText={(e) => {
                            if (isNumber(e[e.length - 1])) {
                              setRuns(e);
                            }
                          }}
                          keyboardType="number-pad"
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

              <Divider h={1} mt={12} bg={newDesignColors.borderColor} />

              <HStack
                my={15}
                gap={12}
                alignItems="center"
                justifyContent="flex-end"
              >
                <CustomButton
                  title={t("CANCEL")}
                  pressableStyle={{
                    flex: 1,
                    paddingVertical: 12,
                    paddingHorizontal: 20,
                    backgroundColor: newDesignColors.white,
                    borderWidth: 1,
                    borderColor: newDesignColors.dotColor,
                  }}
                  textStyle={{ color: newDesignColors.dotColor }}
                  textVariant="semiBoldText11Grey1"
                  onPress={() => {
                    navigation.goBack();
                  }}
                />
                <CustomButton
                  title={t("SAVE_CAMEL_CASE")}
                  disabled={isButtonEnabled}
                  pressableStyle={{
                    flex: 1,
                    paddingVertical: 12,
                    paddingHorizontal: 27.5,
                    borderWidth: 1,
                    borderColor: newDesignColors.primaryColor,
                  }}
                  textVariant="semiBoldText11White"
                  onPress={() => onClickSave({ item })}
                />
              </HStack>
            </VStack>
          )}

        {Wickets.Obstructing_The_Field === outType?.value &&
          item?.value === outType?.value && (
            <VStack
              mx={10}
              borderTopWidth={1}
              borderColor={newDesignColors.borderColor}
            >
              <Text mt={12} mb={15} variant="cardText">
                {t("OFFENDING_BATTER")}
              </Text>
              <View gap={8}>
                {batsmansOptions?.map((type) => (
                  <Radio
                    key={type?.value}
                    label={type.label}
                    handlePress={() => {
                      setObstructingTheField(type?.value);
                    }}
                    pressableStyle={{ paddingVertical: 0 }}
                    radioButtonStyle={{ height: 12, width: 12 }}
                    isActive={obstructingTheField === type?.value}
                  />
                ))}
              </View>

              <Divider h={1} my={12} bg={newDesignColors.borderColor} />

              <HStack flex={1} alignItems="center">
                <Pressable
                  flex={1}
                  onPress={() => {
                    setIsBallTypeModalOpen(true);
                  }}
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
                    inputRef.current?.focus();
                  }}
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
                          placeholder="Enter"
                          paddingVertical={0}
                          paddingHorizontal={0}
                          editable={
                            runoutType === ''
                              ? true
                              : false
                          }
                          fontSize={12}
                          // onChangeText={setRuns}
                          onChangeText={(e) => {
                            if (isNumber(e[e.length - 1])) {
                              setRuns(e);
                            }
                          }}
                          keyboardType="number-pad"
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

              <Divider h={1} mt={12} bg={newDesignColors.borderColor} />

              <HStack
                my={15}
                gap={12}
                alignItems="center"
                justifyContent="flex-end"
              >
                <CustomButton
                  title={t("CANCEL")}
                  pressableStyle={{
                    flex: 1,
                    borderWidth: 1,
                    paddingVertical: 12,
                    paddingHorizontal: 20,
                    backgroundColor: newDesignColors.white,
                    borderColor: newDesignColors.dotColor,
                  }}
                  textStyle={{ color: newDesignColors.dotColor }}
                  textVariant="semiBoldText11Grey1"
                  onPress={() => {
                    navigation.goBack();
                  }}
                />
                <CustomButton
                  title={t("SAVE_CAMEL_CASE")}
                  disabled={isButtonEnabled}
                  pressableStyle={{
                    flex: 1,
                    borderWidth: 1,
                    paddingVertical: 12,
                    paddingHorizontal: 27.5,
                    borderColor: newDesignColors.primaryColor,
                  }}
                  textVariant="semiBoldText11White"
                  onPress={() => onClickSave({ item })}
                />
              </HStack>
            </VStack>
          )}

        {showSubstituteName && item?.value === outType?.value && (
          <FloatingInput
            label={t("SUBSTITUTE_NAME")}
            showEditIcon={false}
            onChange={setSubstituteName}
            value={substituteName}
            contentStyle={{
              marginHorizontal: 10,
              marginTop: 0,
              marginBottom: 6,
            }}
          />
        )}
      </View>
    ),
    [
      runs,
      outType,
      ballType,
      inputRef,
      navigation,
      isBallWide,
      runoutPlayer,
      isClickedOnce,
      handleOnChange,
      substituteName,
      selectedFielder,
      isButtonEnabled,
      selectedFielder2,
      showSubstituteName,
      obstructingTheField,
    ]
  );

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <>
      <FlatList
        px={13}
        mt={10}
        flex={1}
        data={wickets}
        bg={newDesignColors.backgroundColor}
        keyExtractor={(item) => item?.value}
        renderItem={renderItem}
        ListFooterComponentStyle={{ marginTop: 20, marginBottom: 30 }}
      />

      {isModalOpen && (
        <SelectModalComponent
          data={[
            { id: SUBSTITUTE, value: SUBSTITUTE },
            ...convertObjectToArray(
              appendJerseyNumbersToPlayers(
                bowlingTeamPlayers,
                matchData?.playersLatestJerseyNumbers
              )
            ),
          ]}
          showModal={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onClickCancel={() => {
            setIsModalOpen(false);
          }}
          onClickOk={(data) => {
            if (data?.value === SUBSTITUTE) {
              setShowSubstituteName(true);
            }
            setSelectedFielder(data);
            setIsModalOpen(false);
          }}
          value={selectedFielder}
          rightButtonTitle={t("CONTINUE")}
          contentStyle={{ width: "70%" }}
          headerTitle={t("CHOOSE_FIELDER")}
        />
      )}

      {isModal2Open && (
        <SelectModalComponent
          data={[
            { id: SUBSTITUTE, value: SUBSTITUTE },
            ...convertObjectToArray(
              appendJerseyNumbersToPlayers(
                bowlingTeamPlayers,
                matchData?.playersLatestJerseyNumbers
              )
            ),
          ]}
          showModal={isModal2Open}
          onClickCancel={() => {
            setIsModal2Open(false);
          }}
          // showFooterDivider={true}
          // showHeaderDivider={true}
          value={selectedFielder2}
          rightButtonTitle={t("CONTINUE")}
          headerTitle={t("CHOOSE_FIELDER")}
          contentStyle={{ width: "70%" }}
          onClose={() => setIsModal2Open(false)}
          onClickOk={(data) => {
            if (data?.value === SUBSTITUTE) {
              setShowSubstituteName(true);
            }
            setSelectedFielder2(data);
            setIsModal2Open(false);
          }}
        />
      )}

      {isBallTypeModalOpen && (
        <SelectModalComponent
          data={ballTypes}
          headerTitle={t("BALL_TYPE")}
          // showFooterDivider={true}
          // showHeaderDivider={true}
          showModal={isBallTypeModalOpen}
          value={ballType ? { id: ballType, value: ballType } : undefined}
          contentStyle={{ maxWidth: "70%", maxHeight: "45%" }}
          onClose={() => setIsBallTypeModalOpen(false)}
          onClickCancel={() => setIsBallTypeModalOpen(false)}
          onClickOk={(data) => {
            console.log("data?.value==============", data?.value);

            if (data?.value === "Wide") {
              setRunoutType("Wide");
              setRuns('1')
              setOpenWidesBottomSheet(true);
              setIsBallTypeModalOpen(false);
              setBallType(data?.value);
              // setRuns(`${actionsData?.wideBallRuns}`);
            }
            else if (data?.value === "No Ball" || data?.value === "No Ball of Bat") {
              setRuns(`${actionsData?.noballRuns}`);
              setRunoutType("NoBall");
              setRuns('1')
              setOpenNoBallsBottomSheet(true);
              setIsBallTypeModalOpen(false);
              setBallType(data?.value);

            }
            else if (data?.value === "Leg Bye") {
              setRunoutType("LegBye");
              setOpenLegByesBottomSheet(true);
              setIsBallTypeModalOpen(false);
              setBallType(data?.value);
              setRuns('1')
              // setRunoutType("Wide");
              // setRuns(`${actionsData?.wideBallRuns}`);
            }
            else if (data?.value === "Bye") {
              setRunoutType("Bye");
              setOpenByesBottomSheet(true);
              setIsBallTypeModalOpen(false);
              setRuns('1')
              setBallType(data?.value);
              // setRunoutType("Wide");
              // setRuns(`${actionsData?.wideBallRuns}`);
            }

            else if (data?.value === "Penalties") {
              setRunoutType("Penalties");
              setOpenPenaltiesBottomSheet(true);
              setIsBallTypeModalOpen(false);
              setIsBallTypeModalOpen(false);
              setBallType(data?.value);
              setRuns('0')
              // setRunoutType("Wide");
              // setRuns(`${actionsData?.wideBallRuns}`);
            }
            else {
              console.log("================else");

              setBallType(data?.value);
              setIsBallTypeModalOpen(false);
              setRunoutType('')
              setRuns('')
            }
          }}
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
          console.log("data?.ballType}", data);
          setBallType(data?.ballType as keyof Extras);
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
    </>
  );
};
