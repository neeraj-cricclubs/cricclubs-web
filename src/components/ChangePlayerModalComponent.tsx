import { t } from "i18next";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { IdValue } from "../interfaces/ScoringInterface";
import {
  getBattingTeamPlayers,
  getBowlingTeamPlayers,
} from "../store/selector";
import { convertObjectToArray } from "../utils/common";
import {
  ALL_OVERS,
  CURRENT_BALL,
  CURRENT_OVER,
  SELECT_BATTER,
  SELECT_BOWLER,
  SELECT_RUNNER,
} from "../utils/strings";
import ModalComponent from "./ModalComponent";
import { VoidFunction } from "./ModalWithRadioButton";
import { Radio } from "./Radio";
import { SelectComponent } from "./SelectComponent";

interface ChangePlayerModalComponentProps {
  value: number;
  showModal: boolean;
  onClose: VoidFunction;
  playerRole: string;
  onClickSave: ({
    selectedPlayer,
    isAllBallsSelected,
    selectedBowlerType,
  }: {
    selectedPlayer: IdValue;
    isAllBallsSelected?: boolean;
    selectedBowlerType?: string;
  }) => void;
}

const bowlerData = [
  { label: CURRENT_BALL, value: CURRENT_BALL },
  { label: CURRENT_OVER, value: CURRENT_OVER },
  { label: ALL_OVERS, value: ALL_OVERS },
];

export const ChangePlayerModalComponent = ({
  value,
  showModal,
  onClose,
  playerRole,
  onClickSave,
}: ChangePlayerModalComponentProps) => {
  const bowlingTeamPlayers = useSelector(getBowlingTeamPlayers);
  const battingTeamPlayers = useSelector(getBattingTeamPlayers);
  const [isAllBallsSelected, setIsAllBallsSelected] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<IdValue>({
    id: `${value}`,
    value:
      playerRole === SELECT_BOWLER
        ? bowlingTeamPlayers?.[value]
        : battingTeamPlayers?.[value],
  });
  const [selectedBowlerType, setSelectedBowlerType] =
    useState<string>(CURRENT_BALL);

  return (
    showModal && (
      <ModalComponent
        showModal={showModal}
        headerTitle={playerRole}
        showFooterDivider={true}
        contentStyle={{ width: "70%" }}
        rightButtonTitle={t("SAVE_CAMEL_CASE")}
        onClose={() => {
          onClose();
        }}
        onClickCancel={() => {
          onClose();
        }}
        onClickOk={() => {
          if (playerRole == SELECT_BOWLER) {
            onClickSave({
              selectedPlayer,
              selectedBowlerType,
            });
          } else {
            onClickSave({ selectedPlayer, isAllBallsSelected });
          }
          onClose();
        }}
      >
        <SelectComponent
          open={isModalOpen}
          title={playerRole}
          value={selectedPlayer}
          onClose={setIsModalOpen}
          onClickSelectedValue={setSelectedPlayer}
          data={
            playerRole === SELECT_BOWLER
              ? convertObjectToArray(bowlingTeamPlayers)
              : convertObjectToArray(battingTeamPlayers)
          }
        />

        {[SELECT_BATTER, SELECT_RUNNER].includes(playerRole) && (
          <Radio
            label={t("ALL_BALLS")}
            isActive={isAllBallsSelected}
            handlePress={() => {
              setIsAllBallsSelected(true);
            }}
          />
        )}

        {playerRole == SELECT_BOWLER &&
          bowlerData?.map((type) => (
            <Radio
              key={type.value}
              label={type.label}
              isActive={selectedBowlerType === type.value}
              handlePress={() => {
                setSelectedBowlerType(type.value);
              }}
            />
          ))}
      </ModalComponent>
    )
  );
};
