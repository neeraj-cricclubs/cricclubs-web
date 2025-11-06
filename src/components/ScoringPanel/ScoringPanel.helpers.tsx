import React from "react";
import { useSelector } from "react-redux";
import { ScoreCardController } from "../../controllers/ScoreCardController";
import { getLiveMatchDetails } from "../../store/selector";
import { setSelectedchatItem } from "../../store/slices/chatSlice";
import { setSelectedMatch } from "../../store/slices/myMatchesSlice";
import { dispatch, ReducerState } from "../../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../../utils/actionsBeforeBallUtils";
import { CCSupportUser } from "../../utils/constants";
import {
  ADD_COMMENT,
  BATTER,
  BOWLER,
  COMMENT,
  EDIT,
  RUNNER,
  SCORE_CARD,
  SCORE_CARD_SCREEN,
  SELECT_BATTER,
  SELECT_BOWLER,
  SELECT_RUNNER,
  SETTINGS,
  SUPPORT,
} from "../../utils/strings";
import { UndoButton } from "../UndoButton";
import { WicketsButton } from "../WicketsButton";
import { BallTypesProps, BottomTabsProps } from "./ScoringPanel.interfaces";
import { useGlSelector } from "../../utils/perf-improvement/gl-redux/gl-redux";

export const ballTypes = (): BallTypesProps[] => [
  {
    label: "0",
    subLabel: "Dot",
    ballObject: {
      ballType: "Good Ball",
      runs: 0,
      isFour: false,
      isSix: false,
    },
  },
  {
    label: "1",
    subLabel: "Single",
    ballObject: {
      ballType: "Good Ball",
      runs: 1,
      isFour: false,
      isSix: false,
    },
  },
  {
    label: "2",
    subLabel: "Double",
    ballObject: {
      ballType: "Good Ball",
      runs: 2,
      isFour: false,
      isSix: false,
    },
  },
  {
    label: "",
    render: <UndoButton />,
  },
  {
    label: "3",
    subLabel: "Triple",
    ballObject: {
      ballType: "Good Ball",
      runs: 3,
      isFour: false,
      isSix: false,
    },
  },
  {
    label: "4",
    subLabel: "Four",
    ballObject: {
      ballType: "Good Ball",
      runs: 4,
      isFour: true,
      isSix: false,
    },
  },
  {
    label: "6",
    subLabel: "Six",
    ballObject: {
      ballType: "Good Ball",
      runs: 6,
      isFour: false,
      isSix: true,
    },
  },
  {
    label: "",
    render: <WicketsButton />,
  },
];

export const bottomTabs = ({
  navigation,
}: {
  navigation: any;
}): BottomTabsProps[] => {
  const selectedFixture = useGlSelector(
    (state: ReducerState) => state.continueScoring.selectedFixture
  );

  const matchData = useGlSelector(getLiveMatchDetails);

  const scoreCardController = new ScoreCardController();

  return [
    {
      label: COMMENT,
      image: require("../../../assets/icons/comment_icon.png"),
      onPress: () => {
        addActionsBeforeBallSave(ACTION_LOGS.COMMENT_BUTTON);
        navigation.navigate(ADD_COMMENT);
      },
    },
    {
      label: SCORE_CARD,
      image: require("../../../assets/icons/paste.png"),
      onPress: () => {
        if (selectedFixture) {
          // dispatch(clearScorecardData({}));

          dispatch(setSelectedMatch({ ...selectedFixture, ...matchData }));
          navigation.navigate(SCORE_CARD_SCREEN, {
            enableShare: true,
            showReload: true,
            onPressRefresh: () => {
              scoreCardController.refreshScorecard();
            },
          });
        }
      },
    },
    {
      label: EDIT,
      image: require("../../../assets/icons/doc_icon.png"),
      onPress: () => {
        addActionsBeforeBallSave(ACTION_LOGS.EDIT_BALLS_OPENED);
        navigation.navigate("EditBallsScreenV1");
      },
    },
    {
      label: SETTINGS,
      image: require("../../../assets/icons/setting_icon.png"),
      onPress: () => {
        addActionsBeforeBallSave(ACTION_LOGS.SETTINGS_SCREEN);
        navigation?.navigate("Actions");
      },
    },
    {
      label: SUPPORT,
      image: require("../../../assets/icons/support_icon.png"),
      onPress: () => {
        addActionsBeforeBallSave(ACTION_LOGS.SUPPORT_BUTTON);
        dispatch(setSelectedchatItem(CCSupportUser));
        navigation?.navigate("ConversationScreen");
        // navigation.navigate(CHAT_SCREEN);
      },
    },
  ];
};

export const getPlayerRole = (type: string) => {
  if (type === SELECT_BATTER) return BATTER;
  else if (type === SELECT_RUNNER) return RUNNER;
  else if (type === SELECT_BOWLER) return BOWLER;
};
