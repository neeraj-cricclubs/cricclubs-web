import { Pressable, Text } from "@gluestack-ui/themed";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { unwrapResult } from "@reduxjs/toolkit";
import { t } from "i18next";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { getLiveMatchInfoThunk } from "../../../api/thunks/continueScoringThunk";
import { saveLiveMatchInfoThunk } from "../../../api/thunks/TossThunk";
import { IdValue } from "../../../interfaces/ScoringInterface";
import { AppStackParamList } from "../../../routes/AppStack";
import {
  getIsConnected,
  getIsSuperOverClicked,
  getLiveMatchDetails,
  getSelectedFixtureDetails,
} from "../../../store/selector";
import {
  setIsSuperOverClicked,
  setIsSuperOverClickedAgain,
} from "../../../store/slices/continueScoringSlice";
import { dispatch } from "../../../store/store";
import { colors } from "../../../styles/colors";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../../utils/actionsBeforeBallUtils";
import { customEvent } from "../../../utils/analytics/analytics";
import { liveScoringComplete } from "../../../utils/analytics/analyticsEvents";
import { excuteFunction } from "../../../utils/cricketUtils";
import { PLAYER_OF_THE_MATCH_V1, SPLIT_POINTS } from "../../../utils/strings";
import { SelectModalComponent } from "../../SelectModalComponent";
import { glDispatch, glUnwrapResult, useGlSelector } from "../../../utils/perf-improvement/gl-redux/gl-redux";

export const EndMatchPanel = ({
  setIsLoading,
  onClickEndMatch,
}: {
  setIsLoading?: (loading: boolean) => void;
  onClickEndMatch?: () => void;
}) => {
  const isSuperOverClicked = useGlSelector(getIsSuperOverClicked);
  const selectedClubData = useGlSelector(getSelectedFixtureDetails);
  const matchData = useGlSelector(getLiveMatchDetails);
  const [selectedTeam, setSelectedTeam] = useState<IdValue | undefined>(
    undefined
  );

  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const isConnected = useSelector(getIsConnected);

  const [isSelctWinnerModalOpen, setIsSelectWinnerModalOpen] = useState(false);

  const onClickSelectWinner = async (data: IdValue) => {
    setIsSelectWinnerModalOpen(false);

    addActionsBeforeBallSave(
      ACTION_LOGS.END_MATCH_WINNER(String(data?.id ?? ""))
    );

    excuteFunction({
      callback: async () => {
        setIsLoading?.(true);

        glDispatch(setIsSuperOverClicked(false));
        glDispatch(setIsSuperOverClickedAgain(false));

        const [response, _] = await Promise.all([
          await glUnwrapResult(
            await glDispatch(
              saveLiveMatchInfoThunk({
                clubId: selectedClubData?.clubId ?? 0,
                matchId: selectedClubData?.matchId ?? 0,
                data: {
                  abandoneType: isSuperOverClicked ? "superover" : "",
                  isComplete: 1,
                  matchID: selectedClubData?.matchId,
                  winner: Number(data?.id),
                },
              })
            )
          ),

          await glDispatch(
            getLiveMatchInfoThunk({
              clubId: selectedClubData?.clubId ?? 0,
              matchId: selectedClubData?.matchId ?? 0,
            })
          ),
        ]);

        setIsLoading?.(false);

        if (response?.responseState) {
          navigation.navigate(PLAYER_OF_THE_MATCH_V1);
        }
      },
    });
  };

  return (
    <>
      <Pressable
        alignItems="center"
        justifyContent="center"
        borderRightWidth={1}
        flex={1}
        borderColor={colors.borderColor1}
        onPress={() => {
          addActionsBeforeBallSave(ACTION_LOGS.END_MATCH_ACTION);
          customEvent({
            event: "live_scoring_complete",
            payload: {
              ...liveScoringComplete,
            },
          });
          if (isSuperOverClicked) {
            setIsSelectWinnerModalOpen(true);
          } else {
            onClickEndMatch?.();
          }
        }}
      >
        <Text variant="cardText">{t("END_MATCH")}</Text>
      </Pressable>
      {isSelctWinnerModalOpen && (
        <SelectModalComponent
          showModal={isSelctWinnerModalOpen}
          headerTitle={t("SELECT_WINNER")}
          onClose={() => {}}
          onClickCancel={() => {
            setIsSelectWinnerModalOpen(false);
          }}
          modalStyle={{ width: "70%" }}
          onClickOk={onClickSelectWinner}
          data={[
            {
              id: matchData?.teamOne ?? "",
              value: matchData?.teamOneName ?? "",
            },
            {
              id: matchData?.teamTwo ?? "",
              value: matchData?.teamTwoName ?? "",
            },
            { id: 0, value: SPLIT_POINTS },
          ]}
          value={selectedTeam}
        />
      )}
    </>
  );
};
