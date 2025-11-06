import { VStack } from "@gluestack-ui/themed";
import { t } from "i18next";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { IdValue } from "../interfaces/ScoringInterface";
import { getActionsData, getLiveMatchDetails } from "../store/selector";
import { InfoCardDropdown } from "./InfoCardDropdown";
import ModalComponent from "./ModalComponent";
import { VoidFunction } from "./ModalWithRadioButton";
import { SelectModalComponent } from "./SelectModalComponent";
import { useGlSelector } from "../utils/perf-improvement/gl-redux/gl-redux";

interface LostOversModalProps {
  value: IdValue | undefined;
  showModal: boolean;
  onClose: VoidFunction;
  onClickOk: ({ overs, balls }: { overs: IdValue; balls: IdValue }) => void;
  inningsNumber: number;
}

const LostOversModal = ({
  showModal,
  onClose,
  onClickOk,
  value,
  inningsNumber,
}: LostOversModalProps) => {
  const res = value?.value?.toString().split(".");

  const overs = { id: res?.[0], value: res?.[0] };
  const balls = { id: res?.[1] ?? 0, value: res?.[1] ?? 0 };

  const matchData = useGlSelector(getLiveMatchDetails);
  const [selectedOvers, setSelectedOvers] = useState<IdValue>(overs);
  const [selectedBalls, setSelectedBalls] = useState<IdValue>(balls);
  const [showOversModal, setShowOversModal] = useState(false);
  const [showBallsModal, setShowBallsModal] = useState(false);

  const ballsPerOver = useGlSelector(getActionsData)?.ballsPerOver ?? 6;

  const onClickSaveDlInterruptions = () => {
    onClickOk({ overs: selectedOvers, balls: selectedBalls });
    onClose();
  };

  const isButtonDisabled = () => {
    const overs = Number(selectedOvers?.value);
    const balls = Number(selectedBalls?.value);

    return !(overs > 0 || (overs === 0 && balls > 0));
  };

  return (
    <>
      <ModalComponent
        onClose={onClose}
        showModal={showModal}
        onClickCancel={onClose}
        showFooterDivider={true}
        headerTitle={t("LOST_OVER_BALLS")}
        onClickOk={onClickSaveDlInterruptions}
        submitButtonProps={{ disabled: isButtonDisabled() }}
        contentStyle={{ width: "80%" }}
      >
        <VStack gap={10} mb={10}>
          <InfoCardDropdown
            title={t("SELECT_LOST_OVERS")}
            value={selectedOvers?.value}
            onPress={() => {
              setShowOversModal(true);
            }}
          />
          {inningsNumber > 1 && (
            <InfoCardDropdown
              title={t("SELECT_LOST_BALLS")}
              value={selectedBalls?.value}
              onPress={() => {
                setShowBallsModal(true);
              }}
            />
          )}
        </VStack>
      </ModalComponent>
      {showOversModal && (
        <SelectModalComponent
          showModal={showOversModal}
          onClose={() => setShowOversModal(false)}
          onClickCancel={() => {
            setShowOversModal(false);
          }}
          onClickOk={(data) => {
            setSelectedOvers(data);
          }}
          headerTitle={t("SELECT_LOST_OVERS")}
          value={selectedOvers}
          data={Array.from(
            { length: Number(matchData?.overs) + 1 },
            (_, index) => ({
              id: `${index}`,
              value: `${index}`,
            })
          )}
          contentStyle={{ width: "70%", height: "54%" }}
        />
      )}

      {showBallsModal && (
        <SelectModalComponent
          showModal={showBallsModal}
          onClose={() => setShowBallsModal(false)}
          onClickCancel={() => {
            setShowBallsModal(false);
          }}
          onClickOk={(data) => {
            setSelectedBalls(data);
          }}
          headerTitle={t("SELECT_LOST_BALLS")}
          value={selectedBalls}
          data={Array.from(
            { length: Number(ballsPerOver) + 1 },
            (_, index) => ({
              id: `${index}`,
              value: `${index}`,
            })
          )}
          contentStyle={{ width: "70%" }}
        />
      )}
    </>
  );
};

export default LostOversModal;
