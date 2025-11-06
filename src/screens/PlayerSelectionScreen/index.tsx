import { View } from "@gluestack-ui/themed";
import React, { memo, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import CustomButton from "../../components/CustomButton";
import LoaderComponent from "../../components/LoaderComponent";
import { PlayerSelectionProgressBar } from "../../components/SelectPlayerCardComponent/PlayerSelectionProgressBar";
import { SwiperTabs, SwiperTabsMethods } from "../../components/SwiperTabs";
import { CreateMatchController } from "../../controllers/CreateMatchController";
import { getSelectedFixtureDetails } from "../../store/selector";
import { clearLiveMatchDetails } from "../../store/slices/continueScoringSlice";
import {
  setPlayersBattingPositions,
  setPlayersFromClub,
  setShowClubPlayers,
} from "../../store/slices/createMatchSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { customEvent } from "../../utils/analytics/analytics";
import { initPlayerSelection } from "../../utils/analytics/analyticsEvents";
import {
  glDispatch,
  useGlSelector,
} from "../../utils/perf-improvement/gl-redux/gl-redux";
import { PlayerSelectionTeamOneScreen } from "../PlayerSelectionTeamOneScreen";
import { PlayerSelectionTeamTwoScreen } from "../PlayerSelectionTeamTwoScreen";
import { CardComponent } from "./CardComponent";

export const PlayerSelectionScreen = memo(() => {
  const { t } = useTranslation();

  const createMatchController = new CreateMatchController();

  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);
  const isLoading = useSelector(
    (state: ReducerState) => state.createMatch.isLoaded
  );

  const matchCreationDetails = useSelector(
    (state: ReducerState) => state.createMatch.matchDetails
  );

  const teamOnePlayingEleven = useSelector(
    (state: ReducerState) => state.createMatch.team1PlayingEleven
  );

  const teamTwoPlayingEleven = useSelector(
    (state: ReducerState) => state.createMatch.team2PlayingEleven
  );

  const swiperTabsRef = useRef<SwiperTabsMethods>();
  const playerSelectionTeamOneRef = useRef<any>();
  const playerSelectionTeamTwoRef = useRef<any>();

  useEffect(() => {
    glDispatch(clearLiveMatchDetails({}));
    dispatch(setPlayersFromClub({ "1": {}, "2": {} }));
    return () => {
      dispatch(setShowClubPlayers(false));
    };
  }, []);

  useEffect(() => {
    dispatch(
      setPlayersBattingPositions(
        matchCreationDetails?.playersLatestMatchBattingPosition || {}
      )
    );
  }, [matchCreationDetails?.playersLatestMatchBattingPosition]);

  useEffect(() => {
    customEvent({
      event: "init_player_selection",
      payload: {
        ...initPlayerSelection,
      },
    });
  }, []);

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <View flex={1}>
      {/* <Tabs.Container
        renderHeader={CardComponent}
        // headerHeight={HEADER_HEIGHT} // optional

        renderTabBar={(props) => <MaterialTabBar {...props} />}
      >
        <Tabs.Tab name={selectedFixtureDetails?.teamOneName ?? ""}>
          <Tabs.ScrollView>
            <PlayerSelectionTeamOneScreen />
          </Tabs.ScrollView>
        </Tabs.Tab>
        <Tabs.Tab name={selectedFixtureDetails?.teamTwoName ?? ""}>
          <Tabs.ScrollView>
            <PlayerSelectionTeamTwoScreen />
          </Tabs.ScrollView>
        </Tabs.Tab>
      </Tabs.Container> */}
      <SwiperTabs
        Header={<CardComponent />}
        disableMountOnFocus={true}
        tabs={[
          {
            label: selectedFixtureDetails?.teamOneName || "Team One",
            component: (
              <PlayerSelectionTeamOneScreen ref={playerSelectionTeamOneRef} />
            ),
            render: (
              <>
                <View px={13} py={6} bg={newDesignColors.white}>
                  <PlayerSelectionProgressBar
                    maximumPlayers={matchCreationDetails?.maximumPlayers ?? 11}
                    selectedPlayers={teamOnePlayingEleven?.length}
                  />
                </View>
                <CustomButton
                  title={t("CONTINUE")}
                  onPress={() => {
                    if (
                      playerSelectionTeamOneRef?.current?.checkIsValidCaptain()
                    )
                      swiperTabsRef?.current?.changeActiveIndex?.(1);
                  }}
                  textVariant="semiBoldText12White"
                  pressableStyle={{
                    marginVertical: 6,
                    alignSelf: "stretch",
                    // flex: 1,
                    marginRight: 13,
                  }}
                />
              </>
            ),
          },
          {
            label: selectedFixtureDetails?.teamTwoName || "Team Two",
            component: (
              <PlayerSelectionTeamTwoScreen ref={playerSelectionTeamTwoRef} />
            ),
            render: (
              <>
                <View px={13} py={6} bg={newDesignColors.white}>
                  <PlayerSelectionProgressBar
                    maximumPlayers={matchCreationDetails?.maximumPlayers ?? 11}
                    selectedPlayers={teamTwoPlayingEleven?.length}
                  />
                </View>
                <CustomButton
                  title={t("CONTINUE")}
                  onPress={() => {
                    // const isValidCaptain = validateCaptain();
                    // if (
                    //   isValidCaptain ||
                    //   (matchCreationDetails?.teamTwoPlayingXI?.length ?? 0) > 0 ||
                    //   (matchCreationDetails?.teamOnePlayingXI?.length ?? 0) > 0
                    // )
                    //   createMatchController.createMatch();

                    if (
                      playerSelectionTeamTwoRef?.current?.checkIsValidCaptain()
                    )
                      createMatchController.createMatch();
                  }}
                  textVariant="semiBoldText12White"
                  pressableStyle={{
                    marginVertical: 6,
                    alignSelf: "stretch",
                    marginRight: 13,
                  }}
                />
              </>
            ),
          },
        ]}
        type="normal"
        ref={swiperTabsRef}
      />
      {/* <CardComponent />
      <PlayerSelectionTopTabs
        teamOneName={selectedFixtureDetails?.teamOneName || "Team One"}
        teamTwoName={selectedFixtureDetails?.teamTwoName || "Team Two"}
      /> */}
    </View>
  );
});
