import { View, VStack } from "@gluestack-ui/themed";
import {
  NavigationProp,
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { getInternationalMatchesThunk } from "../../api/thunks/InternationalScreenThunk";
import { getInternationalNewsThunk } from "../../api/thunks/leaguesThunk";
import { ConditionalRender } from "../../components/ConditionalRender";
import { FixtureCardComponent } from "../../components/FixtureCardComponent";
import { HorizontalScrollingTabs } from "../../components/HorizontalScrollingTabs";
import { LiveScoringSectionHeaderComponent } from "../../components/LiveScoringSectionHeaderComponent";
import LoaderComponent from "../../components/LoaderComponent";
import { ReAnimatedCarousel } from "../../components/ReAnimatedCarousel";
import { ScoreCardController } from "../../controllers/ScoreCardController";
import { AppStackParamList } from "../../routes/AppStack";
import { setSelectedSeries } from "../../store/slices/filterSlice";
import { setShowAd } from "../../store/slices/homeSlice";
import { setSelectedSeriesId } from "../../store/slices/leagueSeriesSlice";
import {
  setLeagueTeamFilter,
  setMatchesResultFilter,
  setSelectedLeague,
} from "../../store/slices/leaguesSlice";
import {
  MyMatchDetails,
  setSelectedMatch,
} from "../../store/slices/myMatchesSlice";
import { clearScorecardData } from "../../store/slices/scoreCardSlice";
import { dispatch } from "../../store/store";
import { width } from "../../utils/common";
import { INTERNATIONAL_CLUB_ID } from "../../utils/constants";
import { SCORE_CARD_SCREEN } from "../../utils/strings";
import { NewsScreen } from "../MyGamesScreen/LeaguesScreen/Tabs/HomeScreen/NewsScreen";
import { convertBallsToOvers } from "../MyGamesScreen/MatchesScreen/MatchesScreen.helpers";
import { getSeriesList } from "./InternationalScreen.helpers";
import { SeriesListProps } from "./InternationalScreen.interface";
import { setScreenReady } from "../../store/slices/AppSlice";

export const InternationalScreen = () => {
  const scoreCardController = new ScoreCardController();

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const isFocused = useIsFocused();

  const [loading, setLoading] = useState(true);
  const [matchesList, setMatchesList] = useState<MyMatchDetails[]>([]);
  const [seriesList, setSeriesList] = useState<SeriesListProps[]>();
  const initialRender = useRef(true);

  const seriesListData = useMemo(
    () =>
      seriesList?.reduce((acc, item) => {
        if (!acc.some((series) => series?.id === item.seriesId)) {
          acc.push({
            id: item?.seriesId,
            value: item?.seriesName,
          });
        }
        return acc;
      }, []),
    [seriesList]
  );

  const getInternationalMatchesHandler = async () => {
    initialRender.current && setLoading(true);

    const response = await unwrapResult(
      await dispatch(getInternationalMatchesThunk({}))
    );

    const data = response?.data;

    if (data) {
      const allMatchesData = [
        ...(data?.liveMatches ?? []),
        ...(data?.completedMatches ?? []),
        ...(data?.upcomingMatches ?? []),
      ];
      setMatchesList(allMatchesData);
      setSeriesList(getSeriesList(allMatchesData));
    }
    await dispatch(
      getInternationalNewsThunk({
        clubId: INTERNATIONAL_CLUB_ID,
        limit: 10,
      })
    );

    initialRender.current = false;

    setLoading(false);
    dispatch(setScreenReady(true));
  };

  const renderItem = useCallback(
    ({ item, index }: { item: MyMatchDetails; index: number }) => {
      return (
        <VStack flex={1} w={width}>
          <FixtureCardComponent
            key={index}
            item={item}
            overs={item?.overs}
            result={item?.result}
            date={item?.matchDate ?? item?.date}
            time={item?.time}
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
            showTeam1Scores={!!item?.overs}
            showTeam2Scores={!!item?.overs}
            onPress={(data) => {
              if (data?.matchId) {
                dispatch(clearScorecardData({}));
                dispatch(setSelectedMatch(data));
                // navigation.navigate(SCORE_CARD_SCREEN);
                navigation.navigate(SCORE_CARD_SCREEN, {
                  enableShare: true,
                  showReload: true,
                  onPressRefresh: () => {
                    scoreCardController.refreshScorecard();
                  },
                });
              } else {
                navigation.navigate("FixtureDetailsScreen", {
                  schedule: data,
                });
              }
            }}
          />
        </VStack>
      );
    },
    [matchesList, navigation]
  );

  const onPressTabHandler = useCallback(
    (id: string) => {
      const selectedSeries = seriesList?.find(
        (item) => String(item?.seriesId) === id
      );
      dispatch(
        setSelectedLeague({ clubId: Number(selectedSeries?.clubId) } as any)
      );
      dispatch(
        setSelectedSeries({
          id: Number(id),
          seriesName: selectedSeries?.seriesName ?? "",
        })
      );
      dispatch(setSelectedSeriesId(Number(id)));
      dispatch(
        setLeagueTeamFilter({
          seriesId: {
            id: selectedSeries?.seriesId,
            value: selectedSeries?.seriesName,
          },
        })
      );
      dispatch(
        setMatchesResultFilter({
          seriesId: selectedSeries?.seriesId,
        })
      );
      navigation.navigate("LeagueSeriesTabs", { seriesId: Number(id) });
    },
    [seriesList]
  );

  const onClickMoreMathesHandler = useCallback(() => {
    dispatch(setSelectedLeague({ clubId: INTERNATIONAL_CLUB_ID } as any));
    navigation.navigate("LeagueTabs");
  }, []);

  useEffect(() => {
    getInternationalMatchesHandler();
  }, []);

  useFocusEffect(
    useCallback(() => {
      dispatch(setShowAd(true));
      dispatch(setSelectedLeague({ clubId: INTERNATIONAL_CLUB_ID } as any));

      return () => {
        dispatch(setShowAd(false));
      };
    }, [])
  );

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <NewsScreen
          route={{
            params: {
              isInternational: true,
              clubId: INTERNATIONAL_CLUB_ID,
              ListHeaderComponent: (
                <>
                  <View pt={10} px={13}>
                    <HorizontalScrollingTabs
                      data={seriesListData ?? []}
                      onPressTab={onPressTabHandler}
                      disableFocus={true}
                    />
                  </View>
                  {(matchesList?.length ?? 0) > 0 && (
                    <VStack gap={5}>
                      <LiveScoringSectionHeaderComponent
                        title={t("MATCHES")}
                        isMoreClicked={false}
                        showrightArrow={true}
                        onPress={onClickMoreMathesHandler}
                      />
                      <ReAnimatedCarousel
                        data={matchesList}
                        renderItem={renderItem}
                        width={width}
                        height={170}
                        type="default"
                      />
                    </VStack>
                  )}
                  <LiveScoringSectionHeaderComponent
                    title={t("NEWS")}
                    isMoreClicked={false}
                    showrightArrow={true}
                    onPress={() => {}}
                    hideViewMore
                  />
                </>
              ),
              onRefresh: () => {
                getInternationalMatchesHandler();
              },
            },
          }}
        />
      }
    />
  );
};
