import {
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  View,
} from "@gluestack-ui/themed";
import React, { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { StringOrNumber } from "../../interfaces/ScoringInterface";
import {
  getAddRemovePlayersType,
  getLiveMatchDetails,
} from "../../store/selector";
import { newDesignColors } from "../../styles/colors";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { FormattedData } from "../../utils/playerSelectionUtils";
import {
  AddNewPlayers,
  AddNewPlayersComponent,
} from "../AddNewPlayersComponent";
import CustomButton from "../CustomButton";
import ModalComponent from "../ModalComponent";
import { SelectPlayerCardComponent } from "../SelectPlayerCardComponent";
import { SubmitButton } from "../SubmitButton";

interface Player {
  id: number;
  value: string;
}

interface AddRemovePlayersComponentProps {
  teamName: string;
  jerseyNumbers: any;
  totalPlayers: number;
  players: FormattedData;
  selectedPlayersLength: number;
  onClickAddPlayers: () => void;
  onClickRemovePlayers: () => void;
  selectedPlayers: StringOrNumber[];
  onClickAddRemoveToggle: () => void;
  addNewPlayer: (data: AddNewPlayers) => void;
  onClickSelectPlayer: (data: StringOrNumber) => void;
}

export const AddRemovePlayersComponent = ({
  players,
  teamName,
  totalPlayers,
  addNewPlayer,
  selectedPlayers,
  onClickAddPlayers,
  onClickSelectPlayer,
  onClickRemovePlayers,
  selectedPlayersLength,
  onClickAddRemoveToggle,
  jerseyNumbers = {}
}: AddRemovePlayersComponentProps) => {
  const { t } = useTranslation();

  const matchData = useGlSelector(getLiveMatchDetails);
  const addRemovePlayersType = useGlSelector(getAddRemovePlayersType);

  const [showAddNewPlayersModal, setShowAddNewPlayersModal] = useState(false);
  const [showMaxPlayersPopup, setShowMaxPlayersPopup] = useState(false);

  const renderItem = useCallback(
    ({ item }: { item: Player }) => {
      return (
        <SelectPlayerCardComponent
          key={item?.id}
          type="Add/RemovePlayers"
          name={item?.value}
          playerId={item?.id}
          playerType="batter"
          onSelect={onClickSelectPlayer}
          jerseyNumber={jerseyNumbers?.[item?.id]}
          isPlayerSelected={selectedPlayers?.includes(item?.id) ? true : false}
          disable={
            addRemovePlayersType === "Add" &&
            totalPlayers + selectedPlayersLength >= matchData?.maximumPlayers &&
            !selectedPlayers.includes(item?.id)
          }
        />
      );
    },
    [selectedPlayers, matchData]
  );

  const renderListFooterComponent = useCallback(() => {
    return (
      <HStack mt={10} mb={20} alignItems="center">
        <Text variant="mediumTextBlack">
          {addRemovePlayersType === "Add"
            ? t("TO_REMOVE_PLAYERS")
            : t("TO_ADD_PLAYERS")}
        </Text>
        <Pressable onPress={onClickAddRemoveToggle} style={{paddingVertical: 15}}>
          <Text variant="mediumText12Primary">{t("CLICK_HERE")}</Text>
        </Pressable>
      </HStack>
    );
  }, [addRemovePlayersType]);

  return (
    <View flex={1} position="relative">
      <HStack my={15} alignItems="center" justifyContent="space-between">
        <Text variant="semiBoldText15Black">
          {addRemovePlayersType === "Add"
            ? t("AVAILABLE_FOR_SELECTION")
            : t("CURRENTLY_PLAYING")}
        </Text>
        {addRemovePlayersType === "Add" && matchData?.canAddPlayers && (
          <SubmitButton
            title={t("ADD_NEW_PLAYER")}
            onPress={() => {
              if (
                totalPlayers + selectedPlayersLength ===
                matchData?.maximumPlayers
              ) {
                setShowMaxPlayersPopup(true);
              } else {
                setShowAddNewPlayersModal(true);
              }
            }}
            prefix={
              <Image
                source={require("../../../assets/icons/add-circle.png")}
                tintColor={newDesignColors.primaryColor}
                height={11}
                width={11}
              />
            }
            type="link"
            pressableStyle={{ alignSelf: "flex-end", marginVertical: 5 }}
          />
        )}
      </HStack>

      <FlatList
        mb={70}
        renderItem={renderItem}
        data={players}
        keyExtractor={(item: unknown) => {
          const player = item as Player;
          return player.id.toString();
        }}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={renderListFooterComponent}
      />

      <View
        py={16}
        pl={13}
        pr={10}
        left={0}
        right={0}
        bottom={0}
        zIndex={9999}
        position="absolute"
        bg={newDesignColors.white}
      >
        <HStack alignItems="center" justifyContent="space-between">
          <View>
            <Text variant="semiBoldText10DotColor">{teamName}</Text>
            <HStack alignItems="center">
              <Text variant="semiBoldText13Primary">{`${totalPlayers} `}</Text>
              <Text variant="semiBoldText10DotColor">{`${t(
                "ACTIVE_PLAYER"
              )}`}</Text>
            </HStack>
          </View>
          <CustomButton
            disabled={
              addRemovePlayersType === "Add"
                ? totalPlayers >= matchData?.maximumPlayers
                : selectedPlayersLength <= 0
            }
            onPress={() => {
              if (addRemovePlayersType === "Add") onClickAddPlayers();
              else onClickRemovePlayers();
            }}
            title={`${
              addRemovePlayersType === "Add" ? "Add" : "Remove"
            } (${selectedPlayersLength}) player(s)`}
            pressableStyle={{ padding: 10, zIndex: 9999 }}
          />
        </HStack>
      </View>

      {showMaxPlayersPopup && (
        <ModalComponent
          showFooterDivider={true}
          showHeaderDivider={true}
          headerTitle={t("MAX_PLAYERS")}
          disableCancelButton={true}
          rightButtonTitle={t("CONTINUE")}
          contentStyle={{ width: "90%" }}
          showModal={showMaxPlayersPopup}
          bodyStyle={{ marginHorizontal: 6 }}
          rightButtonVariant="mediumText14White"
          onClose={() => setShowMaxPlayersPopup(false)}
          onClickOk={() => setShowMaxPlayersPopup(false)}
        >
          <Text variant="mediumText15DotColor" lineHeight={27}>
            {t("ALREADY_SELECTED_MAX_PLAYERS")}
          </Text>
        </ModalComponent>
      )}

      {showAddNewPlayersModal && (
        <AddNewPlayersComponent
          addNewPlayer={addNewPlayer}
          showAddNewPlayersModal={showAddNewPlayersModal}
          setShowAddNewPlayersModal={setShowAddNewPlayersModal}
        />
      )}
    </View>
  );
};
