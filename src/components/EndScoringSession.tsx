import { NavigationProp, useNavigation } from "@react-navigation/native";
import { t } from "i18next";
import React, {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { getLiveMatchInfoThunk } from "../api/thunks/continueScoringThunk";
import { saveLiveMatchInfoThunk } from "../api/thunks/TossThunk";
import { IdValue, MatchData } from "../interfaces/ScoringInterface";
import { AppStackParamList } from "../routes/AppStack";
import { getClubDetails, getSelectedFixtureDetails } from "../store/selector";
import { dispatch } from "../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import { ConditionalRender } from "./ConditionalRender";
import { SelectModalComponent } from "./SelectModalComponent";
import {
  glDispatch,
  useGlSelector,
} from "../utils/perf-improvement/gl-redux/gl-redux";

interface EndScoringSessionProps {
  setIsLoaded: (data: boolean) => void;
  matchData: MatchData;
}

const EndScoringSession = forwardRef(
  ({ setIsLoaded, matchData }: EndScoringSessionProps, ref) => {
    const navigation = useNavigation<NavigationProp<AppStackParamList>>();
    const selectedLeague = useGlSelector(getClubDetails);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [status, setStatus] = useState<IdValue>({
      id: matchData?.status,
      value: matchData?.status,
    });

    const selectedFixtureDetails = useGlSelector(getSelectedFixtureDetails);

    const statusData: IdValue[] = useMemo(
      () =>
        matchData?.seriesType === "Test"
          ? [
              { id: "Stumps", value: "Stumps" },
              { id: "Lunch", value: "Lunch" },
              { id: "Drinks", value: "Drinks" },
              { id: "Tea", value: "Tea" },
              { id: "Delayed", value: "Delayed" },
            ]
          : [
              { id: "Drinks", value: "Drinks" },
              { id: "Delayed", value: "Delayed" },
            ],
      [matchData?.seriesType]
    );

    useImperativeHandle(
      ref,
      () => {
        return {
          openModal: () => {
            setIsModalOpen(true);
          },
        };
      },
      []
    );

    const onClickSave = async (data: IdValue) => {
      setIsLoaded(true);

      setStatus(data);
      addActionsBeforeBallSave(ACTION_LOGS.SAVE_END_SCORING_SESSION);

      if (selectedFixtureDetails) {
        await Promise.all([
          await glDispatch(
            saveLiveMatchInfoThunk({
              clubId: selectedFixtureDetails?.clubId,
              matchId: selectedFixtureDetails?.matchId,
              data: {
                matchID: selectedFixtureDetails?.matchId,
                status: String(data?.value),
              },
            })
          ),
          await glDispatch(
            getLiveMatchInfoThunk({
              clubId: selectedFixtureDetails?.clubId,
              matchId: selectedFixtureDetails?.matchId,
            })
          ),
        ]);
      }

      selectedLeague &&
        navigation.navigate("liveScoringScreen", {
          selectedLeague,
          type: "scoring",
        });

      setIsLoaded(false);
    };

    return (
      <ConditionalRender
        condition={isModalOpen}
        ifTrue={
          <SelectModalComponent
            showModal={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onClickOk={onClickSave}
            onClickCancel={() =>
              addActionsBeforeBallSave(ACTION_LOGS.CANCEL_END_SCORING_SESSION)
            }
            data={statusData}
            value={status}
            headerTitle={t("MATCH_STATUS")}
            rightButtonTitle={t("SAVE")}
          />
        }
        ifFalse={<></>}
      />
    );
  }
);

export default EndScoringSession;
