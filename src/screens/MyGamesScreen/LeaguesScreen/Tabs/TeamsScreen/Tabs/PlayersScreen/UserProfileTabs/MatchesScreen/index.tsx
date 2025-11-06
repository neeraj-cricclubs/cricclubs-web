import { FlatList, View, VStack } from "@gluestack-ui/themed";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { ActivityIndicator } from "react-native";
import { useSelector } from "react-redux";
import { getPlayerMatchesThunk } from "../../../../../../../../../api/thunks/userProfileThunk";
import { ConditionalRender } from "../../../../../../../../../components/ConditionalRender";
import { FixtureCardComponent2 } from "../../../../../../../../../components/FixtureCardComponent";
import LoaderComponent from "../../../../../../../../../components/LoaderComponent";
import { ScoreCardController } from "../../../../../../../../../controllers/ScoreCardController";
import { StringOrNumber } from "../../../../../../../../../interfaces/ScoringInterface";
import { CricketMatch } from "../../../../../../../../../interfaces/UserProfileInterface";
import {
  getMyMatchesLoader,
  getPlayerMatches,
  getSelectedPlayerId,
} from "../../../../../../../../../store/selector";
import { setSelectedMatch } from "../../../../../../../../../store/slices/myMatchesSlice";
import { clearScorecardData } from "../../../../../../../../../store/slices/scoreCardSlice";
import { clearMyMatchesData } from "../../../../../../../../../store/slices/userProfileSlice";
import { dispatch } from "../../../../../../../../../store/store";
import { newDesignColors } from "../../../../../../../../../styles/colors";
import { SCORE_CARD_SCREEN } from "../../../../../../../../../utils/strings";
import { convertBallsToOvers } from "../../../../../../../MatchesScreen/MatchesScreen.helpers";

export const MatchesScreen = forwardRef(({}, ref) => {
  const scoreCardController = new ScoreCardController();

  const isFocused = useIsFocused();
  const navigation = useNavigation();

  const selectedPlayerId = useSelector(getSelectedPlayerId);
  const myMatches = useSelector(getPlayerMatches);
  const [offset, setOffset] = useState(50);

  const loadMore = useSelector(getMyMatchesLoader);

  const [isLoading, setIsLoading] = useState(!myMatches);

  const initialRender = useRef(true);
  const onEndReachedCalledDuringMomentum = useRef(false);

  const getData = async ({ offset = "" }: { offset?: StringOrNumber }) => {
    initialRender.current && !myMatches && setIsLoading(true);

    await dispatch(
      getPlayerMatchesThunk({ playerId: selectedPlayerId, offset })
    );

    initialRender.current = false;

    setIsLoading(false);
  };

  useEffect(() => {
    return () => {
      dispatch(clearMyMatchesData(undefined));
    };
  }, []);

  useEffect(() => {
    if (isFocused) {
      getData({});
    }
  }, [isFocused]);

  useImperativeHandle(
    ref,
    () => {
      return {
        onRefresh: () => {
          dispatch(clearMyMatchesData(undefined));
          getData({});
        },
      };
    },
    []
  );

  return (
    <ConditionalRender
      condition={isFocused}
      ifTrue={
        isLoading ? (
          <View h={200}>
            <LoaderComponent />
          </View>
        ) : (
          <VStack flex={1} bg={newDesignColors.backgroundColor}>
            <FlatList
              pt={10}
              flex={1}
              data={myMatches}
              initialNumToRender={10}
              removeClippedSubviews={true}
              onEndReachedThreshold={0.5}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({
                item,
                index,
              }: {
                item: CricketMatch;
                index: number;
              }) => (
                <VStack mb={index === (myMatches?.length ?? 0) - 1 ? 16 : 0}>
                  <FixtureCardComponent2
                    item={item}
                    // overs={item?.overs}

                    t1_1overs={convertBallsToOvers(item?.t1balls)}
                    t1_2overs={convertBallsToOvers(item?.t1_2balls)}
                    t2_1overs={convertBallsToOvers(item?.t2balls)}
                    t2_2overs={convertBallsToOvers(item?.t2_2balls)}
                    t1overs={convertBallsToOvers(item?.t1balls)}
                    t2overs={convertBallsToOvers(item?.t2balls)}
                    t1total={item?.t1total}
                    t2total={item?.t2total}
                    t1wickets={item?.t1wickets}
                    t2wickets={item?.t2wickets}
                    result={item?.result}
                    date={item?.matchDate}
                    t1Name={item?.teamOneName}
                    t2Name={item?.teamTwoName}
                    t1_1total={item?.t1total}
                    t1_2total={item?.t1_2total}
                    t2_1total={item?.t2total}
                    t2_2total={item?.t2_2total}
                    groundName={item?.location ?? ""}
                    time={item?.lastUpdatedDate}
                    isComplete={item?.isComplete}
                    seriesName={item?.seriesName}
                    t1_1wickets={item?.t1_1wickets}
                    t1_2wickets={item?.t1_2wickets}
                    t2_1wickets={item?.t2_1wickets}
                    t2_2wickets={item?.t2_2wickets}
                    t1Logo={item?.t1_logo_file_path}
                    t2Logo={item?.t2_logo_file_path}
                    lastUpdated={item?.timeSinceLastUpdate}
                    seriesType={item?.seriesType}
                    status={item?.status}
                    onPress={(data) => {
                      dispatch(clearScorecardData({}));
                      dispatch(setSelectedMatch(data));
                      navigation.navigate(SCORE_CARD_SCREEN, {
                        enableShare: true,
                        showReload: true,
                        onPressRefresh: () => {
                          scoreCardController.refreshScorecard();
                        },
                      });
                    }}
                  />
                </VStack>
              )}
              onEndReached={() => {
                if (
                  !onEndReachedCalledDuringMomentum.current &&
                  myMatches &&
                  myMatches?.length % 50 === 0
                ) {
                  onEndReachedCalledDuringMomentum.current = true;
                  setOffset((prev) => prev + 50);
                  getData({ offset });
                }
              }}
              onMomentumScrollBegin={() => {
                onEndReachedCalledDuringMomentum.current = false;
              }}
              ListFooterComponentStyle={{
                flex: 1,
                justifyContent: "flex-end",
              }}
              ListFooterComponent={() => {
                return loadMore ? (
                  <VStack
                    mt={20}
                    flex={1}
                    alignItems={"center"}
                    justifyContent={"center"}
                  >
                    <ActivityIndicator
                      color={newDesignColors.primaryColor}
                      size={"large"}
                    />
                  </VStack>
                ) : null;
              }}
            />
          </VStack>
        )
      }
      ifFalse={<LoaderComponent />}
    />
  );
});
