import { ScrollView, Text, View } from "@gluestack-ui/themed";
import { isEmpty } from "lodash";
import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { AddNewPlayers } from "../../components/AddNewPlayersComponent";
import { ConditionalRender } from "../../components/ConditionalRender";
import { EmptyDataComponent } from "../../components/EmptyDataComponent";
import ModalComponent from "../../components/ModalComponent";
import { CaptainWicketKeeperComponent } from "../../components/PlayerSelectionComponent";
import { SelectPlayingEleven } from "../../components/SelectPlayingEleven";
import { sortData } from "../../components/SelectPlayingEleven/SelectPlayingEleven.helpers";
import { CreateMatchController } from "../../controllers/CreateMatchController";
import { PlayerSelectionTopTabsParamsList } from "../../interfaces/NavigationInterface";
import { IdValuePair, StringOrNumber } from "../../interfaces/ScoringInterface";
import {
  getPlayersBattiongPositions,
  getPlayersFromClub,
  getShowClubPlayers,
} from "../../store/selector";
import {
  setPlayersBattingPositions,
  setTeam1Captain,
  setTeam1NewPlayersList,
  setTeam1PlayingEleven,
  setTeam1WicketKeeper,
  setTeam2Captain,
  setTeam2NewPlayersList,
  setTeam2PlayingEleven,
  setTeam2WicketKeeper,
} from "../../store/slices/createMatchSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import {
  convertObjectToArray,
  FormattedData,
} from "../../utils/playerSelectionUtils";

export const PlayerSelectionTeamOneScreen = memo(
  forwardRef(({}: PlayerSelectionTopTabsParamsList<"TeamOne">, ref) => {
    const { t } = useTranslation();

    const createMatchController = new CreateMatchController();

    const matchCreationDetails = useSelector(
      (state: ReducerState) => state.createMatch.matchDetails
    );

    const playersFromClub = useSelector(getPlayersFromClub);

    const showClubPlayers = useSelector(getShowClubPlayers);

    const teamOneNewPlayersList =
      useSelector(
        (state: ReducerState) => state.createMatch.team1NewPlayersList
      ) ?? [];

    const teamOneCaptain = useSelector(
      (state: ReducerState) => state.createMatch.team1Captain
    );
    const teamOneWicketKeeper = useSelector(
      (state: ReducerState) => state.createMatch.team1WicketKeeperDetails
    );
    const teamOnePlayingEleven = useSelector(
      (state: ReducerState) => state.createMatch.team1PlayingEleven
    );

    const clubOnePlayers = useSelector(
      (state: ReducerState) => state.createMatch?.matchDetails?.clubOnePlayers
    );

    const [selectedPlayer, setSelectedPlayer] = useState("");
    const [warningMessage, setWarningMessage] = useState("");
    const [showWarningModal, setShowWarningModal] = useState(false);
    const [selectedPlayerName, setSelectedPlayerName] = useState("");
    const [showRemovePlayerPopup, setShowRemovePlayerPopup] = useState(false);
    const [localTeamOnePlayers, setLocalTeamOnePlayers] =
      useState<FormattedData>([]);
    const [playersJerseyNumbers, setPlayersJerseyNumbers] = useState(
      matchCreationDetails?.playersLatestJerseyNumbers || {}
    );

    const teamOnePlayingElevenRef = useRef(teamOnePlayingEleven);
    const teamOneNewPlayersListRef = useRef(teamOneNewPlayersList);

    // Update refs when values change
    useEffect(() => {
      teamOnePlayingElevenRef.current = teamOnePlayingEleven;
    }, [teamOnePlayingEleven]);

    useEffect(() => {
      teamOneNewPlayersListRef.current = teamOneNewPlayersList;
    }, [teamOneNewPlayersList]);

    const team1Players = useMemo(
      () =>
        convertObjectToArray(
          showClubPlayers
            ? clubOnePlayers ?? {}
            : matchCreationDetails?.teamOnePlayers || {}
        ),
      [matchCreationDetails, showClubPlayers]
    );

    const playersBattingPosition = useSelector(getPlayersBattiongPositions);

    useEffect(() => {
      setLocalTeamOnePlayers(team1Players);
    }, [team1Players]);

    useEffect(() => {
      const team1Captain = createMatchController.getPlayerById({
        id: matchCreationDetails?.teamOneCaptain as number,
        players: matchCreationDetails?.teamOnePlayers,
      });

      const team1WicketKeeper = createMatchController.getPlayerById({
        id: matchCreationDetails?.teamOneWicketKeeper as number,
        players: matchCreationDetails?.teamOnePlayers,
      });

      dispatch(setTeam1Captain(team1Captain as IdValuePair));
      dispatch(setTeam1WicketKeeper(team1WicketKeeper as IdValuePair));
    }, [dispatch, matchCreationDetails, showClubPlayers]);

    const clearDataHandler = () => {
      dispatch(setTeam1Captain(null));
      dispatch(setTeam2Captain(null));
      dispatch(setTeam1PlayingEleven([]));
      dispatch(setTeam2PlayingEleven([]));
      dispatch(setTeam1NewPlayersList([]));
      dispatch(setTeam2NewPlayersList([]));
      dispatch(setTeam1WicketKeeper(null));
      dispatch(setTeam2WicketKeeper(null));
    };

    useEffect(() => {
      return () => {
        clearDataHandler();
      };
    }, []);

    const onSelectPlayer = useCallback(
      (playerId: StringOrNumber) => {
        const currentPlayingEleven = teamOnePlayingElevenRef.current;
        const currentNewPlayersList = teamOneNewPlayersListRef.current;

        if (currentPlayingEleven?.includes(playerId)) {
          // Player is already selected - remove them
          const exists = currentNewPlayersList?.some(
            (item) => item?.newPlayerId == playerId
          );

          if (exists) {
            // Show remove popup for new players
            setSelectedPlayer(String(playerId));
            setShowRemovePlayerPopup(true);
            setSelectedPlayerName(
              `${
                currentNewPlayersList?.find(
                  (item) => item?.newPlayerId === playerId
                )?.firstName
              } ${
                currentNewPlayersList?.find(
                  (item) => item?.newPlayerId === playerId
                )?.lastName
              }`
            );
          } else {
            // Directly remove existing players
            const filteredData = currentPlayingEleven.filter(
              (item) => item !== playerId
            );
            dispatch(setTeam1PlayingEleven(filteredData));
          }
        } else {
          // Add player to selection
          dispatch(setTeam1PlayingEleven([...currentPlayingEleven, playerId]));
        }
      },
      [dispatch] // Only depends on dispatch which is stable
    );

    const validateCaptain = useCallback((): boolean => {
      const isTeam1CaptainSelectedInPlaying11 = teamOneCaptain
        ? teamOnePlayingEleven?.includes(teamOneCaptain.id)
        : false;

      if (
        (!isEmpty(teamOneCaptain) &&
          teamOneCaptain?.id &&
          teamOneCaptain?.value &&
          !isTeam1CaptainSelectedInPlaying11) ||
        isEmpty(teamOneCaptain)
      ) {
        setWarningMessage(
          `The Captain is not part of the selected team for ${matchCreationDetails?.teamOneName}. Please select the correct captain or modify the player selection before creating the match.`
        );
        setShowWarningModal(true);
        return false;
      }

      return true;
    }, [teamOneCaptain, teamOnePlayingEleven, matchCreationDetails]);

    const onClickAddNewPlayer = useCallback(
      (data: AddNewPlayers) => {
        dispatch(setTeam1NewPlayersList([...teamOneNewPlayersList, data]));

        setLocalTeamOnePlayers((prev) => [
          {
            id: data?.newPlayerId ?? 0,
            value: `${data?.firstName} ${data?.lastName}`,
          },
          ...prev,
        ]);

        dispatch(
          setTeam1PlayingEleven([
            ...teamOnePlayingEleven,
            data?.newPlayerId ?? 0,
          ])
        );

        setPlayersJerseyNumbers((prev) => ({
          ...prev,
          [data?.newPlayerId]: data?.jerseyNumber ?? 0,
        }));
      },
      [dispatch, teamOnePlayingEleven, teamOneNewPlayersList]
    );

    const onChangeCaptain = useCallback(
      (data: IdValuePair | null) => {
        dispatch(setTeam1Captain(data));
      },
      [dispatch]
    );

    const onChangeWicketKeeper = useCallback(
      (data: IdValuePair | null) => {
        dispatch(setTeam1WicketKeeper(data));
      },
      [dispatch]
    );

    const onClickRemovePlayerPopUpConfirm = useCallback(() => {
      const temp1 = [...teamOneNewPlayersList];
      const updatedTeamOneNewPlayersList = temp1?.filter(
        (item) => String(item?.newPlayerId) !== selectedPlayer
      );
      dispatch(setTeam1NewPlayersList(updatedTeamOneNewPlayersList));

      const temp = [...teamOnePlayingEleven];

      const updatedTeamOnePlayingEleven = temp?.filter(
        (item) => String(item) !== String(selectedPlayer)
      );

      dispatch(setTeam1PlayingEleven(updatedTeamOnePlayingEleven));

      setLocalTeamOnePlayers((prev) => {
        let temp = [...prev];

        const filteredPlayers = temp?.filter(
          (item) => item?.id !== Number(selectedPlayer)
        );

        return filteredPlayers;
      });

      setShowRemovePlayerPopup(false);
    }, [dispatch, selectedPlayer, teamOneNewPlayersList, teamOnePlayingEleven]);

    useEffect(() => {
      if (showClubPlayers) {
        clearDataHandler();
      }
    }, [showClubPlayers]);

    useEffect(() => {
      let data: AddNewPlayers[] = [];

      Object?.keys(playersFromClub?.[1] ?? {})?.map((item) =>
        data?.push({
          newPlayerId: Number(item),
          firstName: playersFromClub?.[1]?.[item] ?? "",
          lastName: "",
        })
      );

      dispatch(
        setTeam1NewPlayersList([
          ...(teamOneNewPlayersList ?? []),
          ...(data ?? []),
        ])
      );

      setLocalTeamOnePlayers((prev) => [
        ...prev,
        ...(data?.map((item) => ({
          id: item?.newPlayerId ?? 0,
          value: `${item?.firstName} ${item?.lastName}`,
        })) ?? []),
      ]);

      dispatch(
        setTeam1PlayingEleven([
          ...teamOnePlayingEleven,
          ...(data?.map((item) => item?.newPlayerId ?? 0) ?? []),
        ])
      );

      setPlayersJerseyNumbers((prev) => {
        const updatedPlayers = data.reduce((acc, player) => {
          // Ensure that each player has a jerseyNumber, defaulting to 0 if not provided
          acc[player?.newPlayerId ?? ""] = player.jerseyNumber ?? 0;
          return acc;
        }, {});

        return {
          ...prev,
          ...updatedPlayers, // Spread the updated jersey numbers and merge with previous state
        };
      });
    }, [playersFromClub]);

    const onClickSort = useCallback(
      (sortValue: string) => {
        const sortedData = sortData({
          sort: sortValue,
          data: localTeamOnePlayers,
          battingPosition: playersBattingPosition,
          selectedPlayers: teamOnePlayingEleven,
        });

        setLocalTeamOnePlayers(sortedData);
      },
      [localTeamOnePlayers, playersBattingPosition, teamOnePlayingEleven]
    );

    useImperativeHandle(
      ref,
      () => {
        return {
          checkIsValidCaptain: () => {
            return (
              validateCaptain() ||
              (matchCreationDetails?.teamOnePlayingXI?.length ?? 0) > 0
            );
          },
        };
      },
      [matchCreationDetails, teamOneCaptain, teamOnePlayingEleven]
    );

    return (
      <>
        <ScrollView flex={1}>
          <ConditionalRender
            condition={
              (matchCreationDetails?.teamOnePlayingXI?.length ?? 0) > 0
            }
            ifTrue={
              <EmptyDataComponent
                title={`${t("MATCH_CAPTAIN_FINALIZED_PLAYERS_PREFIX")} ${
                  matchCreationDetails?.teamOnePlayingXI?.length
                } ${t("MATCH_CAPTAIN_FINALIZED_PLAYERS_SUFFIX")}`}
              />
            }
            ifFalse={
              <>
                <View px={13} py={15} bg={newDesignColors.white}>
                  <CaptainWicketKeeperComponent
                    players={localTeamOnePlayers}
                    captain={teamOneCaptain}
                    onChangeCaptain={onChangeCaptain}
                    wicketKeeper={teamOneWicketKeeper}
                    onChangeWicketKeeper={onChangeWicketKeeper}
                  />
                </View>

                <SelectPlayingEleven
                  onSelect={onSelectPlayer}
                  players={localTeamOnePlayers}
                  addNewPlayer={onClickAddNewPlayer}
                  playingEleven={teamOnePlayingEleven}
                  playersJerseyNumbers={playersJerseyNumbers}
                  onClickSort={onClickSort}
                />

                {showWarningModal && (
                  <ModalComponent
                    onClickCancel={() => {}}
                    headerTitle={t("ALERT")}
                    disableCancelButton={true}
                    rightButtonTitle={t("CONTINUE")}
                    showModal={showWarningModal}
                    contentStyle={{ width: "90%" }}
                    rightButtonVariant="semiBoldText11White"
                    onClose={() => setShowWarningModal(false)}
                    onClickOk={() => {
                      setShowWarningModal(false);
                    }}
                  >
                    <Text variant="mediumText15DotColor" lineHeight={27}>
                      {warningMessage}
                    </Text>
                  </ModalComponent>
                )}

                {showRemovePlayerPopup && (
                  <ModalComponent
                    showFooterDivider={true}
                    showHeaderDivider={true}
                    rightButtonTitle={t("CONTINUE")}
                    contentStyle={{ width: "70%" }}
                    headerTitle={t("REMOVE_NEW_PLAYER")}
                    showModal={showRemovePlayerPopup}
                    rightButtonVariant="mediumText14White"
                    onClose={() => setShowRemovePlayerPopup(false)}
                    onClickCancel={() => {
                      setShowRemovePlayerPopup(false);
                    }}
                    onClickOk={onClickRemovePlayerPopUpConfirm}
                  >
                    <Text>{`Are you sure you want to remove ${selectedPlayerName} ?`}</Text>
                  </ModalComponent>
                )}
              </>
            }
          />
        </ScrollView>
        {/* <View px={13} py={6} bg={newDesignColors.white}>
          <PlayerSelectionProgressBar
            maximumPlayers={matchCreationDetails?.maximumPlayers ?? 11}
            selectedPlayers={teamOnePlayingEleven?.length}
          />
        </View>
        <CustomButton
          title={CONTINUE}
          onPress={() => {
            const isValidCaptain = validateCaptain();

            if (
              isValidCaptain ||
              (matchCreationDetails?.teamOnePlayingXI?.length ?? 0) > 0
            )
              navigation.navigate("TeamTwo");
          }}
          textVariant="semiBoldText12White"
          pressableStyle={{
            marginVertical: 6,
            alignSelf: "flex-end",
            marginRight: 13,
          }}
        /> */}
      </>
    );
  })
);
