import { HStack, Image, Pressable, Text } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, { useEffect, useState } from "react";
import { Dimensions } from "react-native";
import { useSelector } from "react-redux";
import AddDropDown from "../../assets/svgs/arrow_drop_down.svg";
import { IdValue } from "../interfaces/ScoringInterface";
import { AppStackParamList } from "../routes/AppStack";
import { getLiveMatchDetails, getPrevBowlerData } from "../store/selector";
import { setAddRemoveType } from "../store/slices/actionsSlice";
import { dispatch } from "../store/store";
import { newDesignColors } from "../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import {
  ALL_OVERS,
  CURRENT_OVER,
  REPLACE_BOWLER,
  REPLACE_PREV_BOWLER,
  SELECT_BOWLER,
} from "../utils/strings";
import { HtmlEntitiesText } from "./HtmlEntitiesText";
import ModalComponent, { ModalComponentProps } from "./ModalComponent";
import { Radio } from "./Radio";
import { SelectModalComponent } from "./SelectModalComponent";
import {
  glDispatch,
  useGlSelector,
} from "../utils/perf-improvement/gl-redux/gl-redux";

interface SelectPlayerModalProps extends Omit<ModalComponentProps, "children"> {
  data: IdValue[];
  onClickSave: ({
    selectedPlayer,
    overType,
  }: {
    selectedPlayer: IdValue;
    overType: string;
  }) => void;
  playerRole: string;
  title: string;
  currentPlayerName?: string;
}

const windowWidth = Dimensions.get("window").width;

export const SelectPlayerModal = (props: SelectPlayerModalProps) => {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const matchData = useGlSelector(getLiveMatchDetails);

  const {
    data,
    onClose,
    onClickSave,
    playerRole,
    title,
    currentPlayerName,
    ...modalProps
  } = props;

  const [selectedPlayer, setSelectedPlayer] = useState<IdValue>();
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [overType, setOverType] = useState(CURRENT_OVER);

  const overTypes = [
    ...(title === REPLACE_BOWLER
      ? [{ label: CURRENT_OVER, value: CURRENT_OVER }]
      : []),
    { label: ALL_OVERS, value: ALL_OVERS },
  ];

  const prevBowlerDetails = useGlSelector(getPrevBowlerData);

  useEffect(() => {
    if (prevBowlerDetails?.id && title === SELECT_BOWLER) {
      setSelectedPlayer({
        id: String(prevBowlerDetails?.id),
        value: `${prevBowlerDetails?.name} (${matchData?.playersLatestJerseyNumbers?.[prevBowlerDetails?.id]})`,
      });
    } else {
      setSelectedPlayer(data?.[0]);
    }
  }, []);

  const onClickHandleSave = () => {
    if (selectedPlayer) {
      onClickSave({ selectedPlayer, overType });
      onClose?.();
    }
  };

  const onClickSelectPlayer = async (data: IdValue) => {
    setSelectedPlayer(data);
  };

  return (
    <>
      <ModalComponent
        {...modalProps}
        onClose={onClose}
        headerTitle={title}
        onClickOk={onClickHandleSave}
      >
        {currentPlayerName && (
          <HStack
            alignItems="center"
            justifyContent="space-between"
            py={18}
            px={12}
            borderWidth={1}
            borderRadius={15}
            borderColor={newDesignColors.borderColor}
            mb={15}
          >
            <Text variant="mediumTextBlack">
              {playerRole === "Select Batter"
                ? "Current Batter"
                : playerRole === "Select Runner"
                ? "Current Runner"
                : "Current Bowler"}
            </Text>
            {/* <Text variant="mediumTextDotColor">{currentPlayerName}</Text> */}
            <HtmlEntitiesText
              variant="mediumTextDotColor"
              text={currentPlayerName}
            />
          </HStack>
        )}

        <HStack
          alignItems="center"
          justifyContent="space-between"
          py={18}
          px={12}
          borderWidth={1}
          borderRadius={15}
          borderColor={newDesignColors.borderColor}
        >
          <Text variant="mediumTextBlack">{playerRole}</Text>
          <Pressable
            alignItems="center"
            flexDirection="row"
            onPress={() => {
              setIsPlayerModalOpen(true);
            }}
          >
            {/* <Text
              variant="mediumTextDotColor"
              numberOfLines={1}
              maxWidth={windowWidth - 250}
            >
              {selectedPlayer?.value}
            </Text> */}
            <HtmlEntitiesText
              numberOfLines={1}
              text={`${selectedPlayer?.value}`}
              variant="mediumTextDotColor"
              style={{ maxWidth: windowWidth - 250 }}
            />
            <AddDropDown />
          </Pressable>
        </HStack>

        {[REPLACE_BOWLER, REPLACE_PREV_BOWLER]?.includes(title) && (
          <HStack
            mt={20}
            px={10}
            gap={20}
            flexDirection="row"
            justifyContent="space-between"
          >
            {overTypes?.map((type) => (
              <Radio
                label={type.label}
                handlePress={() => setOverType(type?.value)}
                isActive={overType === type?.value}
                key={type?.value}
              />
            ))}
          </HStack>
        )}
        <Pressable
          alignItems="center"
          alignSelf="flex-end"
          pt={20}
          gap={5}
          flexDirection="row"
          onPress={() => {
            onClose?.();
            // navigation.navigate(ADD_PLAYER);
            addActionsBeforeBallSave(ACTION_LOGS.SAVE_ADD_PLAYERS);
            glDispatch(setAddRemoveType("Add"));
            navigation.navigate("add/remove players");
          }}
        >
          <Image
            h={13}
            w={13}
            alt=""
            source={require("../../assets/icons/add-circle.png")}
            tintColor={newDesignColors.primaryColor}
          />
          <Text variant="cardTextPrimary">{t("ADD_PLAYERS")}</Text>
        </Pressable>
      </ModalComponent>

      {isPlayerModalOpen && (
        <SelectModalComponent
          showModal={isPlayerModalOpen}
          onClose={() => setIsPlayerModalOpen(false)}
          onClickCancel={() => setIsPlayerModalOpen(false)}
          onClickOk={(data) => {
            onClickSelectPlayer(data);
            setIsPlayerModalOpen(false);
          }}
          headerTitle={playerRole}
          value={selectedPlayer}
          data={data}
          rightButtonTitle={t("SAVE_CAMEL_CASE")}
          contentStyle={{ width: "70%" }}
        />
      )}
    </>
  );
};
