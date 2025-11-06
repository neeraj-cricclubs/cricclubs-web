import { Divider, HStack, ScrollView, Text, View } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useState } from "react";
import { ViewStyle } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import {
  getBallsThunk,
  getLiveMatchInfoThunk,
} from "../api/thunks/continueScoringThunk";
import { saveLiveMatchInfoThunk } from "../api/thunks/TossThunk";
import { CheckBox } from "../components/CheckBox";
import CustomButton from "../components/CustomButton";
import LoaderComponent from "../components/LoaderComponent";
import { CricketController } from "../controllers/CricketController";
import { StackParamsList } from "../interfaces/NavigationInterface";
import { IdValue } from "../interfaces/ScoringInterface";
import {
  getBowlerData,
  getLiveMatchDetails,
  getNonStrikerData,
  getSelectedFixtureDetails,
  getStrikerData,
} from "../store/selector";
import { AppDispatch } from "../store/store";
import { convertObjectToArray } from "../utils/common";
import { glDispatch, useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

const customButtonStyle: ViewStyle = {
  flex: 1,
  borderRadius: 8,
  alignItems: "center",
};

export const RemovePlayersScreen = ({
  navigation,
}: StackParamsList<"Remove Players">) => {
  const cricketController = new CricketController();
  const dispatch = useDispatch<AppDispatch>();

  const matchData = useGlSelector(getLiveMatchDetails);
  const selectedClubDetails = useGlSelector(getSelectedFixtureDetails);
  const strikerDetails = useSelector(getStrikerData);
  const nonStrikerDetails = useSelector(getNonStrikerData);
  const bowlerDetails = useSelector(getBowlerData);

  const [isLoaded, setIsLoaded] = useState(false);
  const [removedTeamOnePlayersList, setRemovedTeamOnePlayersList] = useState<
    string[]
  >([]);
  const [removedTeamTwoPlayersList, setRemovedTeamTwoPlayersList] = useState<
    string[]
  >([]);

  const teamOnePlayers = convertObjectToArray(matchData?.players1)?.filter(
    (item) =>
      Number(item?.id) !== Number(strikerDetails?.id) &&
      Number(item?.id) !== Number(nonStrikerDetails?.id) &&
      Number(item?.id) !== Number(bowlerDetails?.id)
  );
  const teamTwoPlayers = convertObjectToArray(matchData?.players2)?.filter(
    (item) =>
      Number(item?.id) !== Number(strikerDetails?.id) &&
      Number(item?.id) !== Number(nonStrikerDetails?.id) &&
      Number(item?.id) !== Number(bowlerDetails?.id)
  );

  const handleOnChangeTeamOne = (checked: boolean, item: IdValue) => {
    if (checked)
      setRemovedTeamOnePlayersList((prev) => [...prev, String(item?.id)]);
    else {
      setRemovedTeamOnePlayersList((prev) =>
        prev?.filter((playerId) => playerId !== String(item?.id))
      );
    }
  };

  const handleOnChangeTeamTwo = (checked: boolean, item: IdValue) => {
    if (checked)
      setRemovedTeamTwoPlayersList((prev) => [...prev, String(item?.id)]);
    else {
      setRemovedTeamTwoPlayersList((prev) =>
        prev?.filter((playerId) => playerId !== String(item?.id))
      );
    }
  };

  const onClickRemovePlayers = async () => {
    setIsLoaded(true);

    const team1Players = convertObjectToArray(matchData?.players1)
      ?.filter((item) => !removedTeamOnePlayersList.includes(String(item?.id)))
      ?.map((item) => String(item?.id));

    const team2Players = convertObjectToArray(matchData?.players2)
      ?.filter((item) => !removedTeamTwoPlayersList.includes(String(item?.id)))
      ?.map((item) => String(item?.id));

    await Promise.all([
      await glDispatch(
        saveLiveMatchInfoThunk({
          clubId: selectedClubDetails?.clubId,
          matchId: selectedClubDetails?.matchId,
          data: {
            matchID: selectedClubDetails?.matchId,
            players1: team1Players,
            players2: team2Players,
          },
        })
      ),

      await glDispatch(
        getLiveMatchInfoThunk({
          clubId: selectedClubDetails?.clubId,
          matchId: selectedClubDetails?.matchId,
        })
      ),

      await glDispatch(
        getBallsThunk({
          clubId: selectedClubDetails?.clubId,
          matchId: selectedClubDetails?.matchId,
        })
      ),
    ]);

    cricketController.calculateCurrentInningsData();

    navigation.goBack();

    setIsLoaded(false);
  };

  return isLoaded ? (
    <LoaderComponent />
  ) : (
    <>
      <ScrollView>
        <Text py={12} px={20} fontSize={18} fontWeight={"$semibold"}>
          {matchData?.teamOneName}
        </Text>
        <Divider h={0.5} mb={"$3"} />
        {teamOnePlayers?.map((item, index) => (
          <View key={index} px={20}>
            <CheckBox
              label={item?.value}
              onPress={(checked) => handleOnChangeTeamOne(checked, item)}
              checked={removedTeamOnePlayersList?.some(
                (playerId) => playerId === item?.id
              )}
              style={{ justifyContent: "flex-start" }}
            />
          </View>
        ))}
        <Divider height={6} mt={4} />
        <Text py={12} px={20} fontSize={18} fontWeight={"$semibold"}>
          {matchData?.teamTwoName}
        </Text>
        <Divider h={0.5} mb={"$3"} />
        {teamTwoPlayers?.map((item, index) => (
          <View key={index} px={20}>
            <CheckBox
              label={item?.value}
              onPress={(checked) => handleOnChangeTeamTwo(checked, item)}
              checked={removedTeamTwoPlayersList?.some(
                (playerId) => playerId === item?.id
              )}
              style={{ justifyContent: "flex-start" }}
            />
          </View>
        ))}
      </ScrollView>
      <HStack gap={10} px={20} py={10}>
        <CustomButton
          title={t("CANCEL")}
          pressableStyle={customButtonStyle}
          onPress={() => navigation.goBack()}
        />
        <CustomButton
          title={t("DONE")}
          pressableStyle={customButtonStyle}
          onPress={onClickRemovePlayers}
        />
      </HStack>
    </>
  );
};
