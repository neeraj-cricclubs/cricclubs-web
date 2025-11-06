import { HStack, Text, useToast, VStack } from "@gluestack-ui/themed";
import { CricketController } from "../../controllers/CricketController";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { AppStackParamList } from "../../routes/AppStack";
import {
  glDispatch,
  useGlSelector,
} from "../../utils/perf-improvement/gl-redux/gl-redux";
import {
  getCurrentInningNumber,
  getSelectedFixtureDetails,
} from "../../store/selector";
import { useCallback, useMemo, useState } from "react";
import { IdValue } from "../../interfaces/ScoringInterface";
import {
  ERROR,
  ON_FIELD_UMPIRE_DECISION,
  REVIEW_FOR,
  REVIEW_TYPE,
  SELECT_EXTRA_TYPE,
  SELECT_REVIEW_TYPE,
  SELECT_WICKET_TYPE,
  THIRD_UMPIRE_DECISION,
} from "../../utils/strings";
import React from "react";
import {
  extrasTypes,
  objectToArrayConverter,
  outOrNotoutOptions,
  reviewForTypes,
  yesOrNoOptions,
} from "./DrsThirdUmpireScreen.helpers";
import { getClientId, wicketTypes } from "../../utils/common";
import { saveDrsReviewThunk } from "../../api/thunks/liveScoringThunk";
import { ShowToast } from "../../components/ShowToast";
import { ConditionalRender } from "../../components/ConditionalRender";
import LoaderComponent from "../../components/LoaderComponent";
import { newDesignColors } from "../../styles/colors";
import { InfoCardDropdown } from "../../components/InfoCardDropdown";
import { InfoModal } from "../../components/InfoModal";
import { SelectModalComponent } from "../../components/SelectModalComponent";
import { CancelButton } from "../../components/CancelButton";
import { SubmitButton } from "../../components/SubmitButton";
import { Radio } from "../../components/Radio";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";

export const DrsThirdUmpireScreen = () => {
  const cricketController = new CricketController();
  const toast = useToast();

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();

  const selectedFixture = useGlSelector(getSelectedFixtureDetails);
  const inningsNumber = useGlSelector(getCurrentInningNumber);

  const [reviewForType, setReviewForType] = useState<string>("Extra");
  const [selectedReviewType, setSelectedReviewType] = useState<IdValue>();
  const [selectedReviewForType, setSelectedReviewForType] = useState<IdValue>();
  const [loading, setLoading] = useState(false);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showTeamsModal, setShowTeamsModal] = useState(false);

  const [decisions, setDecisions] = useState({
    onFieldDecision: "",
    thirdUmpireDecision: "",
  });

  const modalCloseHandler = useCallback(() => {
    setShowModal(false);
  }, []);

  const teamsModalCloseHandler = useCallback(
    () => setShowTeamsModal(false),
    []
  );

  const validationModalCloseHandler = useCallback(
    () => setShowValidationModal(false),
    []
  );

  const fieldsValidator = () => {
    if (
      selectedReviewForType &&
      selectedReviewType &&
      decisions?.onFieldDecision !== "" &&
      decisions?.thirdUmpireDecision !== ""
    ) {
      return true;
    }

    setShowValidationModal(true);
    return false;
  };

  const teamNames = useMemo(
    () => [
      {
        id: "Third Umpire",
        value: THIRD_UMPIRE_DECISION,
      },
      {
        id: selectedFixture?.teamOneName,
        value: `DRS-${selectedFixture?.teamOneName}`,
      },
      {
        id: selectedFixture?.teamTwoName,
        value: `DRS-${selectedFixture?.teamTwoName}`,
      },
    ],
    [selectedFixture]
  );

  const renderYesOrNoOptions = useCallback(
    (type: "onFieldDecision" | "thirdUmpireDecision") => (
      <HStack gap={10}>
        {yesOrNoOptions?.map((item) => (
          <Radio
            label={item?.value}
            isActive={decisions[type] === item?.value}
            handlePress={() =>
              setDecisions((prev) => ({ ...prev, [type]: item?.value }))
            }
          />
        ))}
      </HStack>
    ),
    [decisions]
  );

  const renderOutOrNotoutOptions = useCallback(
    (type: "onFieldDecision" | "thirdUmpireDecision") => (
      <HStack gap={10}>
        {outOrNotoutOptions?.map((item) => (
          <Radio
            label={item?.value}
            isActive={decisions[type] === item?.value}
            handlePress={() =>
              setDecisions((prev) => ({ ...prev, [type]: item?.value }))
            }
          />
        ))}
      </HStack>
    ),
    [decisions]
  );

  const onSaveHandler = async () => {
    if (fieldsValidator()) {
      addActionsBeforeBallSave(ACTION_LOGS.CLICKED_ON_DRS_REVIEW_SAVE);
      const clientId = getClientId({ matchId: selectedFixture?.matchId });
      setLoading(true);
      await cricketController.createBall({
        ballType: "No Count Ball",
        comment: `<b>${selectedReviewType?.id} took DRS for ${reviewForType} - ${selectedReviewForType?.value} | On-field: ${decisions?.onFieldDecision} | Third Umpire: ${decisions?.thirdUmpireDecision}</b>`,
        ballRequestFrom: "drsUmpireReview",
        runs: 0,
        clientId,
        drsLastBall: async (isDrs) => {
          if (isDrs) {
            ShowToast({
              title: "A review has already been recorded for this ball.",
              toast,
              variant: "Error",
            });
          } else {
            const response = await glDispatch(
              saveDrsReviewThunk({
                clubId: selectedFixture?.clubId,
                data: {
                  matchID: selectedFixture?.matchId,
                  ballClientId: clientId,
                  inningNum: inningsNumber,
                  onFieldDecision: decisions?.onFieldDecision,
                  thirdUmpireDecision: decisions?.thirdUmpireDecision,
                  reviewBy: selectedReviewType?.id ?? ("" as string),
                  reviewType: reviewForType,
                  [reviewForType === "Extra" ? "extraType" : "wicketType"]:
                    selectedReviewForType?.value,
                },
              })
            );

            if (response?.responseState) {
              navigation.goBack();
            }
          }
          setLoading(false);
        },
      });
    }
  };

  return (
    <ConditionalRender
      condition={loading}
      ifTrue={<LoaderComponent />}
      ifFalse={
        <VStack bg={newDesignColors.backgroundColor} px={13} py={10}>
          <VStack
            bg={newDesignColors.white}
            borderWidth={1}
            borderColor={newDesignColors.borderColor}
            borderRadius={8}
            px={13}
            py={10}
            gap={15}
          >
            <VStack gap={5}>
              <Text variant="semiBoldText12Black">{REVIEW_TYPE}</Text>
              <InfoCardDropdown
                title={SELECT_REVIEW_TYPE}
                style={{ width: "60%" }}
                onPress={() => setShowTeamsModal(true)}
                value={selectedReviewType?.value as any}
                required
              />
            </VStack>

            <VStack gap={5}>
              <Text variant="semiBoldText12Black">{REVIEW_FOR}</Text>
              <HStack gap={20}>
                {reviewForTypes?.map((item) => (
                  <Radio
                    label={item}
                    handlePress={() => {
                      setSelectedReviewForType();
                      setReviewForType(item);
                      setDecisions({
                        onFieldDecision: "",
                        thirdUmpireDecision: "",
                      });
                    }}
                    isActive={reviewForType === item}
                  />
                ))}
              </HStack>
              <InfoCardDropdown
                title={
                  reviewForType === "Extra"
                    ? SELECT_EXTRA_TYPE
                    : SELECT_WICKET_TYPE
                }
                style={{ width: "60%" }}
                onPress={() => setShowModal(true)}
                required
                value={selectedReviewForType?.value as any}
              />
            </VStack>

            <InfoModal
              showModal={showValidationModal}
              onClickOk={validationModalCloseHandler}
              onClickCancel={validationModalCloseHandler}
              onClose={validationModalCloseHandler}
              description={
                "Please fill in all required fields before proceeding."
              }
              rightButtonTitle="Ok"
              headerTitle={ERROR}
            />

            <SelectModalComponent
              data={objectToArrayConverter(
                reviewForType === "Extra" ? extrasTypes : wicketTypes
              )}
              showModal={showModal}
              onClickCancel={modalCloseHandler}
              onClose={modalCloseHandler}
              headerTitle={reviewForType === "Extra" ? "Extras" : "Wickets"}
              onClickOk={setSelectedReviewForType}
              value={selectedReviewForType}
            />

            <SelectModalComponent
              data={teamNames}
              showModal={showTeamsModal}
              onClickCancel={teamsModalCloseHandler}
              onClose={teamsModalCloseHandler}
              headerTitle={REVIEW_TYPE}
              onClickOk={setSelectedReviewType}
              value={selectedReviewType}
            />

            <HStack alignItems="center" justifyContent="space-between">
              <Text variant="semiBoldText12Black">
                {ON_FIELD_UMPIRE_DECISION}
              </Text>
              <ConditionalRender
                condition={reviewForType === "Extra"}
                ifTrue={renderYesOrNoOptions("onFieldDecision")}
                ifFalse={renderOutOrNotoutOptions("onFieldDecision")}
              />
            </HStack>

            <HStack alignItems="center" justifyContent="space-between">
              <Text variant="semiBoldText12Black">{THIRD_UMPIRE_DECISION}</Text>
              <ConditionalRender
                condition={reviewForType === "Extra"}
                ifTrue={renderYesOrNoOptions("thirdUmpireDecision")}
                ifFalse={renderOutOrNotoutOptions("thirdUmpireDecision")}
              />
            </HStack>

            <HStack
              justifyContent="center"
              gap={15}
              alignItems="center"
              mt={10}
            >
              <CancelButton
                onPress={() => {
                  addActionsBeforeBallSave(
                    ACTION_LOGS.CLICKED_ON_DRS_REVIEW_CANCEL
                  );
                  navigation.goBack();
                }}
                pressableStyle={{
                  width: "50%",
                }}
              />
              <SubmitButton
                onPress={onSaveHandler}
                pressableStyle={{ width: "50%" }}
              />
            </HStack>
          </VStack>
        </VStack>
      }
    />
  );
};
