import { FlatList, HStack, Text, View, VStack } from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useCallback, useRef, useState } from "react";
import { ViewStyle } from "react-native";
import { useSelector } from "react-redux";
import {
  getBallsThunk,
  getLiveMatchInfoThunk,
} from "../api/thunks/continueScoringThunk";
import { saveLiveMatchInfoThunk } from "../api/thunks/TossThunk";
import CustomButton from "../components/CustomButton";
import LoaderComponent from "../components/LoaderComponent";
import { RadioButtonGroupComponent } from "../components/RadioButtonGroupComponent";
import { CricketController } from "../controllers/CricketController";
import {
  getLiveMatchDetails,
  getSelectedFixtureDetails,
} from "../store/selector";
import { dispatch } from "../store/store";
import { colors, newDesignColors } from "../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { glDispatch, glUnwrapResult, useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

const customButtonStyle: ViewStyle = {
  flex: 1,
  borderRadius: 150,
  alignItems: "center",
};

export const ReplaceWicketKeeperScreen = ({ navigation }) => {
  const cricketController = new CricketController();
  const matchData = useGlSelector(getLiveMatchDetails);
  const selectedClubData = useGlSelector(getSelectedFixtureDetails);
  const apiBody = useRef({});
  const matchId = selectedClubData?.matchId;
  const matchInfo = { clubId: selectedClubData?.clubId, matchId };
  const [loading, setLoading] = useState(false);

  const team1PlayersData = Object?.keys?.(matchData?.players1 ?? {})?.map(
    (playerId) => ({ value: matchData?.players1?.[playerId], id: playerId })
  );

  const team2PlayersData = Object?.keys?.(matchData?.players2 ?? {})?.map(
    (playerId) => ({ value: matchData?.players2?.[playerId], id: playerId })
  );

  const sectionsData = [
    {
      label: matchData?.teamOneName,
      value: "team1WicketKeeper",
      children: team1PlayersData,
    },
    {
      label: matchData?.teamTwoName,
      value: "team2WicketKeeper",
      children: team2PlayersData,
    },
  ];

  const wicketKeeperChangeHandler = useCallback(async () => {
    setLoading(true);

    const data = Object?.keys(apiBody.current ?? {})?.map(
      (item) => `${item} - ${apiBody?.current?.[item] ?? ""}`
    );

    addActionsBeforeBallSave(ACTION_LOGS.REPLACE_WK(data?.join(", ")));

    const response = glUnwrapResult(
      await glDispatch(
        saveLiveMatchInfoThunk({
          ...matchInfo,
          data: {
            matchID: matchId,
            ...apiBody.current,
          },
        })
      )
    );
    if (response?.responseState) {
      apiBody.current = {};
      await Promise.all([
        await glDispatch(getLiveMatchInfoThunk(matchInfo)),
        await glDispatch(getBallsThunk(matchInfo)),
      ]);

      await Promise.all(
        Object?.keys?.(apiBody?.current)?.map(async (item) => {
          const wicketKeeperPlayer =
            item === "team1WicketKeeper" ? "players1" : "players2";
          const teamName =
            item === "team1WicketKeeper" ? "teamOneName" : "teamTwoName";

          const firstPlayer =
            matchData?.[wicketKeeperPlayer]?.[matchData?.team1WicketKeeper] ??
            "";

          const secondPlayer =
            matchData?.[wicketKeeperPlayer]?.[apiBody?.current[item]] ?? "";

          return cricketController.createBall({
            ballType: "No Count Ball",
            ballRequestFrom: "wicketKeeperComment",
            comment: `${
              matchData[teamName] ?? ""
            } has changed the wicket-keeper from  ${firstPlayer} to  ${secondPlayer}`,
          });
        })
      );

      ("Proteas has changed the wicket-keeper from  Chris Morris to  Chris Morris");

      cricketController.calculateCurrentInningsData();
      navigation.goBack();
    }
    setLoading(false);
  }, [matchData, selectedClubData]);

  const radioChangeHandler = useCallback(
    (value, teamWicketKeeper) => {
      apiBody.current = { ...apiBody.current, [teamWicketKeeper]: value?.id };
    },
    [apiBody.current]
  );

  return loading ? (
    <LoaderComponent />
  ) : (
    <VStack flex={1} bg={colors.white}>
      <FlatList
        data={sectionsData}
        renderItem={({ item, index }) => (
          <View mb={10} key={index}>
            <View borderBottomWidth={1} borderBottomColor={colors.borderColor2}>
              <Text variant="heading" p={16} color={"$black"}>
                {item?.label}
              </Text>
            </View>
            <View pl={20}>
              <RadioButtonGroupComponent
                data={item?.children}
                onSelect={(value) => radioChangeHandler(value, item.value)}
              />
            </View>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 80 }}
      />
      <HStack
        gap={10}
        px={20}
        py={10}
        bg={colors.white}
        position="absolute"
        left={0}
        bottom={0}
        right={0}
      >
        <CustomButton
          title={t("CANCEL")}
          pressableStyle={{
            flex: 1,
            borderWidth: 1,
            borderRadius: 150,
            backgroundColor: newDesignColors.white,
            borderColor: newDesignColors.dotColor,
          }}
          textVariant="textSmallSemiBoldGray"
          onPress={() => {
            addActionsBeforeBallSave(ACTION_LOGS.CANCEL_REPLACE_WK);
            navigation.goBack();
          }}
        />
        <CustomButton
          title={t("DONE")}
          pressableStyle={customButtonStyle}
          onPress={wicketKeeperChangeHandler}
        />
      </HStack>
    </VStack>
  );
};
