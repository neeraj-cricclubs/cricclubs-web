import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Platform } from "react-native";
import { set } from "lodash";
import { getLiveMatchInfoThunk } from "../../api/thunks/continueScoringThunk";
import { CountExtraBallsType } from "../../interfaces/commonInterfaces";
import { MatchData, Meta } from "../../interfaces/ScoringInterface";
import { getSelectedMatchActions, verifyAndSyncBluetoothConnection } from "../../utils/common";
import { getBallsPerOverSeriesType } from "../../utils/cricketUtils";
import {
  getStoredValueForKey,
  storeValueForKey,
} from "../../utils/LocalStorage";
import { ACTIONS_SLICE } from "../../utils/strings";
import { createGlSlice } from "../../utils/perf-improvement/gl-redux/gl-redux";

export interface ActionsData {
  enablePitchMap: boolean;
  enableDirections: boolean;
  enableOnStrikePopup: boolean;
  enableCaptureBallRunup?: boolean;
  enableConnectToScoreboard?: boolean;
  isDeviceConnected?: boolean;
  blutoothAddress?: string;
  blutoothDeviceName?: string;
  blutoothError?: { show: boolean; error: string };
  wideAsGoodBall: boolean;
  noBallAsGoodBall: boolean;
  noballRuns: number;
  wideBallRuns: number;
  ballsPerOver: number;
  maxBallsPerOver?: number;
  ignoreExtrasLastOvers?: number;
  ignoreWidesLastOvers?: number;
  ignoreNoBallsLastOvers?: number;
  ignoreExtrasGoodBallType?: CountExtraBallsType;
}

export type AddRemove = "Add" | "Remove";

interface InitialValues {
  meta: Meta;
  actionsData: ActionsData;
  isEndMatchClicked?: boolean;
  isSecondInningsClicked?: boolean;
  isThirdInningsClicked?: boolean;
  isFourthInningsClicked?: boolean;
  retireBowLerClicked?: boolean;
  showBowlerRunup?: boolean;
  addRemoveType: AddRemove;
}

const initialValues: InitialValues = {
  meta: {
    isLoading: false,
    error: "",
  },
  actionsData: {
    enablePitchMap: false,
    enableDirections: false,
    enableOnStrikePopup: false,
    enableCaptureBallRunup: false,
    enableConnectToScoreboard: false,
    isDeviceConnected: false,
    blutoothAddress: "",
    blutoothDeviceName: "",
    blutoothError: { show: false, error: "" },
    wideAsGoodBall: false,
    noBallAsGoodBall: false,
    noballRuns: 1,
    wideBallRuns: 1,
    ballsPerOver: 6,
    maxBallsPerOver: undefined,
    ignoreExtrasLastOvers: undefined,
    ignoreWidesLastOvers: undefined,
    ignoreNoBallsLastOvers: undefined,
    ignoreExtrasGoodBallType: undefined,
  },
  isEndMatchClicked: false,
  isSecondInningsClicked: false,
  isThirdInningsClicked: false,
  isFourthInningsClicked: false,
  retireBowLerClicked: false,
  showBowlerRunup: true,
  addRemoveType: "Add",
};

export const actionsSlice = createGlSlice({
  name: ACTIONS_SLICE,
  initialState: initialValues,

  reducers: {
    setActionsData: (state, action: PayloadAction<Partial<ActionsData>>) => {
      set(state, "actionsData", { ...state.actionsData, ...action.payload });
    },
    setIsEndMatchClicked: (state, action: PayloadAction<boolean>) => {
      set(state, "isEndMatchClicked", action.payload);
    },
    setIsSecondInningsClicked: (state, action: PayloadAction<boolean>) => {
      set(state, "isSecondInningsClicked", action.payload);
    },
    setIsThirdInningsClicked: (state, action: PayloadAction<boolean>) => {
      set(state, "isThirdInningsClicked", action.payload);
    },
    setIsFourthInningsClicked: (state, action: PayloadAction<boolean>) => {
      set(state, "isFourthInningsClicked", action.payload);
    },
    setRetireBowLerClicked: (state, action: PayloadAction<boolean>) => {
      set(state, "retireBowLerClicked", action.payload);
    },
    setIgnoreExtrasGoodBallType: (
      state,
      action: PayloadAction<CountExtraBallsType>
    ) => {
      state.actionsData.ignoreExtrasGoodBallType = action.payload;
    },
    setAddRemoveType: (state, action: PayloadAction<AddRemove>) => {
      set(state, "addRemoveType", action.payload);
    },
    setNoBallAsGoodBall: (state, action: PayloadAction<boolean>) => {
      set(state, "noBallAsGoodBall", action.payload);
    },
    setWideAsGoodBall: (state, action: PayloadAction<boolean>) => {
      set(state, "wideAsGoodBall", action.payload);
    },
    setShowBowlerRunup: (state, action: PayloadAction<boolean>) => {
      set(state, "showBowlerRunup", action.payload);
    },
    clearActionsSliceData: (state, action) => {
      state = action.payload;
    },
  },
  extraReducers(builder) {
    builder.addCase(
      getLiveMatchInfoThunk.fulfilled,
      (state, action: PayloadAction<{ data: MatchData }>) => {
        const data = action.payload?.data;
        const leagueExtrasInfo = data?.leagueExtrasInfo;

        const storedBowlerRunUpValue = getStoredValueForKey(`captureBallRunup`);
        const storedConnectToScoreboardValue =
          getStoredValueForKey(`connectToScoreboard`);

        let actionsInfo = {};
        if (leagueExtrasInfo?.extrasAsGoodBalls) {
          if (
            leagueExtrasInfo?.wideAsGoodBalls &&
            leagueExtrasInfo?.noBallAsGoodBalls
          ) {
            state.actionsData.ignoreExtrasGoodBallType =
              CountExtraBallsType.Both;
          }

          if (
            !leagueExtrasInfo?.wideAsGoodBalls &&
            !leagueExtrasInfo?.noBallAsGoodBalls
          ) {
            state.actionsData.ignoreExtrasGoodBallType = CountExtraBallsType.No;
          }

          if (
            leagueExtrasInfo?.wideAsGoodBalls &&
            !leagueExtrasInfo?.noBallAsGoodBalls
          ) {
            state.actionsData.ignoreExtrasGoodBallType =
              CountExtraBallsType.Wide;
          }

          if (
            leagueExtrasInfo?.noBallAsGoodBalls &&
            !leagueExtrasInfo?.wideAsGoodBalls
          ) {
            state.actionsData.ignoreExtrasGoodBallType =
              CountExtraBallsType.NoBall;
          }

          actionsInfo = {
            wideAsGoodBall: leagueExtrasInfo?.wideAsGoodBalls,
            noBallAsGoodBall: leagueExtrasInfo?.noBallAsGoodBalls,
            noballRuns: leagueExtrasInfo?.runsForNoBall ?? 1,
            wideBallRuns: leagueExtrasInfo?.runsForWide ?? 1,
            ignoreExtrasLastOvers:
              leagueExtrasInfo?.oversForExtraConfigToBeApplied,
            ignoreWidesLastOvers:
              leagueExtrasInfo?.oversForExtraConfigToBeApplied,
            ignoreNoBallsLastOvers:
              leagueExtrasInfo?.oversForExtraConfigToBeApplied,
            ballsPerOver: getBallsPerOverSeriesType({
              seriesType: data?.seriesType ?? "",
            }),
            enableCaptureBallRunup: JSON.parse(storedBowlerRunUpValue),
            enableConnectToScoreboard: JSON.parse(
              storedConnectToScoreboardValue
            ),
          };

          const localStorageActionsData = getSelectedMatchActions(
            data?.matchId ?? 0
          );

          const ballsPerOver = getBallsPerOverSeriesType({
            seriesType: data?.seriesType ?? "",
          });

          if (Object.keys(localStorageActionsData ?? {})?.length > 0) {
            set(state, "actionsData", {
              ...state.actionsData,
              ...(localStorageActionsData ?? {}),
            });
            
            // Verify Bluetooth connection after loading actions data
            if (Platform.OS === "android") {
              verifyAndSyncBluetoothConnection(data?.matchId ?? 0);
            }
          } else {
            storeValueForKey(
              `${data?.matchId}Actions`,
              JSON.stringify({ ...actionsInfo })
            );

            set(state, "actionsData", {
              ...state.actionsData,
              ...{
                ballsPerOver,
                ...actionsInfo,
              },
            });
            
            // Verify Bluetooth connection after setting initial actions data
            if (Platform.OS === "android") {
              verifyAndSyncBluetoothConnection(data?.matchId ?? 0);
            }
          }
        } else {
          actionsInfo = {
            wideAsGoodBall: undefined,
            noBallAsGoodBall: undefined,
            noballRuns: 1,
            wideBallRuns: 1,
            ignoreExtrasLastOvers: undefined,
            ignoreWidesLastOvers: undefined,
            ignoreNoBallsLastOvers: undefined,
            ballsPerOver: getBallsPerOverSeriesType({
              seriesType: data?.seriesType ?? "",
            }),
            enableCaptureBallRunup: JSON.parse(storedBowlerRunUpValue),
            enableConnectToScoreboard: JSON.parse(
              storedConnectToScoreboardValue
            ),
          };

          set(state, "actionsData", actionsInfo);
          
          // Verify Bluetooth connection after setting actions data
          if (Platform.OS === "android") {
            verifyAndSyncBluetoothConnection(data?.matchId ?? 0);
          }
        }
      }
    );
  },
});

export const {
  setActionsData,
  setAddRemoveType,
  setIsEndMatchClicked,
  setRetireBowLerClicked,
  setIgnoreExtrasGoodBallType,
  setIsThirdInningsClicked,
  setIsSecondInningsClicked,
  setIsFourthInningsClicked,
  setNoBallAsGoodBall,
  setWideAsGoodBall,
  clearActionsSliceData,
  setShowBowlerRunup,
} = actionsSlice.actions;

export default actionsSlice.reducer;
