import {
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  View,
  VStack,
} from "@gluestack-ui/themed";
import React, { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { KeyValue, StringOrNumber } from "../../interfaces/ScoringInterface";
import { ReducerState } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { FormattedData } from "../../utils/playerSelectionUtils";
import {
  AddNewPlayers,
  AddNewPlayersComponent,
} from "../AddNewPlayersComponent";
import CustomButton from "../CustomButton";
import { EmptyDataComponent } from "../EmptyDataComponent";
import ModalComponent from "../ModalComponent";
import { SelectPlayerCardComponent } from "../SelectPlayerCardComponent";
import { SubmitButton } from "../SubmitButton";
import { sortOptions } from "./SelectPlayingEleven.helpers";

interface SelectPlayerProps {
  players: FormattedData;
  playersJerseyNumbers: KeyValue;
  playingEleven: StringOrNumber[];
  addNewPlayer: (data: AddNewPlayers) => void;
  onSelect: (data: StringOrNumber) => void;
  onClickSort: (sortValue: string) => void;
}

// Memoized individual player item component with proper comparison
const PlayerItem = React.memo(
  ({
    item,
    jerseyNumber,
    isSelected,
    isDisabled,
    onSelect,
  }: {
    item: { id: number; value: string };
    jerseyNumber: string | number;
    isSelected: boolean;
    isDisabled: boolean;
    onSelect: (data: StringOrNumber) => void;
  }) => {
    // Use useCallback to create a stable handler for this specific player
    const handleSelect = useCallback(() => {
      onSelect(item.id);
    }, [onSelect, item.id]);

    return (
      <SelectPlayerCardComponent
        name={item?.value}
        playerId={item?.id}
        playerType="batter"
        jerseyNumber={jerseyNumber}
        onSelect={handleSelect}
        isPlayerSelected={isSelected}
        disable={isDisabled}
      />
    );
  }
);

PlayerItem.displayName = "PlayerItem";

export const SelectPlayingEleven = ({
  players,
  onSelect,
  onClickSort,
  addNewPlayer,
  playingEleven,
  playersJerseyNumbers,
}: SelectPlayerProps) => {
  const { t } = useTranslation();

  const matchCreationDetails = useSelector(
    (state: ReducerState) => state.createMatch.matchDetails
  );

  const [isOpen, setIsOpen] = useState(false);
  const [selectedSort, setSelectedSort] = useState(t("ASCENDING_BY_NAMES"));
  const [showAddNewPlayersModal, setShowAddNewPlayersModal] = useState(false);
  const [showMaximumPlayersPopup, setShowMaximumPlayersPopup] = useState(false);

  // Memoize maximum players value
  const maximumPlayers = useMemo(
    () => matchCreationDetails?.maximumPlayers ?? 11,
    [matchCreationDetails?.maximumPlayers]
  );

  // Memoize playing eleven length
  const playingElevenLength = useMemo(
    () => playingEleven?.length || 0,
    [playingEleven?.length]
  );

  // Memoize playing eleven set for O(1) lookups
  const playingElevenSet = useMemo(
    () => new Set(playingEleven),
    [playingEleven]
  );

  // Create a stable onSelect function
  const stableOnSelect = useCallback(
    (playerId: StringOrNumber) => {
      onSelect(playerId);
    },
    [onSelect]
  );

  // Memoize sort options
  const memoizedSortOptions = useMemo(
    () => sortOptions(playingEleven),
    [playingEleven]
  );

  // Enhanced render item with better optimization
  const renderItem = useCallback(
    ({ item }: { item: { id: number; value: string } }) => {
      const isSelected = playingElevenSet.has(item.id);
      const isDisabled = playingElevenLength === maximumPlayers && !isSelected;
      const jerseyNumber = playersJerseyNumbers?.[item?.id];

      return (
        <PlayerItem
          item={item}
          jerseyNumber={jerseyNumber}
          isSelected={isSelected}
          isDisabled={isDisabled}
          onSelect={stableOnSelect}
        />
      );
    },
    [
      playersJerseyNumbers,
      playingElevenSet,
      playingElevenLength,
      maximumPlayers,
      stableOnSelect,
    ]
  );

  // Stable key extractor
  const keyExtractor = useCallback(
    (item: { id: number; value: string }) => item.id.toString(),
    []
  );

  // Memoize add new player handlers
  const handleAddNewPlayer = useCallback(() => {
    if (playingElevenLength === maximumPlayers) {
      setShowMaximumPlayersPopup(true);
    } else {
      setShowAddNewPlayersModal(true);
    }
  }, [playingElevenLength, maximumPlayers]);

  // Memoize sort selection handler
  const handleSortSelection = useCallback(
    (item: string) => {
      setSelectedSort(item);
      onClickSort(item);
      setIsOpen(false);
    },
    [onClickSort]
  );

  return (
    <View px={13} mt={15} flex={1} bg={newDesignColors.white}>
      <HStack
        pt={15}
        pb={10}
        position="relative"
        alignItems="center"
        justifyContent="space-between"
      >
        <Text variant="cardText">{t("SELECT_PLAYERS")}</Text>

        <Pressable onPress={() => setIsOpen(true)}>
          <HStack gap={4} alignItems="center">
            <Text variant="mediumTextBlack">{selectedSort}</Text>
            <Image
              w={19}
              h={16}
              alt=""
              source={require("../../../assets/icons/sortIcon.png")}
            />
          </HStack>
        </Pressable>
      </HStack>

      {players?.length > 0 && matchCreationDetails?.canAddPlayers && (
        <SubmitButton
          title={t("ADD_NEW_PLAYER")}
          onPress={handleAddNewPlayer}
          prefix={
            <Image
              source={require("../../../assets/icons/add-circle.png")}
              alt=""
              tintColor={newDesignColors.primaryColor}
              height={11}
              width={11}
            />
          }
          type="link"
          pressableStyle={{
            alignSelf: "flex-end",
            marginVertical: 5,
            marginBottom: 10,
          }}
        />
      )}

      {players?.length > 0 ? (
        <FlatList
          data={players}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          // Performance optimizations
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={5}
          initialNumToRender={10}
          updateCellsBatchingPeriod={100}
          // Prevent unnecessary re-renders
          extraData={playingElevenSet}
        />
      ) : (
        <VStack flex={1} justifyContent="center" alignItems="center">
          <EmptyDataComponent
            hideImage
            title={t(
              "THE_TEAM_HAS_NO_PLAYERS_START_ADDING_THEM_NOW_TO_BEGIN_THE_MATCH"
            )}
          />
          {matchCreationDetails?.canAddPlayers && (
            <CustomButton
              title={t("ADD_NEW_PLAYER")}
              prefix={
                <Image
                  source={require("../../../assets/icons/addCircleWhite.png")}
                  alt=""
                  height={11}
                  width={11}
                />
              }
              onPress={handleAddNewPlayer}
              pressableStyle={{
                paddingVertical: 5,
              }}
              textStyle={{
                color: newDesignColors.white,
              }}
              textVariant="mediumText12Primary"
            />
          )}
        </VStack>
      )}

      {showAddNewPlayersModal && (
        <AddNewPlayersComponent
          addNewPlayer={addNewPlayer}
          showAddNewPlayersModal={showAddNewPlayersModal}
          setShowAddNewPlayersModal={setShowAddNewPlayersModal}
        />
      )}

      {showMaximumPlayersPopup && (
        <ModalComponent
          showFooterDivider={true}
          showHeaderDivider={true}
          headerTitle={t("MAX_PLAYERS")}
          disableCancelButton={true}
          rightButtonTitle={t("CONTINUE")}
          contentStyle={{ width: "90%" }}
          bodyStyle={{ marginHorizontal: 6 }}
          showModal={showMaximumPlayersPopup}
          rightButtonVariant="semiBoldText11White"
          onClose={() => setShowMaximumPlayersPopup(false)}
          onClickOk={() => setShowMaximumPlayersPopup(false)}
        >
          <Text variant="mediumText15DotColor" lineHeight={27}>
            {t("ALREADY_SELECTED_MAX_PLAYERS")}
          </Text>
        </ModalComponent>
      )}

      {isOpen && (
        <ModalComponent
          showModal={isOpen}
          onClose={() => setIsOpen(false)}
          onClickCancel={() => {}}
          onClickOk={() => {
            setIsOpen(false);
          }}
          hideCloseIcon={true}
          disableFooter={true}
          contentStyle={{
            top: 460,
            right: 20,
            position: "absolute",
            paddingTop: 0,
            paddingBottom: 0,
            width: "60%",
          }}
        >
          {memoizedSortOptions?.map((item, index) => (
            <Pressable
              py={10}
              key={index}
              borderTopWidth={index === 0 ? 0 : 1}
              borderTopColor={newDesignColors.borderColor}
              pb={memoizedSortOptions?.length - 1 === index ? 4 : 10}
              onPress={() => handleSortSelection(item)}
            >
              <Text variant="mediumTextDotColor">{item}</Text>
            </Pressable>
          ))}
        </ModalComponent>
      )}
    </View>
  );
};
