import {
  Divider,
  HStack,
  ScrollView,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import {
  getBallsThunk,
  getLiveMatchInfoThunk,
} from "../api/thunks/continueScoringThunk";
import { saveLiveMatchInfoThunk } from "../api/thunks/TossThunk";
import CustomButton from "../components/CustomButton";
import { FlipCoin } from "../components/FlipCoin";
import { CricketController } from "../controllers/CricketController";
import { setChangeTossState } from "../store/slices/continueScoringSlice";
import { MyMatch } from "../store/slices/liveScoringSlice";
import { AppDispatch } from "../store/store";
import { colors } from "../styles/colors";
import { ADD_COMMENT, BATTING, BOWLING } from "../utils/strings";
import { HeaderComponent } from "./HeaderComponent";
import LoaderComponent from "./LoaderComponent";
import { Radio } from "./Radio";

interface TossComponentProps {
  selectedFixtureDetails: MyMatch;
}

export const TossComponent = ({
  selectedFixtureDetails,
}: TossComponentProps) => {
  const { t } = useTranslation();

  const cricketController = new CricketController();

  const [tossWonTeamDetails, setTossWonTeamDetails] = useState<number>(null);
  const [tossWinnerChoice, setTossWinnerChoice] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigation = useNavigation();

  const dispatch = useDispatch<AppDispatch>();

  const getBattingTeamId = () => {
    if (tossWonTeamDetails && tossWinnerChoice?.length > 0) {
      return tossWinnerChoice === BATTING
        ? tossWonTeamDetails
        : tossWonTeamDetails === selectedFixtureDetails?.teamOne
        ? selectedFixtureDetails?.teamTwo
        : selectedFixtureDetails?.teamOne;
    }
    return null;
  };

  const onClickSubmit = async () => {
    setIsLoading(true);
    const response = unwrapResult(
      await dispatch(
        saveLiveMatchInfoThunk({
          clubId: selectedFixtureDetails?.clubId,
          matchId: selectedFixtureDetails?.matchId,
          data: {
            battingFirst: getBattingTeamId(),
            matchID: selectedFixtureDetails?.matchId,
            tossWon: tossWonTeamDetails,
          },
        })
      )
    );

    if (response?.responseState) {
      await Promise.all([
        await dispatch(
          getLiveMatchInfoThunk({
            clubId: selectedFixtureDetails?.clubId,
            matchId: selectedFixtureDetails?.matchId,
          })
        ),
        await dispatch(
          getBallsThunk({
            clubId: selectedFixtureDetails?.clubId,
            matchId: selectedFixtureDetails?.matchId,
          })
        ),
      ]);

      cricketController.calculateCurrentInningsData();
      dispatch(setChangeTossState(false));
    }
    setIsLoading(false);
  };

  const teamOptions = [
    {
      label: selectedFixtureDetails?.teamOneName,
      value: selectedFixtureDetails?.teamOne,
    },
    {
      label: selectedFixtureDetails?.teamTwoName,
      value: selectedFixtureDetails?.teamTwo,
    },
  ];

  const battingAndBowlingOptions = [
    { label: BATTING, value: BATTING },
    { label: BOWLING, value: BOWLING },
  ];

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <VStack flex={1}>
      <HeaderComponent title="Toss" />
      <ScrollView>
        <Text variant="heading" textAlign="center" py={14}>
          {t("CHOOSE_DECISION")}
        </Text>

        <VStack py={14} bg={colors.headerBackgroundColor} px={20}>
          <Text variant="textLargeSemiBold">{t("TOSS_WON_BY")}</Text>
        </VStack>
        <VStack px={10}>
          {teamOptions?.map((type) => (
            <Radio
              label={type.label}
              handlePress={() => setTossWonTeamDetails(type?.value)}
              isActive={tossWonTeamDetails === type?.value}
              key={type?.value}
            />
          ))}
        </VStack>

        <VStack py={14} bg={colors.headerBackgroundColor} px={20}>
          <Text variant="textLargeSemiBold">{t("TOSS_RESULT")}</Text>
        </VStack>

        <HStack px={10} gap={20}>
          {battingAndBowlingOptions?.map((type) => (
            <Radio
              label={type.label}
              handlePress={() => setTossWinnerChoice(type?.value)}
              isActive={tossWinnerChoice === type?.value}
              key={type?.value}
            />
          ))}
        </HStack>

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
            setTossWonTeamDetails(winner.value);
            setTossWinnerChoice(BATTING);
          }}
        />

        <Text mt={20} color={colors.primaryColor2} textAlign="center">
          {t("TAP_N_FLIP")}
        </Text>

        <HStack
          alignItems="center"
          justifyContent="center"
          gap={16}
          mt={22}
          mb={10}
        >
          <CustomButton
            title={t("SAVE")}
            disabled={!tossWonTeamDetails || !tossWinnerChoice?.length}
            pressableStyle={{
              paddingVertical: 8,
              borderWidth: 1,
              borderColor: colors.primaryColor1,
            }}
            onPress={() => onClickSubmit()}
          />
          <CustomButton
            title={t("CANCEL")}
            pressableStyle={{
              paddingVertical: 8,
              backgroundColor: colors.white,
              borderWidth: 1,
              borderColor: colors.primaryColor1,
            }}
            textStyle={{ color: colors.primaryColor1 }}
            onPress={() => {
              navigation.goBack();
            }}
          />
        </HStack>
        <Divider h={1} bg={colors.dividerColor2} />

        <Text color={colors.primaryColor1} textAlign="center" mt={6} mb={16}>
          or
        </Text>

        <CustomButton
          title={t("ADD_COMMENT")}
          pressableStyle={{
            paddingVertical: 8,
            backgroundColor: colors.white,
            borderWidth: 1,
            borderColor: colors.primaryColor1,
            marginBottom: 50,
          }}
          textStyle={{ color: colors.primaryColor1 }}
          onPress={() => navigation.navigate(ADD_COMMENT)}
        />
      </ScrollView>
    </VStack>
  );
};
