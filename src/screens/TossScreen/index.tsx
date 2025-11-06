import { HStack, ScrollView, Text, View } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  getBallsThunk,
  getLiveMatchInfoThunk,
} from "../../api/thunks/continueScoringThunk";
import { saveLiveMatchInfoThunk } from "../../api/thunks/TossThunk";
import { CancelButton } from "../../components/CancelButton";
import CustomButton from "../../components/CustomButton";
import { FlipCoin } from "../../components/FlipCoin";
import LoaderComponent from "../../components/LoaderComponent";
import { Radio } from "../../components/Radio";
import { SubmitButton } from "../../components/SubmitButton";
import { CricketController } from "../../controllers/CricketController";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { getSelectedFixtureDetails } from "../../store/selector";
import { setChangeTossState } from "../../store/slices/continueScoringSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";
import { customEvent } from "../../utils/analytics/analytics";
import { initToss } from "../../utils/analytics/analyticsEvents";
import { BATTING, BOWLING } from "../../utils/strings";
import { glDispatch, glUnwrapResult, useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { rcc, useRenderCounter } from "../../utils/perf-improvement/useRenderCounter";
import { useSelectiveForceUpdate } from "../../utils/perf-improvement/useSelectiveForceUpdate";
import { triggerForceUpdateForCreateBall } from "../../utils/perf-improvement/forceUpdate/triggerForceUpdate";

type Option = {
  id: number;
  label: string;
  value: string | number;
};

const battingAndBowlingOptions: Option[] = [
  { id: 1, label: t("BATTING"), value: BATTING },
  { id: 2, label: t("BOWLING"), value: BOWLING },
];

export const TossScreen = ({ navigation }: StackParamsList<"tossScreen">) => {
  useSelectiveForceUpdate(rcc.scoring.toss);
  const cricketController = new CricketController();
  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);

  const [isLoading, setIsLoading] = useState(false);
  const [tossWinnerChoice, setTossWinnerChoice] = useState<Option | null>();
  const [tossWonTeamDetails, setTossWonTeamDetails] = useState<Option | null>();

  const teamOptions: Option[] = [
    {
      id: 1,
      label: selectedFixtureDetails?.teamOneName ?? "Team One",
      value: selectedFixtureDetails?.teamOne ?? "",
    },
    {
      id: 2,
      label: selectedFixtureDetails?.teamTwoName ?? "Team Two",
      value: selectedFixtureDetails?.teamTwo ?? "",
    },
  ];

  const getBattingTeamId = () => {
    if (tossWonTeamDetails && tossWinnerChoice) {
      return tossWinnerChoice?.value === BATTING
        ? tossWonTeamDetails?.value
        : tossWonTeamDetails?.value === selectedFixtureDetails?.teamOne
        ? selectedFixtureDetails?.teamTwo
        : selectedFixtureDetails?.teamOne;
    }
    return null;
  };

  const onClickSubmit = async () => {
    setIsLoading(true);
    addActionsBeforeBallSave(
      ACTION_LOGS.SAVE_TOSS(
        Number(tossWonTeamDetails?.value),
        Number(getBattingTeamId())
      )
    );
    const response = glUnwrapResult(
      await glDispatch(
        saveLiveMatchInfoThunk({
          clubId: selectedFixtureDetails?.clubId ?? 0,
          matchId: selectedFixtureDetails?.matchId ?? 0,
          data: {
            battingFirst: Number(getBattingTeamId()),
            matchID: selectedFixtureDetails?.matchId,
            tossWon: Number(tossWonTeamDetails?.value) ?? 0,
          },
        })
      )
    );

    if (response?.responseState) {
      await Promise.all([
        glDispatch(
          getLiveMatchInfoThunk({
            clubId: selectedFixtureDetails?.clubId ?? 0,
            matchId: selectedFixtureDetails?.matchId ?? 0,
          })
        ),
        glDispatch(
          getBallsThunk({
            clubId: selectedFixtureDetails?.clubId ?? 0,
            matchId: selectedFixtureDetails?.matchId ?? 0,
          })
        ),
      ]);

      cricketController.calculateCurrentInningsData();
      glDispatch(setChangeTossState(false));
    }
    setIsLoading(false);
    triggerForceUpdateForCreateBall();
  };

  useEffect(() => {
    customEvent({
      event: "init_toss",
      payload: {
        ...initToss,
      },
    });
  }, []);

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <View flex={1} justifyContent="space-between" mx={13}>
      <ScrollView mx={13} flex={1}>
        <View mt={60} gap={15} alignItems="center">
          <FlipCoin
            teams={[
              {
                label: selectedFixtureDetails?.teamOneName,
                value: selectedFixtureDetails?.teamOne,
              },
              {
                label: selectedFixtureDetails?.teamTwoName,
                value: selectedFixtureDetails?.teamTwo,
              },
            ]}
            getTossWinner={(winner) => {
              setTossWonTeamDetails(winner);
              setTossWinnerChoice(battingAndBowlingOptions[0]);
            }}
          />

          <Text textAlign="center" variant="mediumText19Orange">
            {t("TAP_TO_FLIP_THE_COIN")}
          </Text>
        </View>

        <View
          p={15}
          mt={30}
          borderTopLeftRadius={14}
          borderTopRightRadius={14}
          bg={newDesignColors.primaryColor}
        >
          <Text variant="mediumText14White">{t("TOSS_WON_BY")}</Text>
        </View>

        <View
          p={16}
          gap={20}
          bg={newDesignColors.white}
          borderBottomLeftRadius={15}
          borderBottomRightRadius={15}
        >
          {teamOptions?.map((item) => (
            <Radio
              key={item.id}
              label={item.label}
              handlePress={() => setTossWonTeamDetails(item)}
              isActive={tossWonTeamDetails?.label === item?.label}
              labelContainerStyle={{ marginLeft: 11 }}
              radioButtonStyle={{ height: 20, width: 20 }}
              pressableStyle={{ paddingVertical: 0 }}
              labelVariant="textSemiBoldMedium"
              labelStyle={{
                color:
                  tossWonTeamDetails?.label === item?.label
                    ? newDesignColors.black
                    : newDesignColors.dotColor,
              }}
            />
          ))}
        </View>

        {tossWonTeamDetails && (
          <View>
            <View
              p={15}
              mt={30}
              borderTopLeftRadius={14}
              borderTopRightRadius={14}
              bg={newDesignColors.orange}
            >
              <Text variant="mediumText14White">{t("TOSS_RESULT")}</Text>
            </View>

            <HStack
              p={16}
              gap={20}
              bg={newDesignColors.white}
              borderBottomLeftRadius={15}
              borderBottomRightRadius={15}
            >
              {battingAndBowlingOptions.map((item) => (
                <Radio
                  key={item.id}
                  label={item.label}
                  handlePress={() => setTossWinnerChoice(item)}
                  isActive={tossWinnerChoice?.label === item?.label}
                  labelContainerStyle={{ marginLeft: 11 }}
                  radioButtonStyle={{ height: 20, width: 20 }}
                  pressableStyle={{ flex: 1, paddingVertical: 0 }}
                  labelVariant="textSemiBoldMedium"
                  labelStyle={{
                    color:
                      tossWinnerChoice?.label === item?.label
                        ? newDesignColors.black
                        : newDesignColors.dotColor,
                  }}
                />
              ))}
            </HStack>
          </View>
        )}

        <CustomButton
          textVariant="mediumText14Orange"
          title={t("ADD_COMMENT")}
          onPress={() => {
            addActionsBeforeBallSave(ACTION_LOGS.COMMENT_BUTTON);
            navigation.navigate("ADD COMMENT");
          }}
          pressableStyle={{
            flex: 1,
            marginTop: 20,
            borderWidth: 1,
            alignSelf: "stretch",
            alignItems: "center",
            borderColor: newDesignColors.orange,
            backgroundColor: newDesignColors.white,
          }}
        />
      </ScrollView>

      <HStack
        mb={31}
        gap={12}
        alignItems="center"
        justifyContent="flex-end"
        alignSelf="flex-end"
      >
        <CancelButton
          onPress={() => {
            addActionsBeforeBallSave(ACTION_LOGS.CANCEL_TOSS);
            navigation.goBack();
          }}
        />
        <SubmitButton
          onPress={onClickSubmit}
          disabled={!tossWonTeamDetails || !tossWinnerChoice}
        />
      </HStack>
    </View>
  );
};
