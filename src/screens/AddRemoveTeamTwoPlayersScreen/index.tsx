import { useToast, View } from "@gluestack-ui/themed";
import {
  NavigationProp,
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native";
import { t } from "i18next";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { BackHandler } from "react-native";
import { useSelector } from "react-redux";
import { AddNewPlayers } from "../../components/AddNewPlayersComponent";
import { AddRemovePlayersComponent } from "../../components/AddRemovePlayersComponent";
import { HtmlEntitiesText } from "../../components/HtmlEntitiesText";
import LoaderComponent from "../../components/LoaderComponent";
import ModalComponent from "../../components/ModalComponent";
import { ShowToast } from "../../components/ShowToast";
import { AddRemovePlayersController } from "../../controllers/AddRemovePlayersController";
import { StringOrNumber } from "../../interfaces/ScoringInterface";
import { AppStackParamList } from "../../routes/AppStack";
import {
  getAddedTeamTwoPlayers,
  getAddRemovePlayersType,
  getBowlerData,
  getLiveMatchDetails,
  getNonStrikerData,
  getRemovedTeamTwoPlayers,
  getStrikerData,
} from "../../store/selector";
import { setAddRemoveType } from "../../store/slices/actionsSlice";
import {
  setAddedTeamOnePlayers,
  setAddedTeamTwoPlayers,
  setRemovedTeamOnePlayers,
  setRemovedTeamTwoPlayers,
  setTeamOneNewPlayers,
  setTeamTwoNewPlayers,
} from "../../store/slices/addRemovePlayersSlice";
import { dispatch, ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { triggerForceUpdate } from "../../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import {
  glDispatch,
  useGlSelector,
} from "../../utils/perf-improvement/gl-redux/gl-redux";
import { rcc } from "../../utils/perf-improvement/useRenderCounter";
import { useSelectiveForceUpdate } from "../../utils/perf-improvement/useSelectiveForceUpdate";
import {
  convertObjectToArray,
  FormattedData,
} from "../../utils/playerSelectionUtils";

interface AddRemoveTeamTwoPlayersScreenProps {
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
}

export const AddRemoveTeamTwoPlayersScreen = ({
  isLoading,
  setIsLoading,
}: AddRemoveTeamTwoPlayersScreenProps) => {
  useSelectiveForceUpdate(rcc.scoring.addRemoveTeam2PlayersScreen);
  const addRemovePlayersController = new AddRemovePlayersController();

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const toast = useToast();

  const bowlerDetails = useGlSelector(getBowlerData);
  const strikerDetails = useGlSelector(getStrikerData);
  const matchData = useGlSelector(getLiveMatchDetails);
  const nonStrikerDetails = useGlSelector(getNonStrikerData);
  const addedTeamTwoPlayers = useSelector(getAddedTeamTwoPlayers);
  const addRemovePlayersType = useGlSelector(getAddRemovePlayersType);
  const removedTeamTwoPlayers = useSelector(getRemovedTeamTwoPlayers);
  const teamTwoNewPlayersList = useSelector(
    (state: ReducerState) => state.addRemovePlayers.teamTwoNewPlayers
  );

  const nonPlayingPlayers = useMemo(
    () => convertObjectToArray(matchData?.nonPlayingPlayers2 ?? {}),
    [matchData]
  );

  const currentlyPlayingPlayers = useMemo(
    () => convertObjectToArray(matchData?.players2 ?? {}),
    [matchData]
  );

  // const [isLoading, setIsLoading] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState("");
  const [players, setPlayers] = useState<FormattedData>([]);
  const [selectedPlayerName, setSelectedPlayerName] = useState("");
  const [showRemovePlayerPopup, setShowRemovePlayerPopup] = useState(false);

  //   TODO Playertype, image

  useEffect(() => {
    if (addRemovePlayersType === "Add") {
      setPlayers(nonPlayingPlayers);
    } else if (addRemovePlayersType === "Remove") {
      const result = currentlyPlayingPlayers?.filter(
        (item) =>
          Number(item?.id) !== Number(strikerDetails?.id) &&
          Number(item?.id) !== Number(nonStrikerDetails?.id) &&
          Number(item?.id) !== Number(bowlerDetails?.id)
      );

      setPlayers(result);
    }
  }, [
    matchData,
    bowlerDetails,
    strikerDetails,
    nonStrikerDetails,
    nonPlayingPlayers,
    addRemovePlayersType,
    currentlyPlayingPlayers,
  ]);

  useEffect(() => {
    return () => {
      dispatch(setAddedTeamOnePlayers([]));
      dispatch(setAddedTeamTwoPlayers([]));
      dispatch(setRemovedTeamOnePlayers([]));
      dispatch(setRemovedTeamTwoPlayers([]));
      dispatch(setTeamOneNewPlayers([]));
      dispatch(setTeamTwoNewPlayers([]));
    };
  }, []);

  const onClickAddRemoveToggle = useCallback(() => {
    if (addRemovePlayersType === "Add") {
      setPlayers(nonPlayingPlayers);
      glDispatch(setAddRemoveType("Remove"));
    } else if (addRemovePlayersType === "Remove") {
      const result = currentlyPlayingPlayers?.filter(
        (item) =>
          Number(item?.id) !== Number(strikerDetails?.id) &&
          Number(item?.id) !== Number(nonStrikerDetails?.id) &&
          Number(item?.id) !== Number(bowlerDetails?.id)
      );

      setPlayers(result);
      glDispatch(setAddRemoveType("Add"));
    }
    triggerForceUpdate([rcc.scoring.addRemoveTeam2PlayersScreen]);
  }, [
    bowlerDetails,
    strikerDetails,
    nonStrikerDetails,
    nonPlayingPlayers,
    addRemovePlayersType,
    currentlyPlayingPlayers,
  ]);

  const onSelectPlayer = useCallback(
    (data: StringOrNumber) => {
      if (addRemovePlayersType === "Add") {
        if (addedTeamTwoPlayers?.includes(data)) {
          const exists = teamTwoNewPlayersList?.some(
            (item) => item?.newPlayerId == data
          );

          if (exists) {
            setSelectedPlayer(String(data));
            setShowRemovePlayerPopup(true);
            setSelectedPlayerName(
              `${
                teamTwoNewPlayersList?.find(
                  (item) => item?.newPlayerId === data
                )?.firstName
              } ${
                teamTwoNewPlayersList?.find(
                  (item) => item?.newPlayerId === data
                )?.lastName
              }`
            );
          } else {
            const temp = [...addedTeamTwoPlayers];
            const filteredData = temp?.filter((item) => item !== data);

            dispatch(setAddedTeamTwoPlayers(filteredData));
          }
        } else {
          dispatch(setAddedTeamTwoPlayers([...addedTeamTwoPlayers, data]));
        }
      } else {
        if (removedTeamTwoPlayers.includes(data)) {
          const temp = [...removedTeamTwoPlayers];

          const filteredData = temp?.filter((item) => item !== data);

          dispatch(setRemovedTeamTwoPlayers(filteredData));
        } else {
          dispatch(setRemovedTeamTwoPlayers([...removedTeamTwoPlayers, data]));
        }
      }
    },
    [addedTeamTwoPlayers, removedTeamTwoPlayers, addRemovePlayersType]
  );

  const onClickAddNewPlayer = (data: AddNewPlayers) => {
    dispatch(setTeamTwoNewPlayers([...teamTwoNewPlayersList, data]));

    dispatch(
      setAddedTeamTwoPlayers([...addedTeamTwoPlayers, data?.newPlayerId ?? 0])
    );

    setPlayers((prev) => [
      ...prev,
      {
        id: data?.newPlayerId ?? 0,
        value: `${data?.firstName} ${data?.lastName}`,
      },
    ]);
  };

  const onClickAddPlayers = async () => {
    setIsLoading(true);

    const res = await addRemovePlayersController.addPlayers();

    if (res) {
      ShowToast({
        title: res,
        toast,
        variant: "Success",
      });
    }

    // navigation.navigate("ScoringScreen");

    setIsLoading(false);
  };

  const onClickRemovePlayers = async () => {
    setIsLoading(true);

    const res = await addRemovePlayersController.removePlayers();

    if (res) {
      ShowToast({
        title: res,
        toast,
        variant: "Success",
      });
    }

    // navigation.navigate("ScoringScreen");

    setIsLoading(false);
  };

  // Handle hardware back button
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (isLoading) {
          // Prevent going back when loading
          return true;
        }
        // Allow default back behavior when not loading
        return false;
      };

      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      return () => backHandler.remove();
    }, [isLoading])
  );

  return isLoading ? (
    <LoaderComponent />
  ) : (
    <View px={13} flex={1} bg={newDesignColors.white}>
      <AddRemovePlayersComponent
        players={players}
        jerseyNumbers={matchData?.playersLatestJerseyNumbers}
        addNewPlayer={onClickAddNewPlayer}
        onClickSelectPlayer={onSelectPlayer}
        onClickAddPlayers={onClickAddPlayers}
        teamName={matchData?.teamTwoName ?? ""}
        onClickRemovePlayers={onClickRemovePlayers}
        onClickAddRemoveToggle={onClickAddRemoveToggle}
        selectedPlayers={
          addRemovePlayersType === "Add"
            ? addedTeamTwoPlayers
            : removedTeamTwoPlayers
        }
        totalPlayers={matchData?.players2BattingOrder?.length ?? 0}
        selectedPlayersLength={
          addRemovePlayersType === "Add"
            ? addedTeamTwoPlayers?.length
            : removedTeamTwoPlayers?.length
        }
      />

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
          onClickOk={() => {
            const temp1 = [...teamTwoNewPlayersList];
            const filteredNewPlayersList = temp1?.filter(
              (item) => String(item?.newPlayerId) !== selectedPlayer
            );
            dispatch(setTeamTwoNewPlayers(filteredNewPlayersList));

            const temp = [...addedTeamTwoPlayers];

            const filteredPlayers = temp?.filter(
              (item) => Number(item) !== Number(selectedPlayer)
            );

            dispatch(setAddedTeamTwoPlayers(filteredPlayers));

            setPlayers((prev) => {
              let temp = [...prev];

              const filteredPlayers = temp?.filter(
                (item) => item?.id !== Number(selectedPlayer)
              );

              return filteredPlayers;
            });
            setShowRemovePlayerPopup(false);
          }}
        >
          {/* <Text>{`Are you sure you want to remove ${selectedPlayerName} ?`}</Text> */}
          <HtmlEntitiesText
            text={`Are you sure you want to remove ${selectedPlayerName} ?`}
          />
        </ModalComponent>
      )}
    </View>
  );
};
