import { HStack, RefreshControl, View, VStack } from "@gluestack-ui/themed";
import {
  NavigationProp,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import { useSelector } from "react-redux";
import {
  fetchClubsListThunk,
  fetchSeriesList,
} from "../../../api/thunks/liveScoringThunk";
import { getMyMatchesThunk } from "../../../api/thunks/myMatchesThunk";
import { EmptyDataComponent } from "../../../components/EmptyDataComponent";
import { FixtureCardComponent } from "../../../components/FixtureCardComponent";
import { LiveScoringDropdownComponent } from "../../../components/LiveScoringDropdownComponent";
import { LiveScoringFilterComponent } from "../../../components/LiveScoringFilterComponent";
import LoaderComponent from "../../../components/LoaderComponent";
import { SkipLoginComponent } from "../../../components/SkipLoginComponent";
import { ScoreCardController } from "../../../controllers/ScoreCardController";
import { AppStackParamList } from "../../../routes/AppStack";
import {
  getMyMatchesData,
  getMyMatchesLoading,
  getSkipLogin,
} from "../../../store/selector";
import { Club, SeriesList } from "../../../store/slices/liveScoringSlice";
import {
  MyMatchDetails,
  setSelectedMatch,
} from "../../../store/slices/myMatchesSlice";
import { clearScorecardData } from "../../../store/slices/scoreCardSlice";
import { dispatch, ReducerState } from "../../../store/store";
import { newDesignColors } from "../../../styles/colors";
import { height, ListWrapper } from "../../../utils/common";
import {
  glDispatch,
  useGlSelector,
} from "../../../utils/perf-improvement/gl-redux/gl-redux";
import { SCORE_CARD_SCREEN } from "../../../utils/strings";
import { convertBallsToOvers, parseDate } from "./MatchesScreen.helpers";

export const MatchesScreen = () => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const scoreCardController = new ScoreCardController();

  const { t } = useTranslation();

  const skipLogin = useSelector(getSkipLogin);
  const myMatchesData = useSelector(getMyMatchesData);
  const myMatchesLoading = useSelector(getMyMatchesLoading);
  const clubs = useGlSelector(
    (state: ReducerState) => state.liveScoring.clubsList
  );
  const scorecardSelectedTab = useSelector(
    (state: ReducerState) => state.myMatches.scorecardSelectedTab
  );

  const offset = useRef(450);

  const [isLoading, setIsLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [selectedSeries, setSelectedSeries] = useState<SeriesList>();
  const [selectedLeague, setSelectedLeague] = useState<Club>({
    clubName: "All Leagues",
  });
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(false);
  const initialRender = useRef(true);

  const isFocused = useIsFocused();

  const clubsData = useMemo(
    () => clubs?.filter((item) => item?.role === "Playing"),
    [clubs]
  );

  const filteredMatches = useMemo(() => {
    return myMatchesData?.filter((item) => {
      const matchesLeague =
        selectedLeague?.clubName === "All Leagues" ||
        !selectedLeague ||
        item?.clubId === selectedLeague?.clubId;

      const matchesDate =
        !selectedDate ||
        (() => {
          if (!selectedDate) return true;

          const matchDate = parseDate(item?.matchDate, "MM/DD/YYYY");
          const filterDate = parseDate(selectedDate, "DD/MM/YYYY");
          return (
            matchDate &&
            filterDate &&
            matchDate.toDateString() === filterDate.toDateString()
          );
        })();

      const matchesSeries =
        !selectedSeries || item?.seriesName === selectedSeries?.seriesName;

      return matchesLeague && matchesDate && matchesSeries;
    });
  }, [myMatchesData, selectedLeague, selectedDate, selectedSeries]);

  const renderItem = useCallback(
    ({ item, index }: { item: MyMatchDetails; index: number }) => (
      <VStack
        mb={index === (filteredMatches?.length ?? 0) - 1 ? 76 : 0}
        key={index}
      >
        <FixtureCardComponent
          item={item}
          overs={item?.overs}
          result={item?.result}
          date={item?.matchDate}
          t1Name={item?.teamOneName}
          t2Name={item?.teamTwoName}
          t1_1overs={convertBallsToOvers(item?.t1_1balls)}
          t1_2overs={convertBallsToOvers(item?.t1_2balls)}
          t2_1overs={convertBallsToOvers(item?.t2_1balls)}
          t2_2overs={convertBallsToOvers(item?.t2_2balls)}
          t1_1total={item?.t1_1total}
          t1_2total={item?.t1_2total}
          t2_1total={item?.t2_1total}
          t2_2total={item?.t2_2total}
          groundName={item?.location}
          seriesType={item?.seriesType}
          t1overs={convertBallsToOvers(item?.t1balls)}
          t2overs={convertBallsToOvers(item?.t2balls)}
          t1total={item?.t1total}
          t2total={item?.t2total}
          t1wickets={item?.t1wickets}
          t2wickets={item?.t2wickets}
          // time={item?.lastUpdatedDate}
          isComplete={item?.isComplete}
          seriesName={item?.seriesName}
          t1_1wickets={item?.t1_1wickets}
          t1_2wickets={item?.t1_2wickets}
          t2_1wickets={item?.t2_1wickets}
          t2_2wickets={item?.t2_2wickets}
          t1Logo={item?.t1_logo_file_path}
          t2Logo={item?.t2_logo_file_path}
          lastUpdated={item?.timeSinceLastUpdate}
          status={item.status}
          onPress={(data) => {
            dispatch(clearScorecardData({}));
            dispatch(setSelectedMatch(data));
            navigation.navigate(SCORE_CARD_SCREEN, {
              showVideo: false,
              enableShare: true,
              showReload: true,
              onPressRefresh: () => {
                scoreCardController.refreshScorecard();
              },
            });
          }}
        />
      </VStack>
    ),
    [filteredMatches]
  );

  const keyExtractor = useCallback((_, index: number) => index.toString(), []);

  const getDataHandler = async () => {
    initialRender.current &&
      (myMatchesData?.length ?? 0) < 1 &&
      setIsLoading(true);
    setPage(1);
    await Promise.all([
      glDispatch(fetchClubsListThunk({})),
      dispatch(getMyMatchesThunk({ page: 1 })),
      glDispatch(
        fetchSeriesList({
          clubId: selectedLeague?.clubId,
        })
      ),
    ]);
    initialRender.current = false;
    setIsLoading(false);
  };

  const onEndReachedHandler = async () => {
    // setPage(page + 1);
    // await dispatch(getMyMatchesThunk({ page: page + 1 }));
  };

  useEffect(() => {
    if (isFocused) {
      if (!skipLogin) getDataHandler();
    }
  }, [isFocused]);

  if (skipLogin) {
    return <SkipLoginComponent />;
  }

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <View flex={1} bg={newDesignColors.backgroundColor}>
      <HStack px={13} zIndex={Platform.OS === "ios" ? 9999 : undefined}>
        <LiveScoringDropdownComponent
          data={[{ clubName: "All Leagues" } as any, ...(clubsData ?? [])]}
          selectedLeague={selectedLeague}
          selectedItem={async (league) => {
            setSelectedLeague(league);
            await glDispatch(
              fetchSeriesList({ clubId: Number(league?.clubId) })
            );
          }}
        />
        <LiveScoringFilterComponent
          isDisabled={false}
          onClickSave={({ dateString, series }) => {
            setSelectedDate(dateString);
            setSelectedSeries(series);
          }}
        />
      </HStack>

      <ListWrapper
        // pt={10}
        data={filteredMatches}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={getDataHandler}
            colors={[newDesignColors.primaryColor]}
          />
        }
        // initialNumToRender={7}
        contentContainerStyle={{
          paddingTop: 10,
          paddingBottom: 40,
        }}
        ListEmptyComponent={
          <View h={height - 220}>
            <EmptyDataComponent title={t("MY_GAMES_MATCHES_EMPTY")} />
          </View>
        }
        onEndReachedThreshold={0.8}
        onEndReached={onEndReachedHandler}
        // ListFooterComponent={
        //   <ConditionalRender
        //     condition={myMatchesLoading}
        //     ifTrue={<LoaderComponent />}
        //     ifFalse={<></>}
        //   />
        // }
        estimatedItemSize={178}
      />
    </View>
  );
};
