import {
  FlatList,
  HStack,
  Image,
  Pressable,
  Text,
  View,
} from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getPlayersBattiongPositions } from "../../store/selector";
import { setPlayersBattingPositions } from "../../store/slices/createMatchSlice";
import { dispatch } from "../../store/store";
import { newDesignColors } from "../../styles/colors";
import { battingPositions } from "../../utils/playerSelectionUtils";
import ModalComponent from "../ModalComponent";
import { Radio } from "../Radio";

interface BattingPositionComponentProps {
  maximumPlayers: number;
  playerId: string | number;
}

export const BattingPositionComponent = ({
  playerId,
  maximumPlayers = 11,
}: BattingPositionComponentProps) => {
  const [showModal, setShowModal] = useState(false);

  const playersBattingPositions = useSelector(getPlayersBattiongPositions);

  const [localBattingPositions, setLocalBattingPositions] = useState<
    | {
        [key: string]: number;
      }
    | undefined
  >();

  useEffect(() => {
    setLocalBattingPositions(playersBattingPositions);
  }, [playersBattingPositions]);

  const renderItem = useCallback(
    ({ item }: { item: { id: number; label: string; value: number } }) => {
      return (
        <Radio
          key={item.id}
          label={item.label}
          labelVariant="mediumText12Black"
          isActive={localBattingPositions?.[playerId] == item?.value}
          labelContainerStyle={{ marginLeft: 13 }}
          radioButtonStyle={{ height: 19, width: 19 }}
          handlePress={() => {
            setLocalBattingPositions((prev) => ({
              ...prev,
              [playerId]: item?.value,
            }));
          }}
        />
      );
    },
    [localBattingPositions]
  );

  return (
    <View gap={2}>
      <Text variant="lightText8Black" textAlign="center">
        {t("BATTING_POSITION")}
      </Text>
      <Pressable onPress={() => setShowModal(true)}>
        <HStack
          px={6}
          py={6}
          borderWidth={1}
          borderRadius={10}
          alignItems="center"
          justifyContent="space-between"
          borderColor={newDesignColors.borderColor}
        >
          <Text variant="semiBoldText11Black">
            {localBattingPositions?.[playerId] ?? "N/A"}
          </Text>
          <Image
            w={14}
            h={14}
            alt=""
            source={require("../../../assets/icons/arrowDropdown.png")}
          />
        </HStack>
      </Pressable>

      {showModal && (
        <ModalComponent
          showModal={showModal}
          showFooterDivider={true}
          headerTitle={t("BATTING_POSITION")}
          onClickCancel={() => {
            setShowModal(false);
          }}
          onClose={() => setShowModal(false)}
          onClickOk={() => {
            setShowModal(false);
            dispatch(setPlayersBattingPositions(localBattingPositions ?? {}));
          }}
          contentStyle={{
            width: "80%",
            maxHeight: "50%",
          }}
        >
          <FlatList
            data={battingPositions(maximumPlayers)}
            renderItem={renderItem}
          />
        </ModalComponent>
      )}
    </View>
  );
};
