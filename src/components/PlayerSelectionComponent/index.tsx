import { View } from "@gluestack-ui/themed";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { IdValuePair } from "../../interfaces/ScoringInterface";
import { FloatingDropdownModalComponent } from "../DropdownModalComponent";
import ModalComponent from "../ModalComponent";
import { Radio } from "../Radio";

interface CaptainWicketKeeperComponentProps {
  players: IdValuePair[];
  captain: IdValuePair | null;
  onChangeCaptain: (data: IdValuePair | null) => void;
  wicketKeeper: IdValuePair | null;
  onChangeWicketKeeper: (data: IdValuePair | null) => void;
}

export const CaptainWicketKeeperComponent = ({
  players,
  captain,
  wicketKeeper,
  onChangeCaptain,
  onChangeWicketKeeper,
}: CaptainWicketKeeperComponentProps) => {
  const { t } = useTranslation();

  const [isModalOpen, setIsModalOpen] = useState<{
    type: "captain" | "wicketKeeper" | null;
  }>({ type: null });

  const openModal = (type: "captain" | "wicketKeeper") =>
    setIsModalOpen({ type });
  const closeModal = () => setIsModalOpen({ type: null });

  const renderRadioButtons = (
    selectedValue: { id: number; value: string } | null,
    onSelect: (item: { id: number; value: string }) => void
  ) => (
    <View gap={8}>
      {players.map((item) => (
        <Radio
          key={item.id}
          label={item.value}
          labelVariant="mediumTextBlack"
          handlePress={() => {
            onSelect(item);
            closeModal();
          }}
          labelContainerStyle={{ marginLeft: 13 }}
          isActive={selectedValue?.id === item.id}
          radioButtonStyle={{ height: 19, width: 19 }}
        />
      ))}
    </View>
  );

  return (
    <View>
      <FloatingDropdownModalComponent
        title={t("CAPTAIN")}
        value={captain?.value}
        onPress={() => openModal("captain")}
      />
      <FloatingDropdownModalComponent
        title={t("WICKET_KEEPER")}
        value={wicketKeeper?.value}
        onPress={() => openModal("wicketKeeper")}
        containerStyle={{ marginTop: 9 }}
      />

      {isModalOpen.type && (
        <ModalComponent
          headerTitle={
            isModalOpen.type === "captain" ? t("CAPTAIN") : t("WICKET_KEEPER")
          }
          showModal={!!isModalOpen.type}
          rightButtonTitle={t("SAVE_CAMEL_CASE")}
          contentStyle={{
            maxHeight: "50%",
            width: "80%",
          }}
          onClose={closeModal}
          onClickCancel={closeModal}
          // onClickOk={() => {
          //   if (isModalOpen.type === "captain") onChangeCaptain(captain);
          //   else onChangeWicketKeeper(wicketKeeper);
          //   closeModal();
          // }}
          disableFooter={true}
        >
          {isModalOpen.type === "captain"
            ? renderRadioButtons(captain, onChangeCaptain)
            : renderRadioButtons(wicketKeeper, onChangeWicketKeeper)}
        </ModalComponent>
      )}
    </View>
  );
};
