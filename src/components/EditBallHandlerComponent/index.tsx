import {
  Divider,
  HStack,
  Image,
  Input,
  InputField,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useEffect, useRef, useState } from "react";
import {
  ballTypes,
  EditBallController,
  Extras,
  wickets,
} from "../../controllers/EditBallController";
import { StringOrNumber } from "../../interfaces/ScoringInterface";
import { getLiveMatchDetails } from "../../store/selector";
import { newDesignColors } from "../../styles/colors";
import { isNumber } from "../../utils/common";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import {
  SELECT_BATTER,
  SELECT_BOWLER,
  SELECT_RUNNER,
} from "../../utils/strings";
import { ConditionalRender } from "../ConditionalRender";
import { HtmlEntitiesText } from "../HtmlEntitiesText";
import { InfoCardDropdownProps } from "../InfoCardDropdown/InfoCardDropdown.interfaces";
import { SelectModalComponent } from "../SelectModalComponent";
import {
  EditBallHandlerComponentProps,
  HorizontalSectionProps,
} from "./EditBallHandlerComponent.interfaces";

export const EditBallHandlerComponent = ({
  showOutMethod = true,
  getBallData,
  selectedInnings,
  selectedOver,
  defaultBallData,
}: EditBallHandlerComponentProps) => {
  const editBallController = new EditBallController();

  const matchData = useGlSelector(getLiveMatchDetails);

  const [isRunnerModalOpen, setIsRunnerModalOpen] = useState(false);
  const [isBowlerModalOpen, setIsBowlerModalOpen] = useState(false);
  const [isBatsmanModalOpen, setIsBatsmanModalOpen] = useState(false);
  const [isBallTypeModalOpen, setIsBallTypeModalOpen] = useState(false);
  const [isOutMethodModalOpen, setIsOutMethodModalOpen] = useState(false);
  const [isOutPersonModalOpen, setIsOutPersonModalOpen] = useState(false);
  const [isWicketTaker1ModalOpen, setIsWicketTaker1ModalOpen] = useState(false);
  const [isWicketTaker2ModalOpen, setIsWicketTaker2ModalOpen] = useState(false);

  const [runs, setRuns] = useState<string>();
  const [runner, setRunner] = useState<number | null>();
  const [bowler, setBowler] = useState<number | null>();
  const [batsman, setBatsman] = useState<number | null>();
  const [playerRole, setPlayerRole] = useState<string>("");
  const [ballType, setBallType] = useState<keyof Extras | undefined>();
  const [outPerson, setOutPerson] = useState<StringOrNumber | null>("Select");
  const [wicketTaker1, setWicketTaker1] = useState<StringOrNumber | undefined>(
    "Select"
  );
  const [wicketTaker2, setWicketTaker2] = useState<StringOrNumber | undefined>(
    "Select"
  );
  const [outMethod, setOutMethod] = useState<StringOrNumber | undefined>("");

  const inputRef = useRef(null);

  const getPlayers = ({ battingTeam = false }: { battingTeam: boolean }) => {
    if (selectedInnings?.id == 1) {
      if (battingTeam) return matchData?.players1;
      else return matchData?.players2;
    } else if (selectedInnings?.id == 2) {
      if (battingTeam) return matchData?.players2;
      else return matchData?.players1;
    } else if (selectedInnings?.id == 3) {
      if (matchData?.isFollowon == 1) {
        if (battingTeam) return matchData?.players2;
        else return matchData?.players1;
      } else {
        if (battingTeam) return matchData?.players1;
        else return matchData?.players2;
      }
    } else if (selectedInnings?.id == 4) {
      if (matchData?.isFollowon == 1) {
        if (battingTeam) return matchData?.players1;
        else return matchData?.players2;
      } else {
        if (battingTeam) return matchData?.players2;
        else return matchData?.players1;
      }
    }
  };

  useEffect(() => {
    setBallType("Good Ball");
    setOutPerson("Select");
    setBatsman(defaultBallData?.batsman);
    setRunner(defaultBallData?.runner);
    setBowler(defaultBallData?.bowler);
    setRuns();
    setOutMethod("Select");
  }, [defaultBallData, selectedOver, selectedInnings]);

  useEffect(() => {
    getBallData?.({
      ballType: ballType ?? "",
      outPerson: outPerson && outPerson !== "Select" ? outPerson : 0,
      wicketTaker1:
        wicketTaker1 && wicketTaker1 !== "Select" ? wicketTaker1 : 0,
      wicketTaker2:
        wicketTaker2 && wicketTaker2 !== "Select" ? wicketTaker2 : 0,
      batsman,
      runner,
      bowler,
      runs,
      outMethod: outMethod !== "Select" ? outMethod : "",
    });
  }, [
    ballType,
    outPerson,
    wicketTaker1,
    wicketTaker2,
    batsman,
    runner,
    bowler,
    runs,
  ]);

  const HorizontalSection = ({
    section1,
    section2,
    showDivider = true,
  }: HorizontalSectionProps) => {
    return (
      <>
        <HStack alignItems="center" gap={10}>
          {section1}
          {section2}
        </HStack>
        {showDivider && (
          <Divider h={1} my={10} bg={newDesignColors.borderColor} />
        )}
      </>
    );
  };

  const Section = ({
    onPress,
    title,
    value,
    placeholder = "Select",
  }: InfoCardDropdownProps) => (
    <Pressable onPress={onPress} flex={1}>
      <VStack>
        <Text variant="mediumText11DotColor">{title}</Text>

        <HStack alignItems="center" justifyContent="space-between" pt={5}>
          <HtmlEntitiesText
            text={value !== "" ? value : placeholder}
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
  );

  return (
    <VStack
      mt={12}
      px={13}
      py={12}
      rounded={15}
      borderWidth={1}
      borderColor={newDesignColors.borderColor}
      backgroundColor={newDesignColors.white}
    >
      <HorizontalSection
        section1={
          <Section
            title={t("BATTER")}
            value={
              batsman
                ? String(getPlayers({ battingTeam: true })?.[batsman]).trim()
                : ""
            }
            onPress={() => {
              setIsBatsmanModalOpen(true);
              setPlayerRole(SELECT_BATTER);
            }}
          />
        }
        section2={
          <Section
            title={t("RUNNER")}
            value={
              runner
                ? String(getPlayers({ battingTeam: true })?.[runner])?.trim()
                : ""
            }
            onPress={() => {
              setIsRunnerModalOpen(true);
              setPlayerRole(SELECT_RUNNER);
            }}
          />
        }
      />
      <HStack alignItems="center" gap={10}>
        <Section
          title={t("BOWLER")}
          value={
            bowler
              ? String(getPlayers({ battingTeam: false })?.[bowler])?.trim()
              : ""
          }
          onPress={() => {
            setIsBowlerModalOpen(true);
            setPlayerRole(SELECT_BOWLER);
          }}
        />
        <Pressable
          onPress={() => {
            inputRef.current?.focus();
          }}
          flex={1}
        >
          <HStack alignItems="flex-end" justifyContent="space-between" flex={1}>
            <VStack gap={6} flex={1}>
              <Text variant="mediumText11DotColor">{t("RUNS1")}</Text>
              <Input
                m={0}
                p={0}
                h={20}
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
                  placeholder="Enter"
                  placeholderTextColor={newDesignColors.black}
                  fontSize={12}
                  keyboardType="number-pad"
                />
              </Input>
            </VStack>
            <Image
              w={23}
              h={23}
              alt=""
              source={require("../../../assets/icons/edit.png")}
            />
          </HStack>
        </Pressable>
      </HStack>

      <Divider h={1} my={10} bg={newDesignColors.borderColor} />

      <HorizontalSection
        section1={
          <Section
            title={t("BALL_TYPE")}
            value={ballType as string}
            onPress={() => {
              setIsBallTypeModalOpen(true);
            }}
          />
        }
        section2={
          <ConditionalRender
            condition={showOutMethod}
            ifTrue={
              <Section
                title={t("OUT_METHOD")}
                value={outMethod as string}
                onPress={() => {
                  setIsOutMethodModalOpen(true);
                }}
              />
            }
            ifFalse={<View flex={1} />}
          />
        }
        showDivider={outMethod !== "Select"}
      />

      {outMethod !== "Select" && (
        <View>
          <HorizontalSection
            section1={
              <Section
                title={t("OUT_PERSON")}
                value={
                  outPerson && outPerson === "Select"
                    ? outPerson
                    : outPerson &&
                      getPlayers({ battingTeam: true })?.[outPerson]
                }
                onPress={() => {
                  setIsOutPersonModalOpen(true);
                }}
              />
            }
            section2={
              <Section
                title={t("WICKET_TAKER1")}
                value={
                  wicketTaker1 && wicketTaker1 === "Select"
                    ? wicketTaker1
                    : wicketTaker1 &&
                      getPlayers({ battingTeam: false })?.[wicketTaker1]
                }
                onPress={() => {
                  setIsWicketTaker1ModalOpen(true);
                }}
              />
            }
          />

          <HorizontalSection
            section1={
              <Section
                title={t("WICKET_TAKER2")}
                value={
                  wicketTaker2 && wicketTaker2 === "Select"
                    ? wicketTaker2
                    : wicketTaker2 &&
                      getPlayers({ battingTeam: false })?.[wicketTaker2]
                }
                onPress={() => {
                  setIsWicketTaker2ModalOpen(true);
                }}
              />
            }
            section2={<View flex={1} />}
            showDivider={false}
          />
        </View>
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
          data={editBallController.getBattingTeamPlayers(
            defaultBallData,
            Number(selectedInnings?.value)
          )}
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
          data={editBallController.getBattingTeamPlayers(
            defaultBallData,
            Number(selectedInnings?.value)
          )}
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
          data={editBallController.getCurrentBallBowlingTeamPlayers(
            defaultBallData,
            Number(selectedInnings?.value)
          )}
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
            if (typeof value === "string") {
              setBallType(value as keyof Extras);
            }
            setIsBallTypeModalOpen(false);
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
            defaultBallData
              ? [
                  { id: "Select", value: "Select" },
                  ...editBallController.getCurrentBallBattingTeamPlayers(
                    defaultBallData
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
            defaultBallData
              ? [
                  { id: "Select", value: "Select" },
                  ...editBallController.getCurrentBallBowlingTeamPlayers(
                    defaultBallData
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
            defaultBallData
              ? [
                  { id: "Select", value: "Select" },
                  ...editBallController.getCurrentBallBowlingTeamPlayers(
                    defaultBallData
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
    </VStack>
  );
};
