import {
  Divider,
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { unwrapResult } from "@reduxjs/toolkit";
import { debounce } from "lodash";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  addPlayerToTeamThunk,
  getClubPlayersThunk,
} from "../../../../../../../../api/thunks/leagueTeamsThunk";
import { AdBanner } from "../../../../../../../../components/AdComponent/AdBanner";
import CustomButton from "../../../../../../../../components/CustomButton";
import { FloatingInput } from "../../../../../../../../components/FloatingInput";
import LoaderComponent from "../../../../../../../../components/LoaderComponent";
import ModalComponent from "../../../../../../../../components/ModalComponent";
import { SelectPlayerCardComponent } from "../../../../../../../../components/SelectPlayerCardComponent";
import { StackParamsList } from "../../../../../../../../interfaces/NavigationInterface";
import {
  getSelectedLeague,
  getSelectedTeam,
} from "../../../../../../../../store/selector";
import {
  setError,
  setErrorTitle,
  setIsErrorModalOpen,
} from "../../../../../../../../store/slices/errorSlice";
import { dispatch } from "../../../../../../../../store/store";
import { newDesignColors } from "../../../../../../../../styles/colors";
import { CLUB_IDS, stickyFooterAdUnitId } from "../../../../../../../../utils/constants";
import {
  AddNewPlayers,
  NewPlayerDetails,
  PlayerDetails,
  ShowError,
} from "./CreateTeamPlayers.interfaces";

const newPlayerInitialValues: AddNewPlayers = {
  firstName: "",
  lastName: "",
  email: "",
  // customPlayerId: '',
};

const initialShowError: ShowError = {
  firstName: false,
  lastName: false,
  dcbId: false,
};

export const CreateTeamPlayers = ({
  navigation,
  route,
}: StackParamsList<"CreateTeamPlayers">) => {
  const { seriesId = "" } = route.params;

  const { t } = useTranslation();

  const selectedTeam = useSelector(getSelectedTeam);
  const selectedLeague = useSelector(getSelectedLeague);

  const [isLoaded, setIsLoaded] = useState(true);
  const [playerName, setPlayerName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showError, setShowError] = useState<ShowError>(initialShowError);
  const [isAddNewPlayerModalOpen, setIsAddNewPlayerModalOpen] = useState(false);
  const [newPlayerDetails, setNewPlayerDetails] = useState<AddNewPlayers>(
    newPlayerInitialValues
  );
  const [newPlayersList, setNewPlayersList] = useState<NewPlayerDetails[]>([]);
  const [playersList, setPlayersList] = useState<PlayerDetails[]>([]);
  const [selectedPlayers, setSelectedPlayers] = useState<{
    [key: number]: boolean;
  }>({});

  const hasClubId = useMemo(
    () => CLUB_IDS?.includes(selectedLeague?.clubId ?? 0),
    [CLUB_IDS, selectedLeague]
  );

  const searchPlayers = async (name: string) => {
    setIsLoading(true);

    const res = unwrapResult(
      await dispatch(
        getClubPlayersThunk({
          clubId: Number(selectedLeague?.clubId),
          teamId: "",
          searchStr: name,
        })
      )
    );

    if (res?.responseState) {
      setPlayersList(res.data);
    }

    setIsLoading(false);
  };

  const debouncedSearchPlayers = useCallback(debounce(searchPlayers, 100), []);

  const handlePlayerSearch = (text: string) => {
    setPlayerName(text);
    if (text?.length > 0) {
      debouncedSearchPlayers(text);
    }
  };

  const togglePlayerSelection = useCallback((playerID: number) => {
    setSelectedPlayers((prev) => ({
      ...prev,
      [playerID]: !prev[playerID],
    }));
  }, []);

  const handleInputChange = (field: keyof AddNewPlayers, value: string) => {
    setNewPlayerDetails((prev) => ({ ...prev, [field]: value }));
  };

  const validate = useCallback(() => {
    const errors: ShowError = {
      firstName: false,
      lastName: false,
      dcbId: false,
    };
    let isValid = true;

    if (!newPlayerDetails.firstName) {
      errors.firstName = true;
      isValid = false;
    }

    if (!newPlayerDetails.lastName) {
      errors.lastName = true;
      isValid = false;
    }

    if (!newPlayerDetails.customPlayerId && hasClubId) {
      errors.dcbId = true;
      isValid = false;
    }

    setShowError(errors);
    return isValid;
  }, [newPlayerDetails]);

  const onClickOk = useCallback(() => {
    const newPlayerId = Date.now();

    if (validate()) {
      setNewPlayersList((prev) => [
        ...prev,
        {
          tempId: newPlayerId,
          fName: newPlayerDetails?.firstName,
          lName: newPlayerDetails?.lastName,
          email: newPlayerDetails?.email,
          customPlayerId: newPlayerDetails?.customPlayerId,
        },
      ]);
      setNewPlayerDetails(newPlayerInitialValues);
      setIsAddNewPlayerModalOpen(false);
      togglePlayerSelection(newPlayerId);
    }
  }, [newPlayerDetails]);

  const onClickSave = useCallback(async () => {
    setIsLoaded(false);

    const selectedPlayersWithTrue = Object.entries(selectedPlayers)
      .filter(([key, value]) => value === true)
      .map(([key]) => Number(key));

    const filteredNewPlayers = newPlayersList.filter((player) =>
      selectedPlayersWithTrue.includes(player.tempId)
    );

    const newPlayerIds = filteredNewPlayers?.map((item) => item?.tempId);

    const selectedExistingPlayers = selectedPlayersWithTrue?.filter(
      (item) => !newPlayerIds?.includes(item)
    );

    const res = unwrapResult(
      await dispatch(
        addPlayerToTeamThunk({
          clubId: Number(selectedLeague?.clubId),
          data: {
            teamId: Number(selectedTeam),
            clubId: Number(selectedLeague?.clubId),
            leagueId: Number(seriesId),
            playerIds: selectedExistingPlayers,
            newPlayers: filteredNewPlayers,
          },
        })
      )
    );

    if (res?.responseState) {
      navigation.goBack();
    } else {
      dispatch(setError(res?.errorMessage));
      dispatch(setErrorTitle(t("ERROR")));
      dispatch(setIsErrorModalOpen(true));
    }

    setIsLoaded(true);
  }, [selectedPlayers, selectedLeague]);

  useEffect(() => {
    if (isAddNewPlayerModalOpen) {
      setShowError({
        firstName: false,
        lastName: false,
        dcbId: false,
      });
    }
  }, [isAddNewPlayerModalOpen]);

  const renderItem = useCallback(
    ({ item }: { item: PlayerDetails }) => (
      <SelectPlayerCardComponent
        key={item.playerID}
        playerId={item.playerID}
        type={"Add/RemovePlayers"}
        isPlayerSelected={!!selectedPlayers[item.playerID]}
        onSelect={() => togglePlayerSelection(item.playerID)}
        name={`${item.firstName.trim()} ${item.lastName.trim()}`}
      />
    ),
    [selectedPlayers]
  );

  return !isLoaded ? (
    <LoaderComponent />
  ) : (
    <VStack px={13} flex={1} bg={newDesignColors.backgroundColor}>
      <HStack py={10} alignItems="center" justifyContent="space-between">
        <Text variant="semiBoldText13Black">{t("NEW_PLAYERS")}</Text>
        <Pressable
          py={5}
          onPress={() => {
            setIsAddNewPlayerModalOpen(true);
          }}
        >
          <HStack gap={5} alignItems="center">
            <Image
              w={11}
              h={11}
              alt=""
              source={require("../../../../../../../../../assets/icons/add-circle.png")}
              tintColor={newDesignColors.primaryColor}
            />
            <Text variant="mediumText9Primary">{t("ADD_NEW_PLAYER")}</Text>
          </HStack>
        </Pressable>
      </HStack>

      {newPlayersList?.length > 0 && (
        <VStack mt={10} maxHeight={"40%"}>
          <FlatList
            keyboardShouldPersistTaps="handled"
            data={newPlayersList}
            renderItem={({
              item,
              index,
            }: {
              item: NewPlayerDetails;
              index: number;
            }) => {
              return (
                <SelectPlayerCardComponent
                  key={index}
                  playerId={"N/A"}
                  type={"Add/RemovePlayers"}
                  isPlayerSelected={!!selectedPlayers[item.tempId]}
                  onSelect={() => togglePlayerSelection(item.tempId)}
                  name={`${item.fName.trim()} ${item.lName.trim()}`}
                />
              );
            }}
          />
        </VStack>
      )}

      <Divider h={1} bg={newDesignColors.borderColor} />

      <Text py={10} variant="semiBoldText13Black">
        {t("EXISTING_PLAYERS")}
      </Text>

      <Divider h={1} bg={newDesignColors.borderColor} mb={10} />

      <FloatingInput
        value={playerName}
        label={t("PLAYER_NAME")}
        onChange={handlePlayerSearch}
      />

      {isLoading ? (
        <LoaderComponent />
      ) : (
        playerName?.length > 0 &&
        playersList?.length > 0 && (
          <FlatList
            mt={10}
            data={playersList}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(item) => item?.playerID?.toString()}
            renderItem={renderItem}
          />
        )
      )}

      <HStack
        py={10}
        gap={10}
        mt={"auto"}
        alignItems="center"
        justifyContent="flex-end"
      >
        <CustomButton
          title={t("CANCEL")}
          textVariant="semiBoldText12Grey1"
          pressableStyle={{
            backgroundColor: newDesignColors.white,
            borderColor: newDesignColors.grey1,
            flex: 1,
          }}
          onPress={() => {
            navigation.goBack();
          }}
        />
        <CustomButton
          title={t("SAVE_CAMEL_CASE")}
          textVariant="semiBoldText12White"
          onPress={onClickSave}
          pressableStyle={{ flex: 1 }}
        />
      </HStack>

      <ModalComponent
        headerTitle={t("ADD_NEW_PLAYER")}
        showModal={isAddNewPlayerModalOpen}
        onClickCancel={() => {
          setIsAddNewPlayerModalOpen(false);
          setNewPlayerDetails(newPlayerInitialValues);
        }}
        onClickOk={onClickOk}
        onClose={() => {
          setIsAddNewPlayerModalOpen(false);
          setNewPlayerDetails(newPlayerInitialValues);
        }}
      >
        <VStack gap={10}>
          <FloatingInput
            required
            label={t("FIRST_NAME")}
            showEditIcon={false}
            onChange={(value) => {
              if (showError?.firstName && value?.length > 0) {
                setShowError((prev) => ({ ...prev, firstName: false }));
              }
              handleInputChange("firstName", value);
            }}
            value={newPlayerDetails.firstName}
            contentStyle={{ marginTop: 0 }}
          />
          {showError?.firstName && (
            <Text variant="mediumText9Red">Please enter first name</Text>
          )}
          <FloatingInput
            required
            label={t("LAST_NAME")}
            showEditIcon={false}
            onChange={(value) => {
              if (showError?.lastName && value?.length > 0) {
                setShowError((prev) => ({ ...prev, lastName: false }));
              }
              handleInputChange("lastName", value);
            }}
            value={newPlayerDetails.lastName}
          />
          {showError?.lastName && (
            <Text variant="mediumText9Red">Please enter last name</Text>
          )}

          <FloatingInput
            label={t("EMAIL")}
            showEditIcon={false}
            onChange={(value) => handleInputChange("email", value)}
            value={newPlayerDetails.email ?? ""}
          />

          {hasClubId && (
            <VStack mb={13}>
              <FloatingInput
                label={t("DCBID")}
                required={true}
                showEditIcon={false}
                onChange={(value) => {
                  if (showError?.dcbId && value?.length > 0) {
                    setShowError((prev) => ({ ...prev, dcbId: false }));
                  }
                  handleInputChange("customPlayerId", value);
                }}
                value={String(newPlayerDetails.customPlayerId ?? "") ?? ""}
              />
              {showError?.dcbId && (
                <Text variant="mediumText9Red">Please enter DCB ID</Text>
              )}
            </VStack>
          )}
        </VStack>
      </ModalComponent>

      <AdBanner adUnitId={stickyFooterAdUnitId[0].id} />

    </VStack>
  );
};
