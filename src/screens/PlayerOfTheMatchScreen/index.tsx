import { HStack, View, VStack } from "@gluestack-ui/themed";
import React, { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  continueScoringInitialValues,
  updateManOfTheMatchThunk,
} from "../../api/thunks/continueScoringThunk";
import { fetchSchedulesThunk } from "../../api/thunks/liveScoringThunk";
import { CancelButton } from "../../components/CancelButton";
import { ConditionalRender } from "../../components/ConditionalRender";
import LoaderComponent from "../../components/LoaderComponent";
import { MvpPlayersComponent } from "../../components/MvpPlayersComponent";
import { SubmitButton } from "../../components/SubmitButton";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { getSelectedFixtureDetails } from "../../store/selector";
import { setClearData } from "../../store/slices/continueScoringSlice";
import { setSelectedMatch } from "../../store/slices/myMatchesSlice";
import { AppDispatch, ReducerState } from "../../store/store";
import { getStoredValueForKey } from "../../utils/LocalStorage";
import { SCORE_CARD_SCREEN } from "../../utils/strings";
import { ScoreCardController } from "../../controllers/ScoreCardController";
import { glDispatch, glReduxMeta, useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { triggerForceUpdateForCreateBall } from "../../utils/perf-improvement/forceUpdate/triggerForceUpdate";

export const PlayerOfTheMatchScreen = ({
  navigation,
}: StackParamsList<"PlayerOfTheMatch">) => {
  const scoreCardController = new ScoreCardController();

  const dispatch = useDispatch<AppDispatch>();

  const [selectedPlayerId, setSelectedPlayerId] = useState<number>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const selectedFixture = useGlSelector(
    (state: ReducerState) => state.continueScoring.selectedFixture
  );

  const selectedClubData = useGlSelector(getSelectedFixtureDetails);

  const naviationHandler = useCallback(async () => {
    const clubIdFromLocalStorage = await getStoredValueForKey("clubId");

    // navigation.navigate("liveScoringScreen", {
    //   type: "scoring",
    //   selectedLeague: clubIdFromLocalStorage,
    // });
    dispatch(setSelectedMatch({ ...selectedFixture, isComplete: 1 }));
    navigation.goBack();
    navigation.replace(SCORE_CARD_SCREEN, {
      enableShare: true,
      showReload: true,
      onPressRefresh: () => {
        scoreCardController.refreshScorecard();
      },
    });
  }, []);

  const onClickHandleSave = useCallback(async () => {
    setIsLoaded(true);

    await Promise.all([
      await glDispatch(
        updateManOfTheMatchThunk({
          matchId: selectedClubData?.matchId ?? 0,
          clubId: selectedClubData?.clubId ?? 0,
          playerId: selectedPlayerId,
        })
      ),

      await glDispatch(
        fetchSchedulesThunk({ clubId: selectedClubData?.clubId ?? 0 })
      ),
    ]);

    setIsLoaded(false);

    glDispatch(setClearData(continueScoringInitialValues));
    naviationHandler();
    
    triggerForceUpdateForCreateBall();
  }, [selectedPlayerId, selectedClubData]);

  const onClickCancleHandler = useCallback(async () => {
    setIsLoaded(true);

    await glDispatch(fetchSchedulesThunk({ clubId: selectedClubData?.clubId }));

    glDispatch(setClearData(continueScoringInitialValues));
    setIsLoaded(false);

    naviationHandler();
  }, []);

  return (
    <ConditionalRender
      condition={isLoaded}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack flex={1}>
          <View px={13} py={15} flex={0.9}>
            <MvpPlayersComponent
              clubId={selectedClubData?.clubId ?? 0}
              matchId={selectedClubData?.matchId}
              getSelectedPlayer={setSelectedPlayerId}
              meta={glReduxMeta}
            />
          </View>
          <HStack gap={12} flex={0.1} justifyContent="flex-end" py={15} px={13}>
            <CancelButton onPress={onClickCancleHandler} />
            <SubmitButton onPress={onClickHandleSave} />
          </HStack>
        </VStack>
      }
    />
  );
};
