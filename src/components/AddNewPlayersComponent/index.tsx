import { Text, VStack } from "@gluestack-ui/themed";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { getSelectedFixtureDetails } from "../../store/selector";
import { CLUB_IDS } from "../../utils/constants";
import { FloatingInput } from "../FloatingInput";
import ModalComponent from "../ModalComponent";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";

interface AddNewPlayersComponentProps {
  showAddNewPlayersModal: boolean;
  setShowAddNewPlayersModal: (data: boolean) => void;
  addNewPlayer: (data: AddNewPlayers) => void;
}

export interface AddNewPlayers {
  email?: string;
  lastName: string;
  firstName: string;
  phoneNumber?: string;
  newPlayerId?: number;
  jerseyNumber?: string;
  customPlayerId: string;
}

interface ShowError {
  firstName: boolean;
  lastName: boolean;
  dcbId?: boolean;
}

const newPlayerInitialValues: AddNewPlayers = {
  firstName: "",
  lastName: "",
  jerseyNumber: "",
  email: "",
  phoneNumber: "",
  customPlayerId: "",
  newPlayerId: undefined,
};

const initialShowError: ShowError = {
  firstName: false,
  lastName: false,
  // dcbId: false,
};

export const AddNewPlayersComponent = ({
  addNewPlayer,
  showAddNewPlayersModal,
  setShowAddNewPlayersModal,
}: AddNewPlayersComponentProps) => {
  const { t } = useTranslation();

  const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);

  const hasClubId = useMemo(
    () => CLUB_IDS?.includes(selectedFixtureDetails?.clubId ?? 0),
    [CLUB_IDS, selectedFixtureDetails]
  );

  const [showError, setShowError] = useState<ShowError>(initialShowError);
  const [newPlayerDetails, setNewPlayerDetails] = useState<AddNewPlayers>(
    newPlayerInitialValues
  );

  useEffect(() => {
    if (showAddNewPlayersModal) {
      setShowError({
        firstName: false,
        lastName: false,
        dcbId: false,
      });
    }
  }, [showAddNewPlayersModal, selectedFixtureDetails]);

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
  }, [CLUB_IDS, newPlayerDetails]);

  const handleInputChange = (field: keyof AddNewPlayers, value: string) => {
    setNewPlayerDetails((prev) => ({ ...prev, [field]: value }));
  };

  const onClickOk = useCallback(() => {
    const newPlayerId = Date.now();

    if (validate()) {
      addNewPlayer({ ...newPlayerDetails, newPlayerId });
      setNewPlayerDetails(newPlayerInitialValues);
      setShowAddNewPlayersModal(false);
    }
  }, [addNewPlayer, newPlayerDetails, newPlayerInitialValues]);

  return (
    showAddNewPlayersModal && (
      <ModalComponent
        onClose={() => {
          setShowAddNewPlayersModal(false);
          setNewPlayerDetails(newPlayerInitialValues);
          setShowError(initialShowError);
        }}
        onClickOk={onClickOk}
        onClickCancel={() => {}}
        disableCancelButton
        rightButtonTitle={t("CONTINUE")}
        headerTitle={t("ADD_NEW_PLAYER")}
        headerTitleTextVariant="semiBoldText15Black"
        showModal={showAddNewPlayersModal}
        contentStyle={{ maxHeight: "65%", width: "90%" }}
        rightButtonVariant="semiBoldText11White"
      >
        <VStack mb={13}>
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
            contentStyle={{ marginBottom: 4 }}
          />
          {showError?.firstName && (
            <Text variant="mediumText9Red">Please enter first name</Text>
          )}
        </VStack>
        <VStack mb={13}>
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
            contentStyle={{ marginBottom: 4 }}
          />
          {showError?.lastName && (
            <Text variant="mediumText9Red">Please enter last name</Text>
          )}
        </VStack>
        <FloatingInput
          label={t("JERSEY_NUMBER")}
          showEditIcon={false}
          onChange={(value) => handleInputChange("jerseyNumber", value)}
          value={newPlayerDetails.jerseyNumber ?? ""}
          contentStyle={{ marginBottom: 13 }}
        />
        <FloatingInput
          label={t("EMAIL")}
          showEditIcon={false}
          onChange={(value) => handleInputChange("email", value)}
          value={newPlayerDetails.email ?? ""}
          contentStyle={{ marginBottom: 13 }}
        />
        <FloatingInput
          label={t("PHONE_NUMBER")}
          showEditIcon={false}
          onChange={(value) => handleInputChange("phoneNumber", value)}
          value={newPlayerDetails.phoneNumber ?? ""}
          contentStyle={{ marginBottom: 13 }}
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
              value={String(newPlayerDetails.customPlayerId) ?? ""}
            />
            {showError?.dcbId && (
              <Text variant="mediumText9Red">Please enter DCB ID</Text>
            )}
          </VStack>
        )}
      </ModalComponent>
    )
  );
};
