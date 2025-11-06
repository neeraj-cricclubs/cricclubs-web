import { HStack, Text, View, VStack } from "@gluestack-ui/themed";
import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { saveLiveMatchInfoThunk } from "../../api/thunks/TossThunk";
import { getLiveMatchInfoThunk } from "../../api/thunks/continueScoringThunk";
import { BgLoader } from "../../components/BgLoader";
import { CancelButton } from "../../components/CancelButton";
import { SubmitButton } from "../../components/SubmitButton";
import { Tab, TabNavigator } from "../../components/TabNavigator";
import { CricketController } from "../../controllers/CricketController";
import {
  getAddedTeamOnePlayers,
  getLiveMatchDetails,
  getSelectedFixtureDetails,
} from "../../store/selector";
import { setPlayersFromClub } from "../../store/slices/createMatchSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";
import { triggerForceUpdateForCreateBall } from "../../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import { glDispatch, glUnwrapResult, useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { AddPlayersFromClubScreenProps } from "./AddPlayersFromClubScreen.interface";
import { Club1PlayersList } from "./Club1PlayersList";
import { Club2PlayersList } from "./Club2PlayersList";

interface PlayersContextType {
  team1Players: Record<string, boolean>;
  team2Players: Record<string, boolean>;
  setTeam1Players: React.Dispatch<
    React.SetStateAction<Record<string, boolean>>
  >;
  setTeam2Players: React.Dispatch<
    React.SetStateAction<Record<string, boolean>>
  >;
}

export const PlayersContext = createContext<PlayersContextType | undefined>(
  undefined
);

interface PlayersProviderProps {
  children: ReactNode;
}

// export const PlayersProvider: React.FC<PlayersProviderProps> = ({
//   children,
// }) => {
//   const [team1Players, setTeam1Players] = useState<Record<string, boolean>>({});
//   const [team2Players, setTeam2Players] = useState<Record<string, boolean>>({});

//   return (
//     <PlayersContext.Provider
//       value={{ team1Players, team2Players, setTeam1Players, setTeam2Players }}
//     >
//       {children}
//     </PlayersContext.Provider>
//   );
// };

export const usePlayersContext = () => {
  const context = useContext(PlayersContext);
  if (!context) {
    throw new Error("usePlayersContext must be used within a PlayersProvider");
  }
  return context;
};

export const AddPlayersFromClubScreen = ({
  navigation,
  route,
}: AddPlayersFromClubScreenProps<"AddPlayersFromClub">) => {
  const { type } = route?.params ?? {};

  const { t } = useTranslation();

  const cricketController = new CricketController();
  const matchCreationDetails = useSelector(
    (state: ReducerState) => state.createMatch.matchDetails
  );

  const selectedLeagueDetails = useGlSelector(
    (state: ReducerState) => state.liveScoring.selectedClub
  );

  const addedTeamOnePlayers = useSelector(getAddedTeamOnePlayers);

  const matchData = useGlSelector(getLiveMatchDetails);

  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);

  const [team1Players, setTeam1Players] = useState(matchData?.players1 ?? {});
  const [team2Players, setTeam2Players] = useState(matchData?.players2 ?? {});
  const [bgLoading, setBgLoading] = useState(false);

  const teamOneName = useMemo(
    () => matchCreationDetails?.teamOneName ?? matchData?.teamOneName,
    [matchCreationDetails]
  );
  const teamTwoName = useMemo(
    () => matchCreationDetails?.teamTwoName ?? matchData?.teamTwoName,
    [matchCreationDetails]
  );

  const team1PlayersLength = useMemo(
    () => Object.keys(team1Players ?? {}).length,
    [team1Players]
  );

  const team2PlayersLength = useMemo(
    () => Object.keys(team2Players ?? {}).length,
    [team2Players]
  );

  const onConfirmAdd = useCallback(async () => {
    if (type === "scoring") {
      if (Object?.keys(team1Players ?? {})?.length > 0) {
        addActionsBeforeBallSave(
          ACTION_LOGS.SAVE_ADD_CLUB_PLAYERS_TEAM1(
            Object?.keys(team1Players ?? {})?.join(", ")
          )
        );
      }

      if (Object?.keys(team2Players ?? {})?.length > 0) {
        addActionsBeforeBallSave(
          ACTION_LOGS.SAVE_ADD_CLUB_PLAYERS_TEAM2(
            Object?.keys(team2Players ?? {})?.join(", ")
          )
        );
      }

      setBgLoading(true);
      let payload = {};

      if (team1PlayersLength > 0) {
        const players1 = Object?.keys({
          ...(matchData?.players1 ?? {}),
          ...(team1Players ?? {}),
        });

        payload = { ...payload, players1 };
      }

      if (team2PlayersLength > 0) {
        const players2 = Object?.keys({
          ...(matchData?.players2 ?? {}),
          ...(team2Players ?? {}),
        });

        payload = { ...payload, players2 };
      }

      const matchId = selectedFixtureDetails?.matchId ?? 0;
      const response = glUnwrapResult(
        await glDispatch(
          saveLiveMatchInfoThunk({
            clubId: selectedLeagueDetails?.clubId ?? 0,
            matchId,
            data: {
              matchID: matchId,
              ...payload,
            },
          })
        )
      );
      if (response?.responseState) {
        await glDispatch(
          getLiveMatchInfoThunk({
            clubId: selectedLeagueDetails?.clubId ?? 0,
            matchId: selectedFixtureDetails?.matchId ?? 0,
          })
        );
        cricketController.calculateCurrentInningsData();
        navigation.goBack();
      }
      setBgLoading(false);
    } else {
      dispatch(setPlayersFromClub({ "1": team1Players, "2": team2Players }));
      navigation.goBack();
    }

    triggerForceUpdateForCreateBall()

    // if(team1PlayersLength > 0) payload = {...payload,players1 : }
  }, [
    selectedLeagueDetails,
    selectedFixtureDetails,
    team1PlayersLength,
    team2PlayersLength,
    type,
  ]);

  useEffect(() => {
    matchData?.players1 && setTeam1Players(matchData?.players1 ?? {});
    matchData?.players2 && setTeam2Players(matchData?.players2 ?? {});
  }, [matchData]);

  return (
    <PlayersContext.Provider
      value={{ team1Players, team2Players, setTeam1Players, setTeam2Players }}
    >
      <View flex={1}>
        {bgLoading && <BgLoader />}
        <TabNavigator teamOneName={teamOneName} teamTwoName={teamTwoName}>
          <Tab.Screen
            name={"TeamOne"}
            component={Club1PlayersList}
            options={{ lazy: true }}
          />
          <Tab.Screen
            name={"TeamTwo"}
            component={Club2PlayersList}
            options={{ lazy: true }}
          />
        </TabNavigator>
        <HStack
          alignItems="center"
          justifyContent="space-between"
          px={13}
          py={10}
          borderTopWidth={1}
          borderColor={newDesignColors.borderColor}
        >
          <VStack>
            <Text variant="semiBoldText12Black">{teamOneName}</Text>
            <HStack alignItems="center" gap={5}>
              <Text variant="semiBoldText12Primary">{team1PlayersLength}</Text>
              <Text variant="semiBoldText12Black">{t("SELECTED")}</Text>
            </HStack>
          </VStack>
          <VStack>
            <Text variant="semiBoldText12Black">{teamTwoName}</Text>
            <HStack alignItems="center" gap={5}>
              <Text variant="semiBoldText12Primary">{team2PlayersLength}</Text>
              <Text variant="semiBoldText12Black">{t("SELECTED")}</Text>
            </HStack>
          </VStack>
        </HStack>
        <HStack
          alignItems="center"
          justifyContent="flex-end"
          px={13}
          gap={10}
          py={20}
        >
          <CancelButton
            onPress={() => {
              addActionsBeforeBallSave(ACTION_LOGS.CANCEL_ADD_CLUB_PLAYERS);
              navigation.goBack();
            }}
          />
          <SubmitButton title={t("DONE")} onPress={onConfirmAdd} />
        </HStack>
      </View>
    </PlayersContext.Provider>
  );
};
