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

export const PlayerSelectionTeamTwoScreen = memo(
  forwardRef(({}: PlayerSelectionTopTabsParamsList<"TeamOne">, ref) => {
    const { t } = useTranslation();

    const createMatchController = new CreateMatchController();

    const playersBattingPositions = useSelector(getPlayersBattiongPositions);
    const matchCreationDetails = useSelector(
      (state: ReducerState) => state.createMatch.matchDetails
    );
    const teamTwoNewPlayersList =
      useSelector(
        (state: ReducerState) => state.createMatch.team2NewPlayersList
      ) ?? [];
    const teamOneCaptain = useSelector(
      (state: ReducerState) => state.createMatch.team1Captain
    );
    const teamOnePlayingEleven = useSelector(
      (state: ReducerState) => state.createMatch.team1PlayingEleven
    );
    const teamTwoCaptain = useSelector(
      (state: ReducerState) => state.createMatch.team2Captain
    );
    const teamTwoWicketKeeper = useSelector(
      (state: ReducerState) => state.createMatch.team2WicketKeeperDetails
    );
    const teamTwoPlayingEleven = useSelector(
      (state: ReducerState) => state.createMatch.team2PlayingEleven
    );

    const showClubPlayers = useSelector(getShowClubPlayers);

    const playersFromClub = useSelector(getPlayersFromClub);

    const clubTwoPlayers = useSelector(
      (state: ReducerState) => state.createMatch?.matchDetails?.clubTwoPlayers
    );

    const [warningMessage, setWarningMessage] = useState("");
    const [selectedPlayer, setSelectedPlayer] = useState("");
    const [showWarningModal, setShowWarningModal] = useState(false);
    const [selectedPlayerName, setSelectedPlayerName] = useState("");
    const [showRemovePlayerPopup, setShowRemovePlayerPopup] = useState(false);
    const [localTeamTwoPlayers, setLocalTeamTwoPlayers] =
      useState<FormattedData>([]);
    const [playersJerseyNumbers, setPlayersJerseyNumbers] = useState(
      matchCreationDetails?.playersLatestJerseyNumbers || {}
    );

    const teamTwoPlayingElevenRef = useRef(teamTwoPlayingEleven);
    const teamTwoNewPlayersListRef = useRef(teamTwoNewPlayersList);

    // Update refs when values change
    useEffect(() => {
      teamTwoPlayingElevenRef.current = teamTwoPlayingEleven;
    }, [teamTwoPlayingEleven]);

    useEffect(() => {
      teamTwoNewPlayersListRef.current = teamTwoNewPlayersList;
    }, [teamTwoNewPlayersList]);

    const team2Players = useMemo(
      () =>
        convertObjectToArray(
          showClubPlayers
            ? clubTwoPlayers ?? {}
            : matchCreationDetails?.teamTwoPlayers || {}
        ),
      [matchCreationDetails, showClubPlayers]
    );

    const playersBattingPosition = useMemo(
      () => matchCreationDetails?.playersLatestMatchBattingPosition || {},
      [matchCreationDetails]
    );

    // const playersJerseyNumbers = useMemo(
    //   () => matchCreationDetails?.playersLatestJerseyNumbers || {},
    //   [matchCreationDetails]
    // );

    useEffect(() => {
      const team2Captain = createMatchController.getPlayerById({
        id: matchCreationDetails?.teamTwoCaptain as number,
        players: matchCreationDetails?.teamTwoPlayers,
      });

      const team2WicketKeeper = createMatchController.getPlayerById({
        id: matchCreationDetails?.teamTwoWicketKeeper as number,
        players: matchCreationDetails?.teamTwoPlayers,
      });

      dispatch(setTeam2Captain(team2Captain as IdValuePair));
      dispatch(setTeam2WicketKeeper(team2WicketKeeper as IdValuePair));
    }, [dispatch, matchCreationDetails, showClubPlayers]);

    useEffect(() => {
      setLocalTeamTwoPlayers(team2Players);
    }, [playersBattingPosition, team2Players]);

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

    useEffect(() => {
      if (showClubPlayers) {
        clearDataHandler();
      }
    }, [showClubPlayers]);

    const onSelectPlayer = useCallback(
      (playerId: StringOrNumber) => {
        const currentPlayingEleven = teamTwoPlayingElevenRef.current;
        const currentNewPlayersList = teamTwoNewPlayersListRef.current;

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
            dispatch(setTeam2PlayingEleven(filteredData));
          }
        } else {
          // Add player to selection
          dispatch(setTeam2PlayingEleven([...currentPlayingEleven, playerId]));
        }
      },
      [dispatch] // Only depends on dispatch which is stable
    );

    const validateCaptain = useCallback((): boolean => {
      const isTeam1CaptainSelectedInPlaying11 = teamOneCaptain
        ? teamOnePlayingEleven?.includes(teamOneCaptain.id)
        : false;

      const isTeam2CaptainSelectedInPlaying11 = teamTwoCaptain
        ? teamTwoPlayingEleven?.includes(teamTwoCaptain.id)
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
      } else if (
        (!isEmpty(teamTwoCaptain) &&
          teamTwoCaptain?.id &&
          teamTwoCaptain?.value &&
          !isTeam2CaptainSelectedInPlaying11) ||
        isEmpty(teamTwoCaptain)
      ) {
        setWarningMessage(
          `The Captain is not part of the selected team for ${matchCreationDetails?.teamTwoName}. Please select the correct captain or modify the player selection before creating the match.`
        );
        setShowWarningModal(true);
        return false;
      }

      return true;
    }, [
      teamOneCaptain,
      teamOnePlayingEleven,
      teamTwoCaptain,
      teamTwoPlayingEleven,
      matchCreationDetails,
    ]);

    const onClickAddNewPlayer = useCallback(
      (data: AddNewPlayers) => {
        dispatch(setTeam2NewPlayersList([...teamTwoNewPlayersList, data]));

        setLocalTeamTwoPlayers((prev) => [
          {
            id: data?.newPlayerId ?? 0,
            value: `${data?.firstName} ${data?.lastName}`,
          },
          ...prev,
        ]);

        dispatch(
          setTeam2PlayingEleven([
            ...teamTwoPlayingEleven,
            data?.newPlayerId ?? 0,
          ])
        );

        setPlayersJerseyNumbers((prev) => ({
          ...prev,
          [data?.newPlayerId]: data?.jerseyNumber ?? 0,
        }));
      },
      [dispatch, teamTwoPlayingEleven, teamTwoNewPlayersList]
    );

    const onChangeCaptain = useCallback(
      (data: IdValuePair | null) => {
        dispatch(setTeam2Captain(data));
      },
      [dispatch]
    );

    const onChangeWicketKeeper = useCallback(
      (data: IdValuePair | null) => {
        dispatch(setTeam2WicketKeeper(data));
      },
      [dispatch]
    );

    const onClickRemovePlayerPopUpConfirm = useCallback(() => {
      const temp1 = [...teamTwoNewPlayersList];
      const filteredNewPlayersList = temp1?.filter(
        (item) => String(item?.newPlayerId) !== selectedPlayer
      );
      dispatch(setTeam2NewPlayersList(filteredNewPlayersList));

      const temp = [...teamTwoPlayingEleven];

      const updatedTeamTwoPlayingEleven = temp?.filter(
        (item) => String(item) !== String(selectedPlayer)
      );

      dispatch(setTeam2PlayingEleven(updatedTeamTwoPlayingEleven));

      setLocalTeamTwoPlayers((prev) => {
        let temp = [...prev];

        const filteredPlayers = temp?.filter(
          (item) => item?.id !== Number(selectedPlayer)
        );

        return filteredPlayers;
      });

      setShowRemovePlayerPopup(false);
    }, [dispatch, selectedPlayer, teamTwoPlayingEleven, teamTwoNewPlayersList]);

    useEffect(() => {
      let data: AddNewPlayers[] = [];

      Object?.keys(playersFromClub?.[2] ?? {})?.map((item) =>
        data?.push({
          newPlayerId: Number(item),
          firstName: playersFromClub?.[2]?.[item] ?? "",
          lastName: "",
        })
      );

      dispatch(
        setTeam2NewPlayersList([
          ...(teamTwoNewPlayersList ?? []),
          ...(data ?? []),
        ])
      );

      setLocalTeamTwoPlayers((prev) => [
        ...prev,
        ...(data?.map((item) => ({
          id: item?.newPlayerId ?? 0,
          value: `${item?.firstName} ${item?.lastName}`,
        })) ?? []),
      ]);

      dispatch(
        setTeam2PlayingEleven([
          ...teamTwoPlayingEleven,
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

    useImperativeHandle(
      ref,
      () => {
        return {
          checkIsValidCaptain: () => {
            return (
              validateCaptain() ||
              (matchCreationDetails?.teamTwoPlayingXI?.length ?? 0) > 0 ||
              (matchCreationDetails?.teamOnePlayingXI?.length ?? 0) > 0
            );
          },
        };
      },
      [
        matchCreationDetails,
        teamOneCaptain,
        teamOnePlayingEleven,
        teamTwoCaptain,
        teamTwoPlayingEleven,
      ]
    );

    return (
      <>
        <ScrollView flex={1}>
          <ConditionalRender
            condition={
              (matchCreationDetails?.teamTwoPlayingXI?.length ?? 0) > 0
            }
            ifTrue={
              <EmptyDataComponent
                title={`${t("MATCH_CAPTAIN_FINALIZED_PLAYERS_PREFIX")} ${
                  matchCreationDetails?.teamTwoPlayingXI?.length
                } ${t("MATCH_CAPTAIN_FINALIZED_PLAYERS_SUFFIX")}`}
              />
            }
            ifFalse={
              <>
                <View px={13} py={15} bg={newDesignColors.white}>
                  <CaptainWicketKeeperComponent
                    players={localTeamTwoPlayers}
                    captain={teamTwoCaptain}
                    wicketKeeper={teamTwoWicketKeeper}
                    onChangeCaptain={onChangeCaptain}
                    onChangeWicketKeeper={onChangeWicketKeeper}
                  />
                </View>

                <SelectPlayingEleven
                  onSelect={onSelectPlayer}
                  players={localTeamTwoPlayers}
                  onClickSort={(sortValue) => {
                    const sortedData = sortData({
                      data: localTeamTwoPlayers,
                      sort: sortValue,
                      battingPosition: playersBattingPositions ?? {},
                      selectedPlayers: teamTwoPlayingEleven,
                    });

                    setLocalTeamTwoPlayers(sortedData);
                  }}
                  addNewPlayer={onClickAddNewPlayer}
                  playingEleven={teamTwoPlayingEleven}
                  playersJerseyNumbers={playersJerseyNumbers}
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
            selectedPlayers={teamTwoPlayingEleven?.length}
          />
        </View>
        <CustomButton
          title={CONTINUE}
          onPress={() => {
            const isValidCaptain = validateCaptain();

            if (
              isValidCaptain ||
              (matchCreationDetails?.teamTwoPlayingXI?.length ?? 0) > 0 ||
              (matchCreationDetails?.teamOnePlayingXI?.length ?? 0) > 0
            )
              createMatchController.createMatch();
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
