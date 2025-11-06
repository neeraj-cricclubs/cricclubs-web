import {
  FlatList,
  HStack,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import {
  continueScoringInitialValues,
  getManOfTheMatchThunk,
  updateManOfTheMatchThunk,
} from "../api/thunks/continueScoringThunk";
import { fetchSchedulesThunk } from "../api/thunks/liveScoringThunk";
import { CheckBox } from "../components/CheckBox";
import CustomButton from "../components/CustomButton";
import LoaderComponent from "../components/LoaderComponent";
import { Radio } from "../components/Radio";
import { StackParamsList } from "../interfaces/NavigationInterface";
import { getSelectedFixtureDetails } from "../store/selector";
import { setClearData } from "../store/slices/continueScoringSlice";
import { AppDispatch } from "../store/store";
import { colors } from "../styles/colors";
import { getStoredValueForKey } from "../utils/LocalStorage";
import {
  BALLS_BOWLED,
  BALLS_FACED,
  RUNS_GIVEN,
  RUNS_SCORED,
  SAVE,
  TOTAL_POINTS,
  WICKETS,
} from "../utils/strings";
import { useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

interface ManOfTheMatch {
  playerId: number;
  fName: string;
  lName: string;
  ballsFaced: number;
  runsScored: number;
  ballsBowled: number;
  runsGiven: number;
  totalPoints: number;
  wickets: number;
  profilePicURL: undefined | string;
  catches: number;
}

type KeyValue = { label: string; value: string };

const data: KeyValue[] = [
  { label: "RS", value: RUNS_SCORED },
  { label: "RG", value: RUNS_GIVEN },
  { label: "BF", value: BALLS_FACED },
  { label: "BB", value: BALLS_BOWLED },
  { label: "W", value: WICKETS },
  { label: "TP", value: TOTAL_POINTS },
];

export const PlayerOfTheMatchScreen = ({
  navigation,
}: StackParamsList<"Player of the match">) => {
  const { t } = useTranslation();

  const dispatch = useDispatch<AppDispatch>();

  const [manOfTheMatchData, setManOfTheMatchData] = useState<ManOfTheMatch[]>(
    []
  );
  const [selectedPlayerId, setSelectedPlayerId] = useState<number>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isOthersClicked, setIsOthersClicked] = useState(false);
  const [previouslySelectedLeague, setPreviouslySelectedLeague] = useState();

  const selectedClubData = useGlSelector(getSelectedFixtureDetails);

  const getData = async () => {
    setIsLoaded(true);
    const res = unwrapResult(
      await dispatch(
        getManOfTheMatchThunk({
          clubId: selectedClubData?.clubId ?? 0,
          matchId: selectedClubData?.matchId ?? 0,
        })
      )
    );

    setManOfTheMatchData(res?.data);
    setSelectedPlayerId(res?.data?.[0]?.playerId);

    const clubIdFromLocalStorage = await getStoredValueForKey("clubId");
    setPreviouslySelectedLeague(clubIdFromLocalStorage);

    setIsLoaded(false);
  };

  useEffect(() => {
    getData();
  }, []);

  const handleRadioChange = (playerId) => {
    setSelectedPlayerId(playerId);
  };

  const handleOnChange = (checked: boolean) => {
    setIsOthersClicked(checked);
  };

  const onClickHandleSave = async () => {
    setIsLoaded(true);

    await dispatch(
      updateManOfTheMatchThunk({
        matchId: selectedClubData?.matchId ?? 0,
        clubId: selectedClubData?.clubId ?? 0,
        playerId: selectedPlayerId,
      })
    );

    await dispatch(
      fetchSchedulesThunk({ clubId: selectedClubData?.clubId ?? 0 })
    );

    setIsLoaded(false);

    dispatch(setClearData(continueScoringInitialValues));

    navigation.navigate("liveScoringScreen", {
      selectedLeague: previouslySelectedLeague,
      type: "scoring",
    });
  };

  return isLoaded ? (
    <LoaderComponent />
  ) : (
    <VStack bg={colors.white} h={"100%"}>
      <FlatList
        mb={66}
        data={
          isOthersClicked ? manOfTheMatchData : manOfTheMatchData?.slice(0, 3)
        }
        renderItem={({
          item,
          index,
        }: {
          item: ManOfTheMatch;
          index: number;
        }) => (
          <VStack
            px={20}
            key={index}
            borderBottomWidth={0.5}
            borderBottomColor={colors.borderColor1}
          >
            <Radio
              label={`${item?.fName} ${item?.lName}`}
              isActive={selectedPlayerId === item.playerId}
              handlePress={() => handleRadioChange(item.playerId)}
              subLabel={`RS: ${item?.runsScored}, RG: ${item?.runsGiven}, BF: ${item?.ballsFaced}, BB: ${item?.ballsBowled}, W: ${item?.wickets}, TP: ${item?.totalPoints}`}
            />
            {/* <RadioGroup
              flex={1}
              value={selectedPlayerId}
              onChange={handleRadioChange}>
              <Radio py={8} value={item.playerId}>
                <RadioIndicator
                  mr="$2"
                  w={20}
                  h={20}
                  borderColor={
                    selectedPlayerId === item?.playerId
                      ? colors.primaryColor1
                      : colors.borderColor3
                  }>
                  <RadioIcon
                    as={CircleIcon}
                    w={15}
                    h={15}
                    color={colors.primaryColor1}
                  />
                </RadioIndicator>
                <VStack>
                  <RadioLabel
                    fontSize={18}
                    color={
                      colors.primaryColor1
                    }>{`${item?.fName} ${item?.lName}`}</RadioLabel>
                  <RadioLabel></RadioLabel>
                </VStack>
              </Radio>
            </RadioGroup> */}
          </VStack>
        )}
        ListFooterComponent={() => (
          <VStack pl={20}>
            <Pressable
              justifyContent="space-between"
              pt={"$3"}
              onPress={() => handleOnChange(!isOthersClicked)}
              flexDirection="row"
            >
              <Text fontSize={"$lg"}>{"Others"}</Text>
              <CheckBox
                label={""}
                checked={isOthersClicked}
                onPress={handleOnChange}
              />
            </Pressable>
            <HStack
              my={20}
              alignItems="center"
              justifyContent="center"
              gap={20}
            >
              <CustomButton
                title={SAVE}
                onPress={onClickHandleSave}
                pressableStyle={{
                  borderWidth: 1,
                  borderColor: colors.primaryColor1,
                  paddingHorizontal: 24,
                  paddingVertical: 8,
                }}
              />
              <CustomButton
                title={t("CANCEL")}
                onPress={async () => {
                  setIsLoaded(true);

                  await dispatch(
                    fetchSchedulesThunk({
                      clubId: selectedClubData?.clubId ?? 0,
                    })
                  );

                  dispatch(setClearData(continueScoringInitialValues));
                  setIsLoaded(false);

                  navigation.navigate("liveScoringScreen", {
                    selectedLeague: previouslySelectedLeague,
                    type: "scoring",
                  });
                }}
                pressableStyle={{
                  backgroundColor: colors.white,
                  borderWidth: 1,
                  borderColor: colors.primaryColor1,
                  paddingHorizontal: 18,
                  paddingVertical: 8,
                }}
                textStyle={{ color: colors.primaryColor1 }}
              />
            </HStack>
            <HStack alignItems="center" flexWrap="wrap" mb={20}>
              {data?.map(({ label, value }: KeyValue, index: number) => (
                <Text key={index} fontSize={16} mb={2}>{`${label}: ${value}${
                  index === data?.length - 1 ? "" : ", "
                }`}</Text>
              ))}
            </HStack>
          </VStack>
        )}
      />
    </VStack>
  );
};
