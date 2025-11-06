import _ from "lodash";
import { Platform } from "react-native";
import RNFS from "react-native-fs";
import {
  deleteBallThunk,
  dlTargetInning1Thunk,
  getLiveMatchInfoThunk,
  getPlayerStatsThunk,
  saveBallsThunk,
} from "../api/thunks/continueScoringThunk";
import {
  BallObject,
  Batsman,
  Bowler,
  PlayersBattingOrder,
} from "../interfaces/ScoringInterface";
import {
  setIsFourthInningsClicked,
  setIsSecondInningsClicked,
  setIsThirdInningsClicked,
  setShowBowlerRunup,
} from "../store/slices/actionsSlice";
import { setBluetoothError } from "../store/slices/blutoothErrorSlice";
import {
  BallsData,
  clearActionsBeforeBall,
  setAllInningsData,
  setBallsData,
  setBattingStrike,
  setBattingTeamName,
  setBattingTeamPlayers,
  setBowler,
  setBowlingTeamName,
  setBowlingTeamPlayers,
  setCurrentInningsBalls,
  setCurrentInningsNumber,
  setCurrentInningsScore,
  setCurrentRunningOver,
  setCurrentRunningOverAllBalls,
  setCurrentRunningOverNumber,
  setIsBowlerRetired,
  setIsContinueFirstInnings,
  setIsContinueSecondInnings,
  setIsLocalDataStored,
  setIsPlusOneBallClicked,
  setIsSuperOverClicked,
  setIsSuperOverClickedAgain,
  setNonStriker,
  setOutPlayersList,
  setPlayersBattingOrder,
  setPrevBowler,
  setShowInnings3Under,
  setShowInnings4Under,
  setStriker,
  setupdatedBallsInServerClientIds,
} from "../store/slices/continueScoringSlice";
import store, { dispatch } from "../store/store";
import {
  ACTION_LOGS,
  addActionsBeforeBallSave,
} from "../utils/actionsBeforeBallUtils";
import {
  clearBluetoothData,
  getClientId,
  isItemPresentInObject,
  threadSleep,
} from "../utils/common";
import { inningsKeyObj } from "../utils/constants";
import {
  battingAverage,
  calculateBallsInOver,
  calculateRunsForExtras,
  checkIsAllOut,
  checkIsSuperOverBallsPresent,
  getBallInstance,
  getHalfBallsLength,
  getOverNumber,
} from "../utils/cricketUtils";
import { triggerForceUpdateForCreateBall } from "../utils/perf-improvement/forceUpdate/triggerForceUpdate";
import {
  getGlReduxState,
  glDispatch,
  glUnwrapResult,
  useGlDispatch,
} from "../utils/perf-improvement/gl-redux/gl-redux";
import { CURRENT_OVER, SELECT_BATTER, SELECT_BOWLER } from "../utils/strings";
import { BaseController } from "./BaseController";
import { OfflineController } from "./OfflineController";
import { Wickets } from "../screens/WicketsScreenV1";
import { wickets as wicketsArray } from "./EditBallController";
import { uid04, uid05, uid07, uid08, uid09, uid11 } from "../utils/ledUtils";

let BluetoothClassic: any = null;
let BluetoothDevice: any = null;

if (Platform.OS === "android") {
  try {
    BluetoothClassic = require("react-native-bluetooth-classic").default;
    BluetoothDevice =
      require("react-native-bluetooth-classic/src").BluetoothDevice;
  } catch (error) {
    console.warn("Bluetooth Classic not available:", error);
  }
}

export class CricketController
  extends BaseController
  implements IOfflineableGameController
{
  constructor() {
    // settingsController, data
    super();
    // settingsController, data
  }
  getOfflineDataAndActions: () => OfflineDataAction[];
  updateOfflineDataItem: ({
    item: IOfflineDataItem,
    syncStatus: SyncStatus,
  }: {
    item: any;
    syncStatus: any;
  }) => Boolean;
  clearOfflineData: () => Boolean;

  // dispatch = useDispatch<AppDispatch>();
  glDispatch = useGlDispatch();

  balltypes = [
    "Auto Comment Ball",
    "Bowler Run-up Start",
    "Bowler Run-up Stop",
  ];

  goodBallsArr = [
    "Good Ball",
    "Good Wide",
    "Bye",
    "Leg Bye",
    "Good No Ball Bye",
    "Good No Ball Leg Bye",
    "Good No Ball",
    "Good No Ball of Bat",
    "Bowler Count Ball",
  ];

  goodBallsBatsmanArr = [
    "Good Ball",
    "Good Wide",
    "No Ball",
    "No Ball of Bat",
    "Bye",
    "Leg Bye",
    "Good No Ball",
    "Good No Ball of Bat",
    "No Ball Leg Bye",
    "Good No Ball Leg Bye",
    "No Ball Bye",
    "Good No Ball Bye",
  ];

  goodBallsBowlerArr = [
    "Good Ball",
    "Good Wide",
    "Bye",
    "Leg Bye",
    "Good No Ball",
    "Good No Ball of Bat",
    "Good No Ball Bye",
    "Good No Ball Leg Bye",
    "Bowler Count Ball",
  ];

  goodBallsBowlerRunsArr = [
    "Good Ball",
    "Good Wide",
    "No Ball of Bat",
    "No Ball",
    "Wide",
    "Good No Ball",
    "Good No Ball of Bat",
    "Good No Ball Leg Bye",
    "Good No Ball Bye",
  ];

  goodBallsBowlerMaidensArr = [
    "Good Ball",
    "Wide",
    "No Ball Leg Bye",
    "Good No Ball Leg Bye",
    "No Ball Bye",
    "Good No Ball Bye",
    "No Ball of Bat",
    "Good No Ball of Bat",
  ];

  noBallsArray = [
    "Good No Ball Bye",
    "Good No Ball Leg Bye",
    "Good No Ball",
    "Good No Ball of Bat",
    "No Ball Bye",
    "No Ball Leg Bye",
    "No Ball",
    "No Ball of Bat",
  ];

  getReduxData() {
    const reduxState = store.getState();
    // Swap with the glReduxState
    const glReduxState = getGlReduxState();

    const matchData = glReduxState.continueScoring.liveMatchDetails;
    const ballsData = glReduxState.continueScoring.ballsData;
    const ballsPerOver = glReduxState.continueScoring.ballsPerOver;
    const battingStrike = glReduxState.continueScoring.battingStrike;
    const battingTeamPlayers = glReduxState.continueScoring.battingTeamPlayers;
    const bowlingTeamPlayers = glReduxState.continueScoring.bowlingTeamPlayers;
    const striker = glReduxState.continueScoring.striker;
    const nonStriker = glReduxState.continueScoring.nonStriker;
    const bowler = glReduxState.continueScoring.bowler;
    const prevBowler = glReduxState.continueScoring.prevBowler;
    const inningsNumber = glReduxState.continueScoring.currentInningsNumber;
    const currentOverNumber =
      glReduxState.continueScoring.currentRunningOverNumber;
    const currentRunningOver = glReduxState.continueScoring.currentRunningOver;
    const currentRunningOverAllBalls =
      glReduxState.continueScoring.currentRunningOverAllBalls;
    const currentInningsBalls =
      glReduxState.continueScoring.currentInningsBalls;

    const matchInningsData = glReduxState.continueScoring.allInningsData;
    const currentInningScore = glReduxState.continueScoring.currentInningsScore;
    const outPlayersList = glReduxState.continueScoring.outPlayersList;
    const selectedMatchDetails = glReduxState.liveScoring.selectedClub;
    const playerStats = glReduxState.continueScoring.playerStats;
    const noballRuns =
      Number(glReduxState?.actions?.actionsData?.noballRuns) ?? 1;
    const maxBallsPerOver =
      Number(glReduxState?.actions?.actionsData?.maxBallsPerOver) ?? 6;
    const currentOverMaxBalls =
      glReduxState.continueScoring.currentOverMaxBalls;
    const selectedFixtureDetails =
      glReduxState.liveScoring.selectedFixtureDetails;
    const actionsData = glReduxState.actions.actionsData;
    const isSuperOverClicked = glReduxState.continueScoring.isSuperOverClicked;
    const isSecondInningsClicked = glReduxState.actions.isSecondInningsClicked;
    const isThirdInningsClicked = glReduxState.actions.isThirdInningsClicked;
    const isFourthInningsClicked = glReduxState.actions.isFourthInningsClicked;
    const isConnected = reduxState.netInfo.isConnected; // Pull from Redux
    const isContinueFirstInnings =
      glReduxState.continueScoring.isContinueFirstInnings;
    const isContinueSecondInnings =
      glReduxState.continueScoring.isContinueSecondInnings;
    const isSuperOverClickedAgain =
      glReduxState.continueScoring.isSuperOverClickedAgain;
    const firstInningSuperOverGoodBallsCount =
      glReduxState.continueScoring.firstInningsSuperOverBallsCount;
    const isBowlerRetired = glReduxState.continueScoring.isBowlerRetired;
    const actionsBeforeBall = glReduxState?.continueScoring?.actionsBeforeBall;
    const user = reduxState?.login?.user; // Pull from Redux
    const showBowlerRunup = glReduxState?.actions?.showBowlerRunup;

    return {
      user,
      bowler,
      striker,
      matchData,
      ballsData,
      nonStriker,
      prevBowler,
      noballRuns,
      playerStats,
      actionsData,
      isConnected,
      ballsPerOver,
      battingStrike,
      inningsNumber,
      outPlayersList,
      isBowlerRetired,
      maxBallsPerOver,
      matchInningsData,
      currentOverNumber,
      currentInningScore,
      currentRunningOverAllBalls,
      battingTeamPlayers,
      bowlingTeamPlayers,
      currentRunningOver,
      isSuperOverClicked,
      currentInningsBalls,
      currentOverMaxBalls,
      selectedMatchDetails,
      isThirdInningsClicked,
      selectedFixtureDetails,
      isSecondInningsClicked,
      isFourthInningsClicked,
      isContinueFirstInnings,
      isContinueSecondInnings,
      isSuperOverClickedAgain,
      firstInningSuperOverGoodBallsCount,
      actionsBeforeBall,
      showBowlerRunup,
    };
  }

  /** ======= Core UI Actions ======= */

  getLastBatsmanAndWicketRuns() {
    const { currentInningsBalls } = this.getReduxData();

    // Get the last batsman who was out
    const lastWicketBall = currentInningsBalls
      ?.filter((ball) => ball?.outMethod && ball?.outPerson > 0)
      ?.slice(-1)[0];

    if (!lastWicketBall) {
      return { lastBatsmanRuns: 0, lastWicketRuns: 0 };
    }

    // Calculate the last batsman's total runs
    const lastBatsmanRuns =
      currentInningsBalls
        ?.filter(
          (ball) =>
            ball?.batsman === lastWicketBall?.outPerson &&
            ball?.ballType !== "Auto Comment Ball"
        )
        ?.reduce((total, ball) => {
          // Count runs for the batsman (excluding extras)
          if (
            ["Good Ball", "No Ball of Bat", "Good No Ball of Bat"].includes(
              ball?.ballType
            )
          ) {
            return total + (ball?.runs || 0);
          }
          return total;
        }, 0) || 0;

    let lastWicketRuns = 0;

    if (lastWicketBall) {
      // Get all balls up to and including the wicket ball
      const ballsUpToWicket =
        currentInningsBalls?.slice(
          0,
          currentInningsBalls.indexOf(lastWicketBall) + 1
        ) || [];

      // Calculate the total score up to the wicket ball
      lastWicketRuns = this.calculateInningsScore({ data: ballsUpToWicket });
    }
    return {
      lastBatsmanRuns,
      lastWicketRuns,
    };
  }

  async sendScoreToScoreboard(): Promise<string[] | null> {
    const {
      matchData,
      matchInningsData,
      inningsNumber,
      actionsData,
      ballsData,
      isSuperOverClicked,
      striker,
      nonStriker,
      bowler,
      currentInningsBalls,
      currentRunningOver: currentRunningOverFromRedux,
      currentInningScore,
    } = this.getReduxData();

    try {
      const balltypes = [
        "Auto Comment Ball",
        "Bowler Run-up Start",
        "Bowler Run-up Stop",
      ];

      const currentRunningOver = currentRunningOverFromRedux
        ?.sort((a, b) => (a?.ball ?? 0) - (b?.ball ?? 0))
        ?.filter((item) => !balltypes.includes(item?.ballType));

      const inningsKey:
        | "firstInningsData"
        | "secondInningsData"
        | "thirdInningsData"
        | "fourthInningsData" =
        inningsNumber === 1
          ? "firstInningsData"
          : inningsNumber === 2
          ? "secondInningsData"
          : inningsNumber === 3
          ? "thirdInningsData"
          : "fourthInningsData";

      const score = matchInningsData?.[inningsKey]?.score ?? 0;
      const wickets = matchInningsData?.[inningsKey]?.wickets ?? 0;
      const overs = getOverNumber({
        inningsKey,
        actionsData,
        ballsData,
        goodBallsArr: this.goodBallsArr,
        isSuperOver: isSuperOverClicked,
        seriesType: matchData?.seriesType,
      });

      const batsman1Run = striker?.runs ?? 0;
      const batsman2Run = nonStriker?.runs ?? 0;
      const batsman1Name = striker?.name ?? "PLAYER ONE";
      const batsman2Name = nonStriker?.name ?? "PLAYER TWO";
      const teamAName = matchData?.teamOneName ?? "TEAM A";
      const teamBName = matchData?.teamTwoName ?? "TEAM B";
      const bowlerName = bowler?.name ?? "BOWLER";
      const bowlerOvers = calculateBallsInOver(bowler?.balls ?? 0);
      const bowlerMaidens = bowler?.maiden;
      const bowlerRuns = bowler?.runs;
      // Calculate bowler wickets directly from current innings balls to ensure accuracy
      const currentBowlerBalls = currentInningsBalls?.filter(
        (ball) =>
          ball?.bowler === bowler?.id && ball?.ballType !== "Auto Comment Ball"
      );

      const calculatedBowlerWickets =
        currentBowlerBalls?.reduce((total, ball) => {
          const isWicket =
            ball?.outPerson > 0 &&
            !wicketsArray
              .filter((w) =>
                ["mk", "ro", "rto", "obf", "to", "hbt", "hdb"].includes(w.id)
              )
              .map((el) => el.value)
              .includes(ball?.outMethod);
          return total + (isWicket ? 1 : 0);
        }, 0) || 0;

      const bowlerWickets = calculatedBowlerWickets;
      const championshipName = matchData?.seriesName ?? "CHAMPIONSHIP";

      // Get last batsman and wicket runs for uid08
      const { lastBatsmanRuns = 0, lastWicketRuns = 0 } =
        this.getLastBatsmanAndWicketRuns();

      const stringsToSend = [
        `*01,${championshipName}#`,
        `*02,${teamAName},${teamBName}#`,
        `*03,${batsman1Name},${batsman2Name}#`,
        uid04({
          striker,
          nonStriker,
          batsman1Run,
          batsman2Run,
          score,
          overs: overs ? overs : "00.0",
          wickets,
          currentInningsBalls,
        }),
        uid05({ matchData, matchInningsData, inningsNumber }),
        `*06,${bowlerName},${bowlerOvers},${bowlerMaidens},${bowlerRuns},${bowlerWickets}#`,
        uid07({ inningsNumber, matchData, matchInningsData }),
        uid08({ lastBatsmanRuns, lastWicketRuns }),
        uid09({ inningsNumber, matchData, striker, nonStriker }),
        `*10,${currentRunningOver
          ?.map((item) =>
            calculateRunsForExtras({
              ballType: item?.ballType,
              runs: Number(item?.runs ?? 0),
              outMethod: item?.outMethod,
            })
          )
          .join(",")}#`,
        uid11({}),
      ];

      const getRandomInt = (min: number, max: number): number =>
        Math.floor(Math.random() * (max - min + 1)) + min;

      // Generate random values
      const randomScore = getRandomInt(0, 200); // Random score between 0–200
      const overNumber = getRandomInt(0, 19); // Overs from 0 to 19
      const ballNumber = getRandomInt(0, 5); // Balls from 0 to 5 (0.1 to 0.6 per over)

      // const stringsToSend = [
      //   "*01,pair cricket#",
      //   "*02,Team1,Team2#",
      //   "*03,Player1,Player2#",
      //   `*04,2,0,1,1,${randomScore},${overNumber}.${ballNumber},0#`,
      //   "*05,20,58,45,78.00,2.27#",
      //   "*06,Player3,0.1,0,1,0#",
      //   "*07,57,0,13,0,19.9#",
      //   "*08,0,0#",
      //   "*09,2,20,0,1,A#",
      //   "*10,+p8,+p4,1#",
      //   "*11,0#",
      // ];

      const sentStrings: string[] = [];
      const matchId = matchData?.matchId ?? "UNKNOWN";
      const currentBallNo =
        currentRunningOver?.[currentRunningOver?.length - 1];
      let fileContent = `\nBall ${currentBallNo?.over}.${currentBallNo?.ball}:\n`;

      for (const str of stringsToSend) {
        await BluetoothClassic.writeToDevice(
          actionsData?.blutoothAddress ?? "",
          str
        );
        sentStrings.push(str);
        fileContent += `   ${str}\n`;
      }

      // 🗂 Save to DocumentDirectory (no permission required)
      const fileName = `scoreboard_log_match_${matchId}.txt`;
      const logFilePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

      const exists = await RNFS.exists(logFilePath);
      if (!exists) {
        await RNFS.writeFile(logFilePath, `Match ID: ${matchId}\n`, "utf8");
      }

      await RNFS.appendFile(logFilePath, fileContent, "utf8");
      console.log("✅ Appended ball data to internal file:", logFilePath);

      return sentStrings;
    } catch (error) {
      console.error("❌ Failed to send or log scoreboard strings:", error);
      clearBluetoothData(Number(matchData?.matchId));
      dispatch(
        setBluetoothError({
          show: true,
          error: "Failed to send or log scoreboard strings",
        })
      );
      return null;
    }
  }

  async saveBallsInSever(
    data: BallObject[],
    onCreateSuccessCallback?: () => void
  ) {
    try {
      const offlineController = new OfflineController();

      const deletedBalls = offlineController.getDeletedBalls();

      const response = await glDispatch(
        saveBallsThunk(
          {
            matchId: this.getReduxData()?.selectedFixtureDetails?.matchId,
            clubId: this.getReduxData()?.selectedFixtureDetails?.clubId,
            data,
            clearActionsBeforeBall: (deletedBalls?.length ?? 0) <= 0,
          },
          {
            // updateUI: () => {
            //   triggerForceUpdateForCreateBall();
            // },
            // Send this param to ensure that glRedux dispatches full response and not .data to the fulfilled actions
            sendFullResponseInFulfilledAction: true,
          }
        )
      );

      if (deletedBalls?.length) {
        this.glDispatch(
          deleteBallThunk({
            clubId: this.getReduxData()?.selectedFixtureDetails?.clubId,
            data: deletedBalls,
            offlineController,
            deletionAfterNetworkRestore: true,
          })
        );
      }

      const {
        ballsData,
        matchData,
        ballsPerOver,
        inningsNumber,
        isContinueFirstInnings,
        isContinueSecondInnings,
        matchInningsData,
        isSecondInningsClicked,
      } = this.getReduxData();

      offlineController.storeBallsInLocalStorage(ballsData);

      if (!response?.errorCode) {
        onCreateSuccessCallback?.();
        const isSuperOverStarted = this.checkForSuperOver();

        if (isSuperOverStarted) {
          this.calculateSuperOverBalls();
        }

        if (matchData?.seriesType === "2X") {
          const noOfBalls = matchData?.overs * ballsPerOver;

          const halfBalls = Math.floor(noOfBalls / 2);

          const inning1GoodBalls = ballsData?.inning1Balls?.filter((item) =>
            this.goodBallsArr.includes(item?.ballType)
          );

          const inning2GoodBalls = ballsData?.inning2Balls?.filter((item) =>
            this.goodBallsArr.includes(item?.ballType)
          );

          if (
            inningsNumber === 1 &&
            inning1GoodBalls?.length >= halfBalls &&
            inning2GoodBalls?.length === halfBalls &&
            isContinueFirstInnings &&
            isContinueSecondInnings === false &&
            matchInningsData?.firstInningsData?.wickets !==
              Object.keys(matchData?.players1).length - 1
            //       ||
            // (!this.getReduxData().isContinueSecondInnings &&
            //   inning2GoodBalls?.length === halfBalls)
          ) {
            this.glDispatch(setIsContinueFirstInnings(true));
          }

          if (
            (inningsNumber === 1 &&
              inning2GoodBalls?.length === halfBalls &&
              isContinueFirstInnings &&
              matchInningsData?.firstInningsData?.wickets !==
                Object.keys(matchData?.players1).length - 1) ||
            (inningsNumber === 1 &&
              inning2GoodBalls?.length === halfBalls &&
              inning1GoodBalls?.length > halfBalls &&
              isContinueFirstInnings &&
              matchInningsData?.firstInningsData?.wickets ===
                Object.keys(matchData?.players1).length - 1 &&
              !isSecondInningsClicked)
          ) {
            this.calculateFirstInnings();
          }
        }
      }

      if (response?.errorCode === "IPE500") {
        this.deleteBall();
      }
    } catch (error) {
      console.log(error);
    } finally {
      triggerForceUpdateForCreateBall();
    }
  }

  getUnsavedBalls() {
    const offlineController = new OfflineController();

    const ballsData: BallsData = offlineController.getSavedBalls();

    console.log({ ballsData });

    let unsavedBalls: BallObject[] = [];
    // check if inning4Balls have any data
    if (ballsData.inning4Balls && ballsData.inning4Balls.length > 0) {
      // find objects of balls having isSaved equal to false
      const arr = ballsData.inning4Balls.filter((o) => o.isSaved == false);
      if (Array.isArray(arr)) {
        // merge two arrays
        unsavedBalls = [...unsavedBalls, ...arr];
      } else {
        // push an object to array
        unsavedBalls.push(arr);
      }
    }
    if (ballsData.inning3Balls && ballsData.inning3Balls.length > 0) {
      // find objects of balls having isSaved equal to false
      const arr = ballsData.inning3Balls.filter((o) => o.isSaved == false);
      if (Array.isArray(arr)) {
        // merge two arrays
        unsavedBalls = [...unsavedBalls, ...arr];
      } else {
        // push an object to array
        unsavedBalls.push(arr);
      }
    }
    if (ballsData.inning2Balls && ballsData.inning2Balls.length > 0) {
      // find objects of balls having isSaved equal to false
      const arr = ballsData.inning2Balls.filter((o) => o.isSaved == false);
      if (Array.isArray(arr)) {
        // merge two arrays
        unsavedBalls = [...unsavedBalls, ...arr];
      } else {
        // push an object to array
        unsavedBalls.push(arr);
      }
    }
    if (ballsData.inning1Balls && ballsData.inning1Balls.length > 0) {
      // find objects of balls having isSaved equal to false
      const arr = ballsData.inning1Balls.filter((o) => o.isSaved == false);
      if (Array.isArray(arr)) {
        // merge two arrays
        unsavedBalls = [...unsavedBalls, ...arr];
      } else {
        // push an object to array
        unsavedBalls.push(arr);
      }
    }
    return unsavedBalls;
  }

  getActionLogWithClientId(clientId: number) {
    const { actionsBeforeBall } = this.getReduxData();

    let clonedActionsBeforeBall = [...(actionsBeforeBall ?? [])];

    if ((clonedActionsBeforeBall?.length ?? 0) > 0) {
      clonedActionsBeforeBall[
        clonedActionsBeforeBall?.length - 1
      ] = `clubId - ${this.getReduxData()?.selectedFixtureDetails?.clubId} , ${
        clonedActionsBeforeBall[clonedActionsBeforeBall.length - 1]
      } - clientId : ${clientId}`;
    }

    return clonedActionsBeforeBall;
  }

  async createBall({
    ballType,
    runs = 0,
    isFour = false,
    isSix = false,
    ballRequestFrom = "fromCreateBall",
    outMethod = "",
    outPerson = 0,
    wicketTaker1 = 0,
    wicketTaker2 = 0,
    batsman = this.getReduxData().striker.id || 0,
    bowler = this.getReduxData().bowler.id || 0,
    runner = this.getReduxData().nonStriker.id || 0,
    substituteName = "",
    clientId,
    comment = "",
    direction,
    pitchMap,
    ball,
    over,
    inningsNumber,
    isEditBall = false,
    isDelayedMatch = false,
    drsLastBall = () => {},
    onCreateSuccessCallback,
    isSelectPlayer,
    passPreviousBall = false,
    isNewBall = false,
  }: BallObject) {
    const offlineController = new OfflineController();
    // const { isConnected,seriesType,isSuperOverClicked,ballsData,inningsNumber : inningsNumberInRedux,currentRunningOver,actionsData,currentOverNumber,ballsPerOver,currentInningsBalls,noballRuns,matchData,outPlayersList,maxBallsPerOver } = this.getReduxData();
    const { isConnected } = this.getReduxData();
    const isPairCricket =
      this.getReduxData().matchData?.seriesType === "PairCricket";
    setIsLocalDataStored(true);

    const isSuperOverStarted = this.getReduxData().isSuperOverClicked;

    const firstInningSuperOverBalls = checkIsSuperOverBallsPresent({
      data: this.getReduxData().ballsData?.inning1Balls,
    });

    const secondInningSuperOverBalls = checkIsSuperOverBallsPresent({
      data: this.getReduxData().ballsData?.inning2Balls,
    });

    const prevBallObject = isSuperOverStarted
      ? this.getReduxData().inningsNumber === 1 &&
        firstInningSuperOverBalls?.length == 0
        ? firstInningSuperOverBalls?.[firstInningSuperOverBalls?.length - 1]
        : this.getReduxData().inningsNumber === 2 &&
          secondInningSuperOverBalls?.length == 0
        ? secondInningSuperOverBalls?.[secondInningSuperOverBalls?.length - 1]
        : this.getReduxData().currentRunningOver[
            this.getReduxData().currentRunningOver?.length - 1
          ]
      : this.getReduxData().currentRunningOver[
          this.getReduxData().currentRunningOver?.length - 1
        ];

    const prevToPrevBallObject = isSuperOverStarted
      ? this.getReduxData().inningsNumber === 1 &&
        firstInningSuperOverBalls?.length == 0
        ? firstInningSuperOverBalls?.[firstInningSuperOverBalls?.length - 2]
        : this.getReduxData().inningsNumber === 2 &&
          secondInningSuperOverBalls?.length == 0
        ? secondInningSuperOverBalls?.[secondInningSuperOverBalls?.length - 2]
        : this.getReduxData().currentRunningOver[
            this.getReduxData().currentRunningOver?.length - 2
          ]
      : this.getReduxData().currentRunningOver[
          this.getReduxData().currentRunningOver?.length - 2
        ];

    const ballsPerOver = this.getReduxData().actionsData?.ballsPerOver;

    let ballNumber: number = isSelectPlayer
      ? Math.max((prevBallObject?.ball ?? 0) - 1, 0)
      : prevBallObject?.ball;
    let currentOverNumber;

    let overNumber;

    currentOverNumber = over
      ? over
      : overNumber
      ? overNumber
      : this.getReduxData().currentOverNumber.completeOvers;

    if (!(ball === 0)) {
      if (!_.isEmpty(prevBallObject)) {
        if (this.goodBallsArr.includes(prevBallObject?.ballType)) {
          // const currentRunningOverGoodBalls =
          //   this.getReduxData().currentRunningOver?.filter((item) =>
          //     this.goodBallsArr.includes(item?.ballType)
          //   );

          // if (
          //   // this.getReduxData().currentRunningOver?.length ===
          //   currentRunningOverGoodBalls?.length ===
          //   this.getReduxData().ballsPerOver &&
          //   !!this.getReduxData().currentInningsBalls[
          //     this.getReduxData().currentInningsBalls?.length - 1
          //   ]?.outMethod
          // ) {
          //   /** If the player is out at the over last ball then this condition works */
          //   ballNumber = prevBallObject?.ball;
          //   overNumber = prevBallObject?.over;
          // } else {
          ballNumber += 1;
          // }
        } else {
          if (prevBallObject?.ballType !== "Good Ball") {
            if (
              this.getReduxData().matchData?.seriesType === "PairCricket" &&
              prevBallObject?.ball == 0
            ) {
              ballNumber = 1;
            } else {
              if (
                prevBallObject?.comment?.includes("DRS") ||
                prevBallObject?.comment?.includes("Interruption occurred")
              ) {
                // check if the DRS previous ball is valid ball or not

                if (
                  this.goodBallsArr.includes(prevToPrevBallObject?.ballType)
                ) {
                  ballNumber += 1;
                } else {
                  ballNumber = prevBallObject?.ball;
                }
              } else {
                const goodBallsInCurrentRunningOver =
                  this.getReduxData().currentRunningOver?.filter((item) =>
                    this.goodBallsArr.includes(item?.ballType)
                  );
                if (goodBallsInCurrentRunningOver?.length === 0) {
                  ballNumber = 1;
                } else {
                  ballNumber = prevBallObject?.ball;
                }
              }
            }
          }
          // else {
          //   ballNumber = 0;
          // }
        }
      } else {
        // if (!prevBallObject) ballNumber = 0;
        // else
        ballNumber = 1;
      }
    }

    if (isSuperOverStarted) {
      if (this.getReduxData().inningsNumber === 1) {
        const firstInningLastBallObject =
          firstInningSuperOverBalls?.[firstInningSuperOverBalls?.length - 1];

        const firstInningSuperOverLatestOverGoodBalls =
          firstInningSuperOverBalls?.filter(
            (item) =>
              firstInningLastBallObject?.over === item?.over &&
              this.goodBallsArr.includes(item?.ballType)
          );

        if (firstInningSuperOverLatestOverGoodBalls?.length === 0) {
          ballNumber = 1;
        }
      } else if (this.getReduxData().inningsNumber === 2) {
        const firstInningSuperOverLastBallObject =
          firstInningSuperOverBalls?.[firstInningSuperOverBalls?.length - 1];

        const secondInningSuperOverLatestOverGoodBalls =
          secondInningSuperOverBalls?.filter(
            (item) =>
              firstInningSuperOverLastBallObject?.over === item?.over &&
              this.goodBallsArr.includes(item?.ballType)
          );

        if (secondInningSuperOverLatestOverGoodBalls?.length === 0) {
          ballNumber = 1;
          currentOverNumber = firstInningSuperOverLastBallObject?.over;
        }
      }
    }

    let drsObj = {};

    const isLastBallDrs =
      ballRequestFrom === "drsUmpireReview" &&
      prevBallObject?.ballRequestFrom === "drsUmpireReview";

    if (isLastBallDrs) {
      drsLastBall?.(isLastBallDrs);
      return;
    }

    drsLastBall?.(isLastBallDrs);

    if (
      outMethod !== "" &&
      ballType === "Good Ball" &&
      prevBallObject?.ballRequestFrom === "drsUmpireReview"
    ) {
      drsObj = {
        ballRequestFrom: "postDrsReview",
        reviewClientId: prevBallObject?.clientId,
      };
    }

    const ballObject: BallObject = {
      ball:
        ballRequestFrom === "drsUmpireReview" || passPreviousBall
          ? prevBallObject?.ball || 0
          : isEditBall
          ? ball
          : ball == 0
          ? ball || 0
          : ballNumber || 0,
      ballId: 0,
      ballInstance: getBallInstance({
        ballType: ballType,
        ballNumber: isEditBall
          ? Number(ball) || 0
          : ball == 0
          ? Number(ball) || 0
          : Number(ballNumber) || 0,
        currentRunningOver: this.getReduxData().currentRunningOver,
        // currentRunningOver: this.getReduxData().currentRunningOverAllBalls,
      }),
      ballRequestFrom: ballRequestFrom,
      ballType: ballType,
      batsman: batsman,
      bowler: bowler,
      clientId: clientId
        ? Number(clientId)
        : Number(
            getClientId({
              matchId: this.getReduxData().selectedFixtureDetails?.matchId,
            })
          ),
      comment: comment,
      inningsNumber: inningsNumber ?? this.getReduxData().inningsNumber,
      isFour: isFour,
      isSaved: false,
      isSix: isSix,
      isAllOut: checkIsAllOut({
        outPlayersLength: !!outMethod
          ? this.getReduxData().outPlayersList?.length + 1
          : this.getReduxData().outPlayersList?.length,
        battingTeamPlayers: this.getReduxData().battingTeamPlayers,
        isSuperOver: this.getReduxData().isSuperOverClicked,
      }),
      noBallCustomRuns: this.getReduxData().noballRuns,
      outMethod: outMethod,
      outPerson: outPerson,
      over: over ?? currentOverNumber,
      runner,
      runs,
      seriesType: this.getReduxData().matchData?.seriesType,
      wicketTaker1: wicketTaker1,
      wicketTaker2: wicketTaker2,
      actionsBeforeBall: this.getActionLogWithClientId(
        clientId ??
          Number(
            getClientId({
              matchId: this.getReduxData().selectedFixtureDetails?.matchId,
            })
          )
      ),
      ...(drsObj ?? {}),
    };

    if (isNewBall) {
      ballObject.isNewBall = true;
    }

    if (!isDelayedMatch) {
      ballObject.isSuperOver = this.getReduxData().isSuperOverClicked ? 1 : 0;
    }

    if (direction) ballObject.direction = direction;

    if (pitchMap) ballObject.pitchMap = pitchMap;

    if (substituteName) {
      ballObject.substituteName = substituteName;
    }

    if (
      this.getReduxData().matchData?.seriesType === "PairCricket" &&
      !!outMethod
    ) {
      await threadSleep(2000);
    }

    const pairCricketPenalitiesObj = {
      ball: ball == 0 ? ball : ballNumber,
      ballId: 0,
      ballRequestFrom: "ScoringApp",
      ballType: "Remove Penalties",
      batsman: batsman,
      bowler: bowler,
      clientId: clientId
        ? Number(clientId)
        : Number(
            getClientId({
              matchId: this.getReduxData().selectedFixtureDetails?.matchId,
            })
          ) - 1,
      comment: "",
      direction: "undefined;undefined;undefined",
      inningsNumber: this.getReduxData().inningsNumber,
      isFour: isFour,
      isSaved: false,
      isSix: isSix,
      outMethod: "",
      outPerson: 0,
      over: over
        ? over
        : overNumber
        ? overNumber
        : this.getReduxData().currentOverNumber.completeOvers,
      runner: runner,
      runs: this.getReduxData().matchData?.runsLostPerWicket,
      seriesType: this.getReduxData().matchData?.seriesType,
      wicketTaker1: 0,
      wicketTaker2: 0,
      actionsBeforeBall: this.getActionLogWithClientId(
        clientId ??
          Number(
            getClientId({
              matchId: this.getReduxData().selectedFixtureDetails?.matchId,
            })
          ) - 1
      ),
    };

    let currentInningBallsWithBallObject: any;

    if (
      this.getReduxData().matchData?.seriesType === "PairCricket" &&
      !!outMethod
    ) {
      currentInningBallsWithBallObject = [
        ...this.getReduxData().currentInningsBalls,
        { ...pairCricketPenalitiesObj },
        { ...ballObject },
      ];

      this.glDispatch(
        setCurrentRunningOver([
          ...this.getReduxData().currentRunningOver,
          { ...pairCricketPenalitiesObj },
          { ...ballObject },
        ])
      );
    } else {
      currentInningBallsWithBallObject = [
        ...this.getReduxData().currentInningsBalls,
        { ...ballObject },
      ];

      this.glDispatch(
        setCurrentRunningOver([
          ...this.getReduxData().currentRunningOver,
          { ...ballObject },
        ])
      );
    }

    this.glDispatch(setCurrentInningsBalls(currentInningBallsWithBallObject));

    ballType !== "Bowler Run-up Start" &&
      this.glDispatch(setIsPlusOneBallClicked(false));

    /** Store each ball in respective innings */

    if (this.getReduxData().inningsNumber === 1) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning1Balls: currentInningBallsWithBallObject,
        })
      );
    } else if (this.getReduxData().inningsNumber === 2) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning2Balls: currentInningBallsWithBallObject,
        })
      );
    } else if (this.getReduxData().inningsNumber === 3) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning3Balls: currentInningBallsWithBallObject,
        })
      );
    } else if (this.getReduxData().inningsNumber === 4) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning4Balls: currentInningBallsWithBallObject,
        })
      );
    }

    // InteractionManager.runAfterInteractions(() => {
    //   setTimeout(() => {
    this.calculateCurrentInningsData();
    offlineController.storeBallsInLocalStorage();
    //   }, 0);
    // });

    /** Save balls API */

    // if (isConnected) {
    // try {

    const unsavedBalls = this.getUnsavedBalls();

    // if (isPairCricket && !!outMethod) {
    //   ballsArray = [pairCricketPenalitiesObj, ballObject];
    // } else {
    //   ballsArray = [ballObject];
    // }

    // If unsavedBalls length is more than 1, add them to ballsArray
    if (unsavedBalls.length) {
      await this.saveBallsInSever(unsavedBalls, onCreateSuccessCallback);
      triggerForceUpdateForCreateBall();
    }

    const lastBallObject =
      this.getReduxData()?.currentInningsBalls?.[
        this.getReduxData()?.currentInningsBalls?.length - 1
      ];

    if (
      isPairCricket &&
      (Number(currentOverNumber) + 1) %
        Number(this.getReduxData().matchData?.oversPerPair) ==
        0 &&
      (ball == 0 ? ball : ballNumber) == ballsPerOver &&
      !this.balltypes?.includes(lastBallObject?.ballType) &&
      this.goodBallsArr?.includes(lastBallObject?.ballType)
    ) {
      this.glDispatch(
        setStriker({
          id: null,
          name: "",
          balls: 0,
          runs: 0,
          "4s": 0,
          "6s": 0,
          sr: 0.0,
        })
      );

      this.glDispatch(
        setNonStriker({
          id: null,
          name: "",
          balls: 0,
          runs: 0,
          "4s": 0,
          "6s": 0,
          sr: 0.0,
        })
      );

      let endOfOverWicketBalls: any[] = [];

      endOfOverWicketBalls.push({
        ballId: 0,
        inningsNumber: this.getReduxData().inningsNumber,
        over: currentOverNumber,
        ball: ball == 0 ? ball : ballNumber,
        runs: 0,
        ballType: "No Count Ball",
        batsman: batsman,
        runner: runner,
        bowler: bowler,
        comment: "",
        outMethod: "rto",
        outPerson: batsman,
        wicketTaker1: 0,
        wicketTaker2: 0,
        direction: "",
        isFour: false,
        isSix: false,
        isSaved: false,
        clientId: Number(
          getClientId({
            matchId: this.getReduxData().selectedFixtureDetails?.matchId,
          })
        ),
        ballRequestFrom: "ScoringApp",
        seriesType: "PairCricket",
        pitchMap: "",
        noBallCustomRuns: 1,
        actionsBeforeBall: this.getActionLogWithClientId(
          Number(
            getClientId({
              matchId: this.getReduxData().selectedFixtureDetails?.matchId,
            })
          )
        ),
        ...(drsObj ?? {}),
      });

      await threadSleep(1000);

      endOfOverWicketBalls.push({
        ballId: 0,
        inningsNumber: this.getReduxData().inningsNumber,
        over: currentOverNumber,
        ball: ball == 0 ? ball : ballNumber,
        runs: 0,
        ballType: "No Count Ball",
        batsman: batsman,
        runner: runner,
        bowler: bowler,
        comment: "",
        outMethod: "rto",
        outPerson: runner,
        wicketTaker1: 0,
        wicketTaker2: 0,
        direction: "",
        isFour: false,
        isSix: false,
        isSaved: false,
        clientId: Number(
          getClientId({
            matchId: this.getReduxData().selectedFixtureDetails?.matchId,
          })
        ),
        ballRequestFrom: "ScoringApp",
        seriesType: "PairCricket",
        pitchMap: "",
        noBallCustomRuns: 1,
        actionsBeforeBall: this.getActionLogWithClientId(
          Number(
            getClientId({
              matchId: this.getReduxData().selectedFixtureDetails?.matchId,
            })
          )
        ),
        ...(drsObj ?? {}),
      });

      this.glDispatch(
        setCurrentRunningOver([
          ...this.getReduxData().currentRunningOver,
          ...endOfOverWicketBalls,
        ])
      );

      // this.glDispatch(
      //   setCurrentRunningOver([
      //     ...this.getReduxData().currentRunningOver,
      //     {
      //       ballId: 0,
      //       inningsNumber: this.getReduxData().inningsNumber,
      //       over: currentOverNumber,
      //       ball: ball == 0 ? ball : ballNumber,
      //       runs: 0,
      //       ballType: "No Count Ball",
      //       batsman: batsman,
      //       runner: runner,
      //       bowler: bowler,
      //       comment: "",
      //       outMethod: "rto",
      //       outPerson: batsman,
      //       wicketTaker1: 0,
      //       wicketTaker2: 0,
      //       direction: "",
      //       isFour: false,
      //       isSix: false,
      //       isSaved: false,
      //       clientId: Number(getClientId({ matchId: this.getReduxData().selectedFixtureDetails?.matchId })) + 1,
      //       ballRequestFrom: "ScoringApp",
      //       seriesType: "PairCricket",
      //       pitchMap: "",
      //       noBallCustomRuns: 1,
      //       actionsBeforeBall: this.getActionLogWithClientId(Number(getClientId({ matchId: this.getReduxData().selectedFixtureDetails?.matchId })) + 1),
      //       ...(drsObj ?? {}),
      //     },
      //     {
      //       ballId: 0,
      //       inningsNumber: this.getReduxData().inningsNumber,
      //       over: currentOverNumber,
      //       ball: ball == 0 ? ball : ballNumber,
      //       runs: 0,
      //       ballType: "No Count Ball",
      //       batsman: batsman,
      //       runner: runner,
      //       bowler: bowler,
      //       comment: "",
      //       outMethod: "rto",
      //       outPerson: runner,
      //       wicketTaker1: 0,
      //       wicketTaker2: 0,
      //       direction: "",
      //       isFour: false,
      //       isSix: false,
      //       isSaved: false,
      //       clientId: Number(getClientId({ matchId: this.getReduxData().selectedFixtureDetails?.matchId })) + 2,
      //       ballRequestFrom: "ScoringApp",
      //       seriesType: "PairCricket",
      //       pitchMap: "",
      //       noBallCustomRuns: 1,
      //       actionsBeforeBall: this.getActionLogWithClientId(Number(getClientId({ matchId: this.getReduxData().selectedFixtureDetails?.matchId })) + 2),
      //       ...(drsObj ?? {}),
      //     },
      //   ])
      // );

      // const endOfOverWicketBalls = [
      //   {
      //     ballId: 0,
      //     inningsNumber: this.getReduxData().inningsNumber,
      //     over: currentOverNumber,
      //     ball: ball == 0 ? ball : ballNumber,
      //     runs: 0,
      //     ballType: "No Count Ball",
      //     batsman: batsman,
      //     runner: runner,
      //     bowler: bowler,
      //     comment: "",
      //     outMethod: "rto",
      //     outPerson: batsman,
      //     wicketTaker1: 0,
      //     wicketTaker2: 0,
      //     direction: "",
      //     isFour: false,
      //     isSix: false,
      //     isSaved: false,
      //     clientId: Number(getClientId({ matchId: this.getReduxData().selectedFixtureDetails?.matchId })) + 1,
      //     ballRequestFrom: "ScoringApp",
      //     seriesType: "PairCricket",
      //     pitchMap: "",
      //     noBallCustomRuns: 1,
      //     actionsBeforeBall: this.getActionLogWithClientId(Number(getClientId({ matchId: this.getReduxData().selectedFixtureDetails?.matchId })) + 1),
      //     ...(drsObj ?? {}),
      //   },
      //   {
      //     ballId: 0,
      //     inningsNumber: this.getReduxData().inningsNumber,
      //     over: currentOverNumber,
      //     ball: ball == 0 ? ball : ballNumber,
      //     runs: 0,
      //     ballType: "No Count Ball",
      //     batsman: batsman,
      //     runner: runner,
      //     bowler: bowler,
      //     comment: "",
      //     outMethod: "rto",
      //     outPerson: runner,
      //     wicketTaker1: 0,
      //     wicketTaker2: 0,
      //     direction: "",
      //     isFour: false,
      //     isSix: false,
      //     isSaved: false,
      //     clientId: Number(getClientId({ matchId: this.getReduxData().selectedFixtureDetails?.matchId })) + 2,
      //     ballRequestFrom: "ScoringApp",
      //     seriesType: "PairCricket",
      //     pitchMap: "",
      //     noBallCustomRuns: 1,
      //     actionsBeforeBall: this.getActionLogWithClientId(Number(getClientId({ matchId: this.getReduxData().selectedFixtureDetails?.matchId })) + 2),
      //     ...(drsObj ?? {}),
      //   },
      // ];

      if (this.getReduxData().inningsNumber === 1) {
        this.glDispatch(
          setBallsData({
            ...this.getReduxData().ballsData,
            inning1Balls: [
              ...this.getReduxData().ballsData.inning1Balls,
              ...endOfOverWicketBalls,
            ],
          })
        );
      } else if (this.getReduxData().inningsNumber === 2) {
        this.glDispatch(
          setBallsData({
            ...this.getReduxData().ballsData,
            inning2Balls: [
              ...this.getReduxData().ballsData.inning2Balls,
              ...endOfOverWicketBalls,
            ],
          })
        );
      }

      await this.saveBallsInSever(
        endOfOverWicketBalls,
        onCreateSuccessCallback
      );

      this.glDispatch(
        setOutPlayersList([
          ...this.getReduxData().outPlayersList,
          batsman,
          runner,
        ])
      );

      triggerForceUpdateForCreateBall();

      // if (this.getReduxData().ballsData?.inning1Balls?.length >= 0) {
      //   this.calculateFirstInnings();
      // }

      // if (this.getReduxData().ballsData?.inning2Balls?.length > 0) {
      //   this.calculateSecondInnings();
      // }
    }

    if (!isConnected) {
      this.glDispatch(clearActionsBeforeBall({}));
    }

    if (
      this?.getReduxData().maxBallsPerOver &&
      this?.getReduxData().maxBallsPerOver > 0
    ) {
      this.addMaxBallToCompleteOver();
    }
    if (
      this.getReduxData().actionsData?.enableConnectToScoreboard &&
      this.getReduxData().actionsData?.isDeviceConnected
    ) {
      this.sendScoreToScoreboard();
    }

    // triggerForceUpdateForCreateBall();
  }

  updateBallSyncStatus({ inningsData, clientIds, clientIdBallId }) {
    if (!inningsData) return; // Handle null/undefined cases

    const data = [...inningsData];

    let isUpdated = false; // Track if any update happens

    clientIds.forEach((clientId) => {
      const index = data.findIndex(
        (item) => item?.clientId?.toString() === clientId?.toString()
      );

      if (index !== -1) {
        // Clone the item before modifying to prevent direct mutation
        data[index] = {
          ...data[index],
          isSaved: true,
          ballId: clientIdBallId?.[clientId],
        };
        isUpdated = true;
      }
    });

    if (isUpdated) {
      return [...data]; // Return a new reference ONLY if there were updates
    }
    return data; // Keep the original reference if nothing changed
  }

  /** Check if super over is running
   * if superover, first delete super over balls
   */

  async deleteBall(
    clientId?: number,
    inningsNumber?: number,
    deleteBallIds?: number[]
  ) {
    const offlineController = new OfflineController();

    this.getReduxData();

    if (this.getReduxData().isBowlerRetired) {
      glDispatch(setIsBowlerRetired(false));
    }

    if (deleteBallIds) {
      addActionsBeforeBallSave(
        `clubId - ${this.getReduxData()?.selectedFixtureDetails?.clubId} , ${
          ACTION_LOGS.DELETE_BALLS
        } - clientIds : ${deleteBallIds}`
      );
      offlineController.storeDeletedBall(deleteBallIds);

      await this.glDispatch(
        deleteBallThunk({
          clubId: Number(this.getReduxData()?.selectedFixtureDetails?.clubId),
          data: deleteBallIds,
          offlineController,
        })
      );
      return;
    }

    if (clientId && inningsNumber) {
      const key = inningsKeyObj?.[inningsNumber];
      const inningBallsAfterDeletingBall = this.getReduxData().ballsData?.[
        key as keyof BallsData
      ]?.filter((item) => item?.clientId !== Number(clientId));

      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          [key]: inningBallsAfterDeletingBall,
        })
      );

      this.calculateCurrentInningsData();
      this.updateAllInningsData();

      offlineController.storeDeletedBall([Number(clientId)]);

      addActionsBeforeBallSave(
        `clubId - ${this.getReduxData()?.selectedFixtureDetails?.clubId} , ${
          ACTION_LOGS.DELETE_BALLS
        } - clientId : ${clientId}`
      );

      // if (this.getReduxData().isConnected) {
      await this.glDispatch(
        deleteBallThunk({
          clubId: this.getReduxData()?.selectedFixtureDetails?.clubId,
          data: [Number(clientId)],
          offlineController,
        })
      );
      // }

      await offlineController.deleteBallFromInnings({
        inningsKey: inningsKeyObj[inningsNumber],
        clientId,
      });

      return;
    }

    const currentRunningOver = this.getReduxData().currentRunningOver;

    let ballsArray = [];
    let lastBallObject;
    let bowlerRunUpBalls = [];

    const bowlerCountBalls = currentRunningOver?.filter(
      (item) => item?.ballType === "Bowler Count Ball"
    );

    if (this.getReduxData().isSuperOverClicked) {
      const currentInningSuperOverBalls =
        this.getReduxData().currentInningsBalls?.filter(
          (item) => item?.isSuperOver == 1
        );

      if (
        this.getReduxData().inningsNumber === 1 &&
        currentInningSuperOverBalls?.length > 0
      ) {
        lastBallObject =
          currentInningSuperOverBalls?.[
            currentInningSuperOverBalls?.length - 1
          ];
      } else {
        // If there are no Super Over balls recorded in the first innings and the Undo button is clicked, the 'Start Super Over' button should be displayed.

        this.glDispatch(setIsSuperOverClicked(false));
        this.glDispatch(setIsSuperOverClickedAgain(false));
        this.calculateCurrentInningsData();

        triggerForceUpdateForCreateBall();

        return;
      }
    } else {
      lastBallObject =
        this.getReduxData().currentInningsBalls[
          this.getReduxData().currentInningsBalls?.length - 1
        ];
    }

    bowlerRunUpBalls = currentRunningOver?.filter(
      (item) =>
        item?.ball === lastBallObject?.ball &&
        item?.over === lastBallObject?.over &&
        (item?.ballType === "Bowler Run-up Start" ||
          item?.ballType === "Bowler Run-up Stop")
    );

    const overWithoutBowlerCountBalls = currentRunningOver?.filter(
      (item) => item?.ballType != "Bowler Count Ball"
    );

    const ballBeforeBowlerCountBall =
      overWithoutBowlerCountBalls?.length > 0
        ? [
            overWithoutBowlerCountBalls?.[
              overWithoutBowlerCountBalls?.length - 1
            ],
          ]
        : [];

    ballsArray =
      bowlerCountBalls?.length > 0
        ? [...ballBeforeBowlerCountBall, ...bowlerCountBalls]
        : [lastBallObject];

    // const clientIds = bowlerRunUpBalls?.length
    //   ? [
    //       ...new Set([
    //         ...(ballsArray?.map((item) => item?.clientId) ?? []),
    //         ...(bowlerRunUpBalls?.map((item) => item?.clientId) ?? []),
    //       ]),
    //     ]
    //   : ballsArray?.map((item) => item?.clientId);

    let clientIds = [];

    let ballInstances: number[] = [];

    if (currentRunningOver?.length > 0) {
      if (bowlerRunUpBalls?.length > 0) {
        if (lastBallObject?.ballType === "Bowler Run-up Stop") {
          for (let i = currentRunningOver.length - 1; i >= 0; i--) {
            const ball = currentRunningOver[i];

            if (
              ball.ballType === "Bowler Run-up Start" ||
              ball.ballType === "Bowler Run-up Stop"
            ) {
              if (ball?.ballInstance != null) {
                ballInstances.push(ball.ballInstance);
              }
              clientIds.push(ball.clientId);
            } else {
              break; // Stop if the ballType is not one of the above
            }
          }
        } else if (lastBallObject?.ballType === "Bowler Run-up Start") {
          if (lastBallObject?.ballInstance != null) {
            ballInstances.push(lastBallObject.ballInstance);
          }
          clientIds.push(lastBallObject?.clientId);
        } else if (
          lastBallObject.ballType !== "Bowler Run-up Start" ||
          lastBallObject.ballType !== "Bowler Run-up Stop"
        ) {
          if (lastBallObject?.comment?.includes("comes to the crease.")) {
            ballInstances = [lastBallObject?.ballInstance].filter(Boolean);
            clientIds = [lastBallObject?.clientId];
          } else {
            const lastBall =
              currentRunningOver?.[currentRunningOver?.length - 1];

            const lastPrevBall =
              currentRunningOver?.[currentRunningOver?.length - 2];

            ballInstances = [
              lastBall?.ballInstance,
              lastPrevBall?.ballInstance,
            ].filter(Boolean);

            clientIds = [lastBall?.clientId, lastPrevBall?.clientId];
          }
        }
      } else {
        ballInstances = ballsArray
          ?.map((item) => item?.ballInstance)
          .filter(Boolean);

        clientIds = ballsArray?.map((item) => item?.clientId);
      }
    } else {
      const lastBallObject =
        this.getReduxData().currentInningsBalls?.[
          this.getReduxData().currentInningsBalls?.length - 1
        ];

      ballInstances = [lastBallObject?.ballInstance].filter(Boolean);

      clientIds = [lastBallObject?.clientId];
    }

    const currentInningBallsAfterDeletingBall =
      this.getReduxData().currentInningsBalls.filter(
        (item) => !clientIds?.includes(item?.clientId)
      );

    /** update balls Data */

    if (this.getReduxData().inningsNumber === 1) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning1Balls: currentInningBallsAfterDeletingBall,
        })
      );
    } else if (this.getReduxData().inningsNumber === 2) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning2Balls: currentInningBallsAfterDeletingBall,
        })
      );
    } else if (this.getReduxData().inningsNumber === 3) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning3Balls: currentInningBallsAfterDeletingBall,
        })
      );
    } else if (this.getReduxData().inningsNumber === 4) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning4Balls: currentInningBallsAfterDeletingBall,
        })
      );
    }

    if (
      this.getReduxData().matchData?.seriesType === "2X" &&
      !this.getReduxData()?.isSuperOverClicked
    ) {
      const noOfBalls =
        this.getReduxData().matchData?.overs * this.getReduxData().ballsPerOver;

      const halfBalls = Math.floor(noOfBalls / 2);

      const inning1GoodBalls =
        this.getReduxData().ballsData?.inning1Balls?.filter((item) =>
          this.goodBallsArr.includes(item?.ballType)
        );

      const inning2GoodBalls =
        this.getReduxData().ballsData?.inning2Balls?.filter((item) =>
          this.goodBallsArr.includes(item?.ballType)
        );

      const firstInningLastBallObject =
        this.getReduxData().ballsData?.inning1Balls?.[
          this.getReduxData().ballsData?.inning1Balls?.length - 1
        ];

      if (
        this.getReduxData().inningsNumber === 1 &&
        inning1GoodBalls?.length === halfBalls &&
        inning2GoodBalls?.length === halfBalls &&
        this.getReduxData().isContinueFirstInnings === true &&
        this.getReduxData().isContinueSecondInnings === false &&
        this.getReduxData().matchInningsData?.firstInningsData?.wickets !==
          Object.keys(this.getReduxData().matchData?.players1).length - 1
      ) {
        this.glDispatch(setIsContinueFirstInnings(false));
      }

      if (
        this.getReduxData().inningsNumber === 2 &&
        inning2GoodBalls?.length === halfBalls &&
        this.getReduxData().isContinueFirstInnings === true &&
        this.getReduxData().isContinueSecondInnings === true &&
        (this.getReduxData().matchInningsData?.firstInningsData?.wickets ===
          Object.keys(this.getReduxData().matchData?.players1).length - 1 ||
          (this.getReduxData()?.matchData?.overs ===
            firstInningLastBallObject?.over + 1 &&
            firstInningLastBallObject?.ball ===
              this.getReduxData().ballsPerOver &&
            this.goodBallsArr?.includes(firstInningLastBallObject?.ballType)))
      ) {
        this.glDispatch(setIsContinueSecondInnings(false));
      }
    }

    this.calculateCurrentInningsData();

    if (this.getReduxData().matchData?.seriesType !== "PairCricket") {
      this.updateAllInningsData();
    }

    if (clientIds?.length) {
      addActionsBeforeBallSave(
        `clubId - ${this.getReduxData()?.selectedFixtureDetails?.clubId} , ${
          ACTION_LOGS.DELETE_BALLS
        } - clientIds : ${clientIds}`
      );

      // offlineController.storeDeletedBall(clientIds as number[]);

      const data = {
        clientIds: clientIds,
        // ballInstance: ballInstances?.filter(
        //   (value, index, self) => self.indexOf(value) === index
        // ),
        ballInstance: ballInstances,
        inningsNumber: this.getReduxData().inningsNumber,
      };

      await this.glDispatch(
        deleteBallThunk({
          clubId: this.getReduxData()?.selectedFixtureDetails?.clubId,
          data,
          offlineController,
        })
      );
    }
    // else {
    //   glDispatch(setDeleteBallIds(clientIds));
    // }

    await Promise.all(
      ballsArray?.map(async (ballObject) => {
        await offlineController.deleteBallFromInnings({
          inningsKey: inningsKeyObj[lastBallObject?.inningsNumber],
          clientId: ballObject?.clientId,
        });
      })
    );

    if (
      this.getReduxData().actionsData?.enableConnectToScoreboard &&
      this.getReduxData().actionsData?.isDeviceConnected
    ) {
      this.sendScoreToScoreboard();
    }

    // setIsLocalDataStored(false);
    // glDispatch(setSaveBallInServerLoading(false));

    triggerForceUpdateForCreateBall();
  }

  /** ======= Core UI Actions End ======= */

  async addMaxBallToCompleteOver() {
    const currentOverGoodBalls = this.getReduxData().currentRunningOver?.filter(
      (eachBall) => this.goodBallsArr.includes(eachBall?.ballType)
    );

    const excludedTypes = [
      "Bowler Run-up Start",
      "Bowler Run-up Stop",
      "Add Penalties",
      "Remove Penalties",
    ];

    const currentRunningOverWithoutBowlerRunUpBalls =
      this.getReduxData().currentRunningOver?.filter(
        (ball) => !excludedTypes.includes(ball?.ballType)
      );

    if (
      currentOverGoodBalls?.length < this.getReduxData().ballsPerOver &&
      currentRunningOverWithoutBowlerRunUpBalls?.length ===
        this.getReduxData().maxBallsPerOver
    ) {
      await this.endOver();
    }
  }

  async endOver() {
    const offlineController = new OfflineController();

    const prevBallObject =
      this.getReduxData().currentRunningOver[
        this.getReduxData().currentRunningOver?.length - 1
      ];

    let ballNumber: number = prevBallObject?.ball;

    if (!_.isEmpty(prevBallObject)) {
      if (
        [
          "Bye",
          "Leg Bye",
          "Good Ball",
          "Good No Ball",
          "Good No Ball of Bat",
          "Good No Ball Bye",
          "Good No Ball Leg Bye",
          "Good Wide",
        ].includes(prevBallObject?.ballType)
      ) {
        ballNumber += 1;
      } else {
        if (prevBallObject?.ballType !== "Good Ball") {
          ballNumber = prevBallObject?.ball;
        }
      }
    } else {
      ballNumber = 1;
    }

    let ballsArray = [];

    for (let i = ballNumber; i <= this.getReduxData().ballsPerOver; i++) {
      const ball: any = {
        ball: i,
        runs: 0,
        ballId: 0,
        comment: "",
        outPerson: 0,
        isSix: false,
        outMethod: "",
        isFour: false,
        isSaved: false,
        ballInstance: 1,
        wicketTaker1: 0,
        wicketTaker2: 0,
        clientId:
          Number(
            getClientId({
              matchId: this.getReduxData().selectedFixtureDetails?.matchId,
            })
          ) + i,
        ballType: "Bowler Count Ball",
        ballRequestFrom: "BowlerCountBallsApp",
        bowler: this.getReduxData().bowler?.id,
        batsman: this.getReduxData().striker?.id,
        runner: this.getReduxData().nonStriker?.id,
        direction: "undefined;undefined;undefined",
        inningsNumber: this.getReduxData().inningsNumber,
        seriesType: this.getReduxData().matchData?.seriesType,
        actionsBeforeBall: this.getReduxData().actionsBeforeBall,
        over: this.getReduxData().currentOverNumber.completeOvers,
      };

      ballsArray.push(ball);
    }

    let finalBallsArray = [
      ...this.getReduxData().currentInningsBalls,
      ...ballsArray,
    ];

    if (this.getReduxData().inningsNumber === 1) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning1Balls: finalBallsArray,
        })
      );
    } else if (this.getReduxData().inningsNumber === 2) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning2Balls: finalBallsArray,
        })
      );
    } else if (this.getReduxData().inningsNumber === 3) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning3Balls: finalBallsArray,
        })
      );
    } else if (this.getReduxData().inningsNumber === 4) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning4Balls: finalBallsArray,
        })
      );
    }

    offlineController.storeBallsInLocalStorage();

    this.calculateCurrentInningsData();
    /** Save balls API */
    await this.saveBallsInSever(ballsArray);
  }

  calculateCurrentOverScore() {
    let currentOverScore = 0;

    if (this.getReduxData().matchData?.seriesType === "PairCricket") {
      this.getReduxData()
        .currentRunningOver?.filter(
          (item) =>
            ![
              "Auto Comment Ball",
              "No Count Ball",
              "Remove Penalties",
            ].includes(item?.ballType)
        )
        ?.map((eachBall) => (currentOverScore += Number(eachBall?.runs)));
    } else {
      this.getReduxData()
        .currentRunningOver?.filter(
          (item) =>
            !["Auto Comment Ball", "No Count Ball"].includes(item?.ballType)
        )
        ?.map((eachBall) => (currentOverScore += Number(eachBall?.runs)));
    }

    return currentOverScore;
  }

  calculateOverNumber({ data }: { data: BallObject[] }) {
    const lastBallObject = data?.[data?.length - 1];
    let matchRunningOver = data?.[data.length - 1]?.over;

    const currentOverArray = data
      ?.filter(
        (item) =>
          item?.over === matchRunningOver &&
          !["Auto Comment Ball"].includes(item?.ballType)
      )
      .sort((a, b) => (a?.ball ?? 0) - (b?.ball ?? 0));

    const currentOverArrayAllBalls = data
      ?.filter((item) => item?.over === matchRunningOver)
      .sort((a, b) => (a?.ball ?? 0) - (b?.ball ?? 0));

    this.glDispatch(
      setCurrentRunningOverNumber({
        completeOvers: lastBallObject?.over,
        completedBallsInCurrentOver: lastBallObject?.ball,
      })
    );

    // this.glDispatch(setCurrentRunningOverAllBalls(currentOverArrayAllBalls));
    this.glDispatch(setCurrentRunningOver(currentOverArray));
  }

  calculateOutPlayers({ data }: { data: BallObject[] }) {
    let outPlayers = [];

    data?.map((item) => {
      if (item?.outMethod && item?.outMethod !== "rt")
        outPlayers.push(item?.outPerson);
    });

    return outPlayers;
  }

  calculateOutPlayersAndStoreInRedux({ data }: { data: BallObject[] }) {
    const outPlayers = this.calculateOutPlayers({ data });

    this.glDispatch(setOutPlayersList(outPlayers));
  }

  swapPlayers() {
    const temp = this.getReduxData().striker;
    this.glDispatch(setStriker(this.getReduxData().nonStriker));
    this.glDispatch(setNonStriker(temp));
  }

  changeStrike({ ballObject }: { ballObject: BallObject }) {
    if (ballObject?.ballType) {
      if (
        ballObject.ballType === "Wide" ||
        ballObject.ballType == "Good Wide"
      ) {
        if (
          (ballObject.runs - this.getReduxData().actionsData?.wideBallRuns) %
            2 ==
          1
        ) {
          this.swapPlayers();
        }
      } else if (this.noBallsArray.includes(ballObject.ballType)) {
        if (
          (ballObject.runs - this.getReduxData().actionsData?.noballRuns) % 2 ==
          1
        ) {
          this.swapPlayers();
        }
      } else {
        if (
          ballObject.ballType != "Add Penalties" &&
          ballObject.ballType != "Remove Penalties"
        ) {
          if (ballObject.runs % 2 == 1) {
            this.swapPlayers();
          }
        }
      }
    }
  }

  calculateMaidenOver({
    overs,
    goodBallsBowlerMaidensArr,
  }: {
    overs: BallObject[];
    goodBallsBowlerMaidensArr: string[];
  }) {
    const goodBalls = overs?.filter((eachBall) =>
      goodBallsBowlerMaidensArr.includes(eachBall?.ballType)
    );

    let overNumbers = [];

    goodBalls?.map((eachBall) => {
      if (!overNumbers?.includes(eachBall?.over)) {
        overNumbers.push(eachBall.over);
      }
    });

    let maidenOvers = 0;

    overNumbers?.map((over) => {
      const overData = goodBalls?.filter((eachBall) => eachBall?.over === over);

      let overScore = 0;
      let overBalls = 0;

      overData?.map((item) => {
        overScore += item?.runs;
        overBalls += 1;
      });

      if (overScore === 0 && overBalls >= this.getReduxData().ballsPerOver)
        maidenOvers += 1;
    });

    return maidenOvers;
  }

  calculateStrikerNonStrikerAndBowlingData({ data }: { data: BallObject[] }) {
    let striker: Batsman = {
      id: null,
      name: "",
      balls: 0,
      runs: 0,
      "4s": 0,
      "6s": 0,
      sr: 0.0,
    };

    let nonStriker: Batsman = {
      id: null,
      name: "",
      balls: 0,
      runs: 0,
      "4s": 0,
      "6s": 0,
      sr: 0.0,
    };

    const lastBallObject = data?.[data?.length - 1];

    /**Striker */

    if (
      this.getReduxData().matchData?.seriesType !== "PairCricket" &&
      lastBallObject?.outMethod &&
      lastBallObject?.batsman == lastBallObject?.outPerson
    ) {
      this.glDispatch(setStriker(striker));
    } else {
      striker.id = lastBallObject?.batsman;
      striker.name =
        this.getReduxData().battingTeamPlayers?.[
          `${lastBallObject?.batsman}`
        ] ?? "";

      data
        ?.filter((item) => this.goodBallsBatsmanArr.includes(item?.ballType))
        ?.map((item) => {
          if (item?.batsman === lastBallObject?.batsman) {
            striker.balls += this.goodBallsBatsmanArr.includes(item?.ballType)
              ? 1
              : 0;
            striker.runs = ["No Ball of Bat", "Good No Ball of Bat"].includes(
              item.ballType
            )
              ? Number(striker.runs) +
                Number(item?.runs) -
                (item?.noBallCustomRuns ? Number(item?.noBallCustomRuns) : 0)
              : item.ballType === "Good Ball"
              ? Number(striker.runs) + Number(item?.runs)
              : Number(striker.runs) + 0;
            striker["4s"] = item?.isFour ? striker["4s"] + 1 : striker["4s"];
            striker["6s"] = item?.isSix ? striker["6s"] + 1 : striker["6s"];
            striker.sr = (striker?.runs / striker?.balls) * 100;
          }
        });

      this.glDispatch(setBattingStrike(lastBallObject?.batsman));
      this.glDispatch(setStriker(striker));
    }

    /**non striker */

    if (
      this.getReduxData().matchData?.seriesType !== "PairCricket" &&
      lastBallObject?.outMethod &&
      lastBallObject?.outPerson == lastBallObject?.runner
    ) {
      this.glDispatch(setNonStriker(nonStriker));
    } else {
      nonStriker.id = lastBallObject?.runner;
      nonStriker.name =
        this.getReduxData().battingTeamPlayers?.[`${lastBallObject?.runner}`] ??
        "";

      data
        ?.filter((item) => this.goodBallsBatsmanArr.includes(item?.ballType))
        ?.map((item) => {
          if (item?.batsman === lastBallObject?.runner) {
            nonStriker.balls += this.goodBallsBatsmanArr.includes(
              item?.ballType
            )
              ? 1
              : 0;
            nonStriker.runs = [
              "No Ball of Bat",
              "Good No Ball of Bat",
            ].includes(item.ballType)
              ? Number(nonStriker.runs) +
                Number(item?.runs) -
                (item?.noBallCustomRuns ? Number(item?.noBallCustomRuns) : 0)
              : item.ballType === "Good Ball"
              ? Number(nonStriker.runs) + Number(item?.runs)
              : Number(nonStriker.runs) + 0;
            nonStriker["4s"] = item?.isFour
              ? nonStriker["4s"] + 1
              : nonStriker["4s"];
            nonStriker["6s"] = item?.isSix
              ? nonStriker["6s"] + 1
              : nonStriker["6s"];
            nonStriker.sr = (nonStriker?.runs / nonStriker?.balls) * 100;
          }
        });
      this.glDispatch(setNonStriker(nonStriker));
    }

    this.calculateBowlersData({ data });
  }

  removeByeAndLegByeFromBowlerRuns({ data }: { data: BallObject }) {
    let byeAndLegByeruns = 0;
    let totalRuns = 0;
    let noBallruns = 1;

    if (
      [
        "No Ball Leg Bye",
        "No Ball Bye",
        "Good No Ball Bye",
        "Good No Ball Leg Bye",
      ].includes(data?.ballType)
    ) {
      totalRuns = Number(data?.runs);
      noBallruns = Number(data?.noBallCustomRuns);

      byeAndLegByeruns = totalRuns - noBallruns;

      return totalRuns - byeAndLegByeruns;
    }

    return 0;
  }

  calculateBowlersData({ data }: { data: BallObject[] }) {
    let bowler: Bowler = {
      id: null,
      name: "",
      balls: 0,
      maiden: 0,
      runs: 0,
      wickets: 0,
      economy: "0.00",
    };

    let prevBowler: Bowler = {
      id: null,
      name: "",
      balls: 0,
      maiden: 0,
      runs: 0,
      wickets: 0,
      economy: "0.00",
    };

    const lastBallObject = data?.[data?.length - 1];

    /**Bowler */

    // Get all balls for the current bowler from the entire innings, not just current spell
    const currentBowlerData = data?.filter(
      (item) => item?.bowler === lastBallObject?.bowler
    );

    bowler.id = lastBallObject?.bowler;
    bowler.name =
      this.getReduxData().bowlingTeamPlayers?.[`${lastBallObject?.bowler}`] ??
      "";

    currentBowlerData?.map((item) => {
      if (item?.ballType !== "Auto Comment Ball") {
        bowler.wickets +=
          item?.outPerson > 0 &&
          !wicketsArray
            .filter((w) =>
              ["mk", "ro", "rto", "obf", "to", "hbt", "hdb"].includes(w.id)
            )
            .map((el) => el.value)
            .includes(item?.outMethod)
            ? 1
            : 0;

        // bowler.runs += ["No Ball Leg Bye", "No Ball Bye"].includes(
        //   item?.ballType
        // )
        //   ? 1
        //   : 0;

        bowler.runs += this.removeByeAndLegByeFromBowlerRuns({ data: item });

        // bowler.runs += this.goodBallsBowlerRunsArr.includes(item?.ballType)
        //   ? item?.runs
        //   : 0;

        bowler.runs += [
          "Good Ball",
          "Good Wide",
          "No Ball of Bat",
          "No Ball",
          "Wide",
          "Good No Ball",
          "Good No Ball of Bat",
        ].includes(item?.ballType)
          ? item?.runs
          : 0;

        bowler.balls += this.goodBallsBowlerArr?.includes(item?.ballType)
          ? 1
          : 0;
      }
    });

    // Maiden

    bowler.maiden = this.calculateMaidenOver({
      overs: currentBowlerData,
      goodBallsBowlerMaidensArr: this.goodBallsBowlerMaidensArr,
    });

    if (bowler?.runs > 0 && bowler?.balls > 0) {
      bowler.economy = (
        (bowler.runs * this.getReduxData().ballsPerOver) /
        bowler.balls
      ).toFixed(2);
    } else bowler.economy = "0.00";

    this.glDispatch(setBowler(bowler));

    /**Previous Bowler */

    const prevBowlerOverData = data?.filter(
      (item) => item?.over === lastBallObject?.over - 1
    );

    prevBowler.id =
      prevBowlerOverData?.[prevBowlerOverData?.length - 1]?.bowler;
    prevBowler.name =
      this.getReduxData().bowlingTeamPlayers?.[
        `${prevBowlerOverData[prevBowlerOverData.length - 1]?.bowler}`
      ] ?? "";

    data?.map((item) => {
      if (
        item?.ballType !== "Auto Comment Ball" &&
        item?.bowler == prevBowler?.id
      ) {
        prevBowler.wickets +=
          item?.outPerson > 0 &&
          !wicketsArray
            .filter((w) =>
              ["mk", "ro", "rto", "obf", "to", "hbt", "hdb"].includes(w.id)
            )
            .map((el) => el.value)
            .includes(item?.outMethod)
            ? 1
            : 0;

        prevBowler.runs += ["No Ball Leg Bye", "No Ball Bye"].includes(
          item?.ballType
        )
          ? 1
          : 0;

        prevBowler.runs += this.goodBallsBowlerRunsArr.includes(item?.ballType)
          ? item?.runs
          : 0;

        prevBowler.balls += this.goodBallsBowlerArr?.includes(item?.ballType)
          ? 1
          : 0;
      }
    });

    // Maidens

    const prevBowlerBalls = data?.filter(
      (item) => item?.bowler === prevBowler.id
    );

    prevBowler.maiden = this.calculateMaidenOver({
      overs: prevBowlerBalls,
      goodBallsBowlerMaidensArr: this.goodBallsBowlerMaidensArr,
    });

    if (prevBowler?.runs > 0 && prevBowler?.balls > 0) {
      prevBowler.economy = (
        (prevBowler.runs * this.getReduxData().ballsPerOver) /
        prevBowler.balls
      ).toFixed(2);
    } else prevBowler.economy = "0.00";

    this.glDispatch(setPrevBowler(prevBowler));
  }

  calculateInningsScore({ data }: { data: BallObject[] }) {
    let currentInningRuns = 0;

    data
      ?.filter((item) => !["Auto Comment Ball"].includes(item?.ballType))
      .map((item) => {
        if (item?.ballType === "Remove Penalties") {
          currentInningRuns -= Math.abs(Number(item?.runs));
        } else currentInningRuns += Number(item?.runs);
        // } else currentInningRuns += Math.abs(Number(item?.runs));
      });

    return currentInningRuns;
  }

  calculateInningsScoreAndStoreInRedux({ data }: { data: BallObject[] }) {
    const runs = this.calculateInningsScore({ data });

    this.glDispatch(setCurrentInningsScore(runs));
  }

  calculateBalls({ data }: { data: BallObject[] }) {
    const lastBallObject = data?.[data?.length - 1];

    this.calculateOverNumber({ data });

    this.calculateStrikerNonStrikerAndBowlingData({ data });
    this.calculateInningsScoreAndStoreInRedux({ data });
    this.calculateOutPlayersAndStoreInRedux({ data });

    /** Change strike based on the last ball */

    this.changeStrike({ ballObject: lastBallObject });
  }

  calculateTeamsDataForSuperOver({ data }: { data: BallObject[] }) {
    const lastBallObject = data?.[data?.length - 1];

    let battingTeamPlayers: { [key: string]: string };
    let bowlingTeamPlayers: { [key: string]: string };
    let battingTeamName: string;
    let bowlingTeamName: string;
    let playersBattingOrder: PlayersBattingOrder[];

    if (
      isItemPresentInObject({
        obj: this.getReduxData().matchData?.players1,
        itemToCheck: lastBallObject?.batsman,
      })
    ) {
      battingTeamPlayers = this.getReduxData().matchData?.players1;
      bowlingTeamPlayers = this.getReduxData().matchData?.players2;
      battingTeamName = this.getReduxData().matchData?.teamOneName;
      bowlingTeamName = this.getReduxData().matchData?.teamTwoName;
      playersBattingOrder = this.getReduxData().matchData?.players1BattingOrder;
    } else {
      battingTeamPlayers = this.getReduxData().matchData?.players2;
      battingTeamName = this.getReduxData().matchData?.teamTwoName;
      bowlingTeamName = this.getReduxData().matchData?.teamOneName;
      bowlingTeamPlayers = this.getReduxData().matchData?.players1;
      playersBattingOrder = this.getReduxData().matchData?.players2BattingOrder;
    }

    this.glDispatch(setBattingTeamPlayers(battingTeamPlayers));
    this.glDispatch(setBattingTeamName(battingTeamName));
    this.glDispatch(setBowlingTeamName(bowlingTeamName));
    this.glDispatch(setPlayersBattingOrder(playersBattingOrder));
    this.glDispatch(setBowlingTeamPlayers(bowlingTeamPlayers));
  }

  calculateSuperOverBalls() {
    const firstInningSuperOverBalls = checkIsSuperOverBallsPresent({
      data: this.getReduxData().ballsData?.inning1Balls,
    });
    const secondInningSuperOverBalls = checkIsSuperOverBallsPresent({
      data: this.getReduxData().ballsData?.inning2Balls,
    });

    const firstInningLastBallObject =
      firstInningSuperOverBalls?.[firstInningSuperOverBalls?.length - 1];

    const secondInningLastBallObject =
      secondInningSuperOverBalls?.[secondInningSuperOverBalls?.length - 1];

    const firstInningSuperOverLatestOverGoodBalls =
      firstInningSuperOverBalls?.filter(
        (item) =>
          firstInningLastBallObject?.over === item?.over &&
          this.goodBallsArr.includes(item?.ballType) &&
          item?.isSuperOver === 1
      );

    const firstInningLatestOverWickets =
      firstInningSuperOverLatestOverGoodBalls?.filter(
        (item) => !!item?.outMethod
      );

    const firstInningSuperOverLatestOverBalls =
      firstInningSuperOverBalls?.filter(
        (item) =>
          firstInningLastBallObject?.over === item?.over &&
          item?.isSuperOver === 1
      );

    if (firstInningSuperOverBalls?.length >= 0) {
      this.calculateTeamsDataForSuperOver({
        data: firstInningSuperOverLatestOverBalls,
      });
      this.glDispatch(setCurrentInningsNumber(1));

      this.glDispatch(
        setCurrentInningsBalls(this.getReduxData().ballsData?.inning1Balls)
      );

      this.calculateBalls({
        data: firstInningSuperOverLatestOverBalls,
      });

      this.glDispatch(
        setAllInningsData({
          ...this.getReduxData().matchInningsData,
          firstInningsData: {
            overs:
              this.getReduxData().currentOverNumber
                .completedBallsInCurrentOver >= this.getReduxData().ballsPerOver
                ? `${this.getReduxData().currentOverNumber.completeOvers}.0`
                : `${this.getReduxData().currentOverNumber.completeOvers}.${
                    this.getReduxData().currentOverNumber
                      .completedBallsInCurrentOver
                  }`,
            score: this.getReduxData().currentInningScore,
            wickets: this.getReduxData().outPlayersList.length,
          },
        })
      );
    }

    const checkIsFirstInningSuperOverCompleted =
      this.getReduxData().matchData?.seriesType === "100b"
        ? firstInningLastBallObject?.ball === 5
        : firstInningLastBallObject?.ball === 6;

    if (
      Number(firstInningLastBallObject?.over) >=
        Number(secondInningLastBallObject?.over) &&
      (checkIsFirstInningSuperOverCompleted ||
        Number(firstInningLatestOverWickets?.length) === 2)
    ) {
      const secondInningSuperOverLatestOverBalls =
        secondInningSuperOverBalls?.filter(
          (item) =>
            firstInningLastBallObject?.over === item?.over &&
            item?.isSuperOver === 1
        );

      let superOverBalls = secondInningSuperOverLatestOverBalls;

      this.calculateTeamsDataForSuperOver({
        data: secondInningSuperOverLatestOverBalls,
      });
      this.glDispatch(setCurrentInningsNumber(2));
      this.glDispatch(
        setCurrentInningsBalls(this.getReduxData().ballsData.inning2Balls)
      );
      this.calculateBalls({
        data: superOverBalls,
      });
      this.glDispatch(
        setAllInningsData({
          ...this.getReduxData().matchInningsData,
          secondInningsData: {
            overs:
              this.getReduxData().currentOverNumber
                .completedBallsInCurrentOver >= this.getReduxData().ballsPerOver
                ? `${this.getReduxData().currentOverNumber.completeOvers}.0`
                : `${this.getReduxData().currentOverNumber.completeOvers}.${
                    this.getReduxData().currentOverNumber
                      .completedBallsInCurrentOver
                  }`,
            score: this.getReduxData().currentInningScore,
            wickets: this.getReduxData().outPlayersList.length,
          },
        })
      );
    }
  }

  checkForSuperOver() {
    const firstInningSuperOverBalls = checkIsSuperOverBallsPresent({
      data: this.getReduxData().ballsData?.inning1Balls,
    });
    const secondInningSuperOverBalls = checkIsSuperOverBallsPresent({
      data: this.getReduxData().ballsData?.inning2Balls,
    });

    if (
      firstInningSuperOverBalls?.length > 0 ||
      secondInningSuperOverBalls?.length > 0 ||
      this.getReduxData().isSuperOverClicked
    ) {
      this.glDispatch(setIsSuperOverClicked(true));
      return true;
    }
    return false;
  }

  setTeamsData(team) {
    if (team == 1) {
      this.glDispatch(
        setBattingTeamPlayers(this.getReduxData().matchData?.players1)
      );
      this.glDispatch(
        setBowlingTeamPlayers(this.getReduxData().matchData?.players2)
      );
      this.glDispatch(
        setBattingTeamName(this.getReduxData().matchData?.teamOneName)
      );
      this.glDispatch(
        setBowlingTeamName(this.getReduxData().matchData?.teamTwoName)
      );
      this.glDispatch(
        setPlayersBattingOrder(
          this.getReduxData().matchData.players1BattingOrder
        )
      );
    } else {
      this.glDispatch(
        setBattingTeamPlayers(this.getReduxData().matchData?.players2)
      );
      this.glDispatch(
        setBowlingTeamPlayers(this.getReduxData().matchData?.players1)
      );
      this.glDispatch(
        setBattingTeamName(this.getReduxData().matchData?.teamTwoName)
      );
      this.glDispatch(
        setBowlingTeamName(this.getReduxData().matchData?.teamOneName)
      );
      this.glDispatch(
        setPlayersBattingOrder(
          this.getReduxData().matchData.players2BattingOrder
        )
      );
    }
  }

  calculatePenalityyRuns({ data }: { data: BallObject[] }) {
    let penalityRuns = 0;

    if (this.getReduxData()?.matchData?.seriesType === "PairCricket") {
      data?.map((item) => {
        if (item?.ballType === "Remove Penalties") {
          penalityRuns += Number(
            this.getReduxData().matchData?.runsGainPerWicket
          );
        }
      });
    }
    return penalityRuns;
  }

  calculateFirstInnings() {
    const penalityruns = this.calculatePenalityyRuns({
      data: this.getReduxData().ballsData.inning1Balls,
    });

    const startingScore = Number(this.getReduxData().matchData?.startingScore);

    this.glDispatch(
      setBattingTeamPlayers(this.getReduxData().matchData?.players1)
    );
    this.glDispatch(
      setBattingTeamName(this.getReduxData().matchData?.teamOneName)
    );
    this.glDispatch(
      setBowlingTeamName(this.getReduxData().matchData?.teamTwoName)
    );
    this.glDispatch(
      setPlayersBattingOrder(
        this.getReduxData().matchData?.players1BattingOrder
      )
    );
    this.glDispatch(
      setBowlingTeamPlayers(this.getReduxData().matchData?.players2)
    );
    this.glDispatch(setCurrentInningsNumber(1));
    this.glDispatch(
      setCurrentInningsBalls(this.getReduxData().ballsData?.inning1Balls)
    );
    this.calculateBalls({
      data: this.getReduxData().ballsData?.inning1Balls,
    });

    this.glDispatch(
      setAllInningsData({
        ...this.getReduxData().matchInningsData,
        firstInningsData: {
          overs:
            this.getReduxData().currentOverNumber.completedBallsInCurrentOver >=
            this.getReduxData().ballsPerOver
              ? `${this.getReduxData().currentOverNumber.completeOvers}.0`
              : `${this.getReduxData().currentOverNumber.completeOvers}.${
                  this.getReduxData().currentOverNumber
                    .completedBallsInCurrentOver
                }`,
          score: this.getReduxData().currentInningScore,
          // score:
          //   this.getReduxData().matchData?.seriesType === 'PairCricket'
          //     ? startingScore + Number(this.getReduxData().currentInningScore)
          //     : this.getReduxData().currentInningScore,
          wickets: this.getReduxData().outPlayersList.length,
        },
        secondInningsData:
          this.getReduxData().matchData?.seriesType === "PairCricket"
            ? {
                overs: "0.0",
                score: startingScore + penalityruns,
                wickets: 0,
              }
            : this.getReduxData().matchData?.seriesType === "2X"
            ? {
                overs: getOverNumber({
                  inningsKey: "secondInningsData",
                  actionsData: this.getReduxData().actionsData,
                  ballsData: this.getReduxData().ballsData,
                  goodBallsArr: this.goodBallsArr,
                  isSuperOver: this.getReduxData().isSuperOverClicked,
                  seriesType: this.getReduxData()?.matchData?.seriesType,
                }),
                score: this.calculateInningsScore({
                  data: this.getReduxData().ballsData?.inning2Balls,
                }),
                wickets: this.calculateOutPlayers({
                  data: this.getReduxData().ballsData?.inning2Balls,
                })?.length,
              }
            : { overs: "0.0", score: 0, wickets: 0 },
      })
    );
  }

  calculateSecondInnings() {
    const inning2Penalityruns = this.calculatePenalityyRuns({
      data: this.getReduxData().ballsData.inning2Balls,
    });

    const inning1Penalityruns =
      this.getReduxData().ballsData.inning2Balls?.length > 0
        ? 0
        : this.calculatePenalityyRuns({
            data: this.getReduxData().ballsData.inning1Balls,
          });

    const startingScore =
      this.getReduxData().ballsData.inning2Balls?.length > 0
        ? 0
        : Number(this.getReduxData().matchData?.startingScore);

    const inning2Score = startingScore + inning1Penalityruns;

    this.glDispatch(
      setBattingTeamPlayers(this.getReduxData().matchData?.players2)
    );
    this.glDispatch(
      setBattingTeamName(this.getReduxData().matchData?.teamTwoName)
    );
    this.glDispatch(
      setBowlingTeamName(this.getReduxData().matchData?.teamOneName)
    );
    this.glDispatch(
      setPlayersBattingOrder(
        this.getReduxData().matchData?.players2BattingOrder
      )
    );
    this.glDispatch(
      setBowlingTeamPlayers(this.getReduxData().matchData?.players1)
    );
    this.glDispatch(setCurrentInningsNumber(2));
    this.glDispatch(
      setCurrentInningsBalls(this.getReduxData().ballsData?.inning2Balls)
    );
    this.calculateBalls({
      data: this.getReduxData().ballsData?.inning2Balls,
    });

    this.glDispatch(
      setAllInningsData({
        ...this.getReduxData().matchInningsData,
        firstInningsData: {
          ...this.getReduxData().matchInningsData?.firstInningsData,
          score:
            this.getReduxData().matchData?.seriesType === "PairCricket"
              ? Number(
                  this.getReduxData().matchInningsData?.firstInningsData?.score
                ) + inning2Penalityruns
              : this.getReduxData().matchInningsData?.firstInningsData?.score,
        },
        secondInningsData: {
          overs:
            this.getReduxData().currentOverNumber.completedBallsInCurrentOver >=
            this.getReduxData().ballsPerOver
              ? this.getReduxData().currentOverNumber.completeOvers == 0
                ? "1.0"
                : `${this.getReduxData().currentOverNumber.completeOvers}.0`
              : `${this.getReduxData().currentOverNumber.completeOvers}.${
                  this.getReduxData().currentOverNumber
                    .completedBallsInCurrentOver
                }`,
          score:
            this.getReduxData().matchData?.seriesType === "PairCricket"
              ? inning2Score + Number(this.getReduxData().currentInningScore)
              : this.getReduxData().currentInningScore,
          wickets: this.getReduxData().outPlayersList.length,
        },
      })
    );
  }

  calculateCurrentInningsData() {
    const isSuperOverStarted = this.checkForSuperOver();

    if (isSuperOverStarted) {
      this.calculateSuperOverBalls();
    } else {
      if (this.getReduxData().ballsData?.inning1Balls?.length >= 0) {
        this.calculateFirstInnings();
      }
      if (this.getReduxData().ballsData?.inning2Balls?.length > 0) {
        this.calculateSecondInnings();

        if (this.getReduxData().matchData?.seriesType === "2X") {
          const noOfBalls =
            this.getReduxData().matchData?.overs *
            this.getReduxData().ballsPerOver;

          const halfBalls = Math.floor(noOfBalls / 2);

          const inning1GoodBalls =
            this.getReduxData().ballsData?.inning1Balls?.filter((item) =>
              this.goodBallsArr.includes(item?.ballType)
            );

          const inning2GoodBalls =
            this.getReduxData().ballsData?.inning2Balls?.filter((item) =>
              this.goodBallsArr.includes(item?.ballType)
            );

          if (
            inning1GoodBalls?.length === noOfBalls &&
            this.getReduxData().isContinueSecondInnings
          ) {
            this.onPressContinueSecondInnings();
            return;
          }

          if (
            this.getReduxData().inningsNumber === 2 &&
            inning1GoodBalls?.length > halfBalls &&
            inning2GoodBalls?.length === halfBalls &&
            !this.getReduxData().isContinueFirstInnings &&
            this.getReduxData().isContinueSecondInnings === false &&
            this.getReduxData().matchInningsData?.firstInningsData?.wickets !==
              Object.keys(this.getReduxData().matchData?.players1).length - 1
            //       ||
            // (!this.getReduxData().isContinueSecondInnings &&
            //   inning2GoodBalls?.length === halfBalls)
          ) {
            this.glDispatch(setIsContinueFirstInnings(true));
          }

          if (
            (this.getReduxData().inningsNumber === 2 &&
              inning2GoodBalls?.length === halfBalls &&
              this.getReduxData().isContinueFirstInnings &&
              this.getReduxData().matchInningsData?.firstInningsData
                ?.wickets !==
                Object.keys(this.getReduxData().matchData?.players1).length -
                  1) ||
            (this.getReduxData().inningsNumber === 2 &&
              inning2GoodBalls?.length === halfBalls &&
              inning1GoodBalls?.length > halfBalls &&
              this.getReduxData().isContinueFirstInnings &&
              this.getReduxData().matchInningsData?.firstInningsData
                ?.wickets ===
                Object.keys(this.getReduxData().matchData?.players1).length -
                  1 &&
              !this.getReduxData().isSecondInningsClicked)
          ) {
            this.calculateFirstInnings();
          }
        }
      }
      if (this.getReduxData().ballsData?.inning3Balls?.length > 0) {
        if (this.getReduxData().matchData.isFollowon == 1) {
          this.setTeamsData(2);
          this.glDispatch(
            setShowInnings3Under(this.getReduxData().matchData?.teamTwoName)
          );
        } else {
          this.setTeamsData(1);
          this.glDispatch(
            setShowInnings3Under(this.getReduxData().matchData?.teamOneName)
          );
        }

        this.glDispatch(setCurrentInningsNumber(3));
        this.glDispatch(
          setCurrentInningsBalls(this.getReduxData().ballsData?.inning3Balls)
        );
        this.calculateBalls({
          data: this.getReduxData().ballsData?.inning3Balls,
        });
        this.glDispatch(
          setAllInningsData({
            ...this.getReduxData().matchInningsData,
            thirdInningsData: {
              overs:
                this.getReduxData().currentOverNumber
                  .completedBallsInCurrentOver >=
                this.getReduxData().ballsPerOver
                  ? `${this.getReduxData().currentOverNumber.completeOvers}.0`
                  : `${this.getReduxData().currentOverNumber.completeOvers}.${
                      this.getReduxData().currentOverNumber
                        .completedBallsInCurrentOver
                    }`,
              score: this.getReduxData().currentInningScore,
              wickets: this.getReduxData().outPlayersList.length,
            },
          })
        );
      }
      if (this.getReduxData().ballsData?.inning4Balls?.length > 0) {
        if (this.getReduxData().matchData.isFollowon == 1) {
          this.setTeamsData(1);
          this.glDispatch(
            setShowInnings4Under(this.getReduxData().matchData?.teamOneName)
          );
        } else {
          this.setTeamsData(2);
          this.glDispatch(
            setShowInnings4Under(this.getReduxData().matchData?.teamTwoName)
          );
        }

        this.glDispatch(setCurrentInningsNumber(4));
        this.glDispatch(
          setCurrentInningsBalls(this.getReduxData().ballsData?.inning4Balls)
        );
        this.calculateBalls({
          data: this.getReduxData().ballsData?.inning4Balls,
        });
        this.glDispatch(
          setAllInningsData({
            ...this.getReduxData().matchInningsData,
            fourthInningsData: {
              overs:
                this.getReduxData().currentOverNumber
                  .completedBallsInCurrentOver >=
                this.getReduxData().ballsPerOver
                  ? `${this.getReduxData().currentOverNumber.completeOvers}.0`
                  : `${this.getReduxData().currentOverNumber.completeOvers}.${
                      this.getReduxData().currentOverNumber
                        .completedBallsInCurrentOver
                    }`,
              score: this.getReduxData().currentInningScore,
              wickets: this.getReduxData().outPlayersList.length,
            },
          })
        );
      }
    }
  }

  getSelectedBowlerData({ id }: { id: number }) {
    let bowler: Bowler = {
      id: null,
      name: "",
      balls: 0,
      maiden: 0,
      runs: 0,
      wickets: 0,
      economy: "0.00",
    };

    const currentInningsBalls = this.getReduxData().currentInningsBalls;

    const currentBowlerData = currentInningsBalls?.filter(
      (item) => item?.bowler === id
    );

    bowler.id = id;
    bowler.name = this.getReduxData().bowlingTeamPlayers?.[`${id}`];

    currentBowlerData?.map((item) => {
      if (item?.ballType !== "Auto Comment Ball") {
        bowler.wickets +=
          item?.outPerson > 0 &&
          !wicketsArray
            .filter((w) =>
              ["mk", "ro", "rto", "obf", "to", "hbt", "hdb"].includes(w.id)
            )
            .map((el) => el.value)
            .includes(item?.outMethod)
            ? 1
            : 0;

        bowler.runs += ["No Ball Leg Bye", "No Ball Bye"].includes(
          item?.ballType
        )
          ? 1
          : 0;

        bowler.runs += this.goodBallsBowlerRunsArr.includes(item?.ballType)
          ? item?.runs
          : 0;

        bowler.balls += this.goodBallsBowlerArr?.includes(item?.ballType)
          ? 1
          : 0;
      }
    });

    // Maiden

    bowler.maiden = this.calculateMaidenOver({
      overs: currentBowlerData,
      goodBallsBowlerMaidensArr: this.goodBallsBowlerMaidensArr,
    });

    if (bowler?.runs > 0 && bowler?.balls > 0) {
      bowler.economy = (
        (bowler.runs * this.getReduxData().ballsPerOver) /
        bowler.balls
      ).toFixed(2);
    } else bowler.economy = "0.00";

    return bowler;
  }

  checkBowlerMaxOvers({ bowlerId }: { bowlerId: number }) {
    const tempAveOvers = this.getReduxData()?.matchData?.overs / 5;
    let totalBalls = 0;

    if (this.getReduxData().currentInningsBalls) {
      this.getReduxData().currentInningsBalls?.map((eachBall) => {
        if (eachBall.bowler === bowlerId) {
          if (this.goodBallsBowlerArr.includes(eachBall.ballType)) {
            totalBalls += 1;
          }
        }
      });
    }

    let overs = "0.0";
    if (totalBalls != 0) {
      overs = "" + Math.floor(totalBalls / this.getReduxData().ballsPerOver);
      overs += "." + (totalBalls % this.getReduxData().ballsPerOver);
    }

    if (Math.ceil(tempAveOvers) <= parseInt(overs)) {
      return true;
    } else return false;
  }

  updateAllInningsData() {
    const currentInningsNumber = this.getReduxData().inningsNumber;
    const startingScore = Number(this.getReduxData().matchData?.startingScore);

    if (currentInningsNumber === 1) {
      this.glDispatch(
        setAllInningsData({
          ...this.getReduxData().matchInningsData,
          firstInningsData: {
            overs:
              this.getReduxData().currentOverNumber
                .completedBallsInCurrentOver >= this.getReduxData().ballsPerOver
                ? `${this.getReduxData().currentOverNumber.completeOvers}.0`
                : `${this.getReduxData().currentOverNumber.completeOvers}.${
                    this.getReduxData().currentOverNumber
                      .completedBallsInCurrentOver
                  }`,
            score:
              this.getReduxData().matchData?.seriesType === "PairCricket"
                ? startingScore + Number(this.getReduxData().currentInningScore)
                : this.getReduxData().currentInningScore,
            wickets: this.getReduxData().outPlayersList.length,
          },
        })
      );
    } else if (currentInningsNumber === 2) {
      this.glDispatch(
        setAllInningsData({
          ...this.getReduxData().matchInningsData,
          secondInningsData: {
            overs:
              this.getReduxData().currentOverNumber
                .completedBallsInCurrentOver >= this.getReduxData().ballsPerOver
                ? `${this.getReduxData().currentOverNumber.completeOvers}.0`
                : `${this.getReduxData().currentOverNumber.completeOvers}.${
                    this.getReduxData().currentOverNumber
                      .completedBallsInCurrentOver
                  }`,
            score:
              this.getReduxData().matchData?.seriesType === "PairCricket"
                ? startingScore + Number(this.getReduxData().currentInningScore)
                : this.getReduxData().currentInningScore,
            wickets: this.getReduxData().outPlayersList.length,
          },
        })
      );
    } else if (currentInningsNumber === 3) {
      this.glDispatch(
        setAllInningsData({
          ...this.getReduxData().matchInningsData,
          thirdInningsData: {
            overs:
              this.getReduxData().currentOverNumber
                .completedBallsInCurrentOver >= this.getReduxData().ballsPerOver
                ? `${this.getReduxData().currentOverNumber.completeOvers}.0`
                : `${this.getReduxData().currentOverNumber.completeOvers}.${
                    this.getReduxData().currentOverNumber
                      .completedBallsInCurrentOver
                  }`,
            score: this.getReduxData().currentInningScore,
            wickets: this.getReduxData().outPlayersList.length,
          },
        })
      );
    } else if (currentInningsNumber === 4) {
      this.glDispatch(
        setAllInningsData({
          ...this.getReduxData().matchInningsData,
          fourthInningsData: {
            overs:
              this.getReduxData().currentOverNumber
                .completedBallsInCurrentOver >= this.getReduxData().ballsPerOver
                ? `${this.getReduxData().currentOverNumber.completeOvers}.0`
                : `${this.getReduxData().currentOverNumber.completeOvers}.${
                    this.getReduxData().currentOverNumber
                      .completedBallsInCurrentOver
                  }`,
            score: this.getReduxData().currentInningScore,
            wickets: this.getReduxData().outPlayersList.length,
          },
        })
      );
    }
  }

  async editStrikerAndNonStriker({
    newPlayerId,
    playerRole,
  }: {
    newPlayerId: number;
    playerRole: string;
  }) {
    const { actionsBeforeBall } = this.getReduxData();

    let temp: Batsman;
    let strikerDetails = { ...this.getReduxData().striker };
    let nonStrikerDetails = { ...this.getReduxData().nonStriker };
    const currentInningBalls = [...this.getReduxData().currentInningsBalls];

    let updatedCurrentInningBalls = [];

    let updatedBallsArray = [];

    if (playerRole == SELECT_BATTER) {
      temp = { ...strikerDetails };
      strikerDetails.id = newPlayerId;
      strikerDetails.name =
        this.getReduxData().battingTeamPlayers?.[newPlayerId];

      this.glDispatch(setStriker(strikerDetails));
    } else {
      temp = { ...nonStrikerDetails };
      nonStrikerDetails.id = newPlayerId;
      nonStrikerDetails.name =
        this.getReduxData().battingTeamPlayers?.[newPlayerId];

      this.glDispatch(setNonStriker(nonStrikerDetails));
    }

    for (let i = 0; i < currentInningBalls.length; i++) {
      const tempBall = { ...currentInningBalls[i], actionsBeforeBall };

      if (tempBall?.batsman === temp?.id) {
        tempBall.batsman = newPlayerId;
        tempBall.isSaved = false;
        updatedBallsArray.push(tempBall);
      }

      if (tempBall?.runner === temp?.id) {
        tempBall.runner = newPlayerId;
        tempBall.isSaved = false;
        updatedBallsArray.push(tempBall);
      }

      if (tempBall?.ballType === "Auto Comment Ball") {
        const batsmanName = temp?.name + "</b>";

        if (
          tempBall?.comment &&
          tempBall?.comment?.includes(batsmanName.trim())
        ) {
          const response = glUnwrapResult(
            await this.glDispatch(
              getPlayerStatsThunk({
                playerId: Number(newPlayerId),
                seriesType: this.getReduxData().matchData?.seriesType,
              })
            )
          );

          if (response?.responseState) {
            let comment =
              response?.data?.battingStats?.length > 0
                ? `<b>${
                    this.getReduxData().battingTeamPlayers?.[newPlayerId]
                  }</b>, comes to the crease. </br> MAT:${
                    response?.data?.battingStats?.[0]?.matches
                  } | RUNS:${
                    response?.data?.battingStats?.[0]?.runsScored
                  } | AVG:${battingAverage({
                    runsScored: response?.data?.battingStats?.[0]?.runsScored,
                    innings: response?.data?.battingStats?.[0]?.innings,
                    notOuts: response?.data?.battingStats?.[0]?.notOuts,
                  })} | HR:${response?.data?.battingStats?.[0]?.highestScore}`
                : `<b>${
                    this.getReduxData().battingTeamPlayers?.[newPlayerId]
                  }</b>, comes to the crease.`;

            tempBall.comment = comment;
            tempBall.isSaved = false;
            tempBall.ballRequestFrom = "ChangeBatsmanBallApp";
          }

          updatedBallsArray.push(tempBall);
        }
      }

      updatedCurrentInningBalls.push(tempBall);
    }

    this.glDispatch(setCurrentInningsBalls(updatedCurrentInningBalls));

    if (this.getReduxData().inningsNumber === 4) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning4Balls: updatedCurrentInningBalls,
        })
      );
    }
    if (this.getReduxData().inningsNumber === 3) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning3Balls: updatedCurrentInningBalls,
        })
      );
    }
    if (this.getReduxData().inningsNumber === 2) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning2Balls: updatedCurrentInningBalls,
        })
      );
    }
    if (this.getReduxData().inningsNumber === 1) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning1Balls: updatedCurrentInningBalls,
        })
      );
    }

    /** Save balls API */

    if (updatedBallsArray?.length > 0) {
      await this.saveBallsInSever(updatedBallsArray);
      triggerForceUpdateForCreateBall();
    }
  }

  async editBowlerAndPrevBowler({
    newPlayerId,
    playerRole,
    selectedOver,
  }: {
    newPlayerId: number;
    playerRole: string;
    selectedOver: string;
  }) {
    const {
      actionsBeforeBall,
      actionsData,
      striker,
      nonStriker,
      bowler,
      showBowlerRunup,
    } = this.getReduxData();
    let temp: Bowler;
    let bowlerDetails = { ...this.getReduxData().bowler };
    let prevBowlerDetails = { ...this.getReduxData().prevBowler };
    const currentInningBalls = [...this.getReduxData().currentInningsBalls];
    let updatedCurrentInningBalls = [];
    let updatedBallsArray = [];

    let ballObject;

    if (
      actionsData?.enableCaptureBallRunup &&
      !showBowlerRunup &&
      playerRole === SELECT_BOWLER
    ) {
      glDispatch(setShowBowlerRunup(true));

      const isSuperOverStarted = this.getReduxData().isSuperOverClicked;

      const firstInningSuperOverBalls = checkIsSuperOverBallsPresent({
        data: this.getReduxData().ballsData?.inning1Balls,
      });

      const secondInningSuperOverBalls = checkIsSuperOverBallsPresent({
        data: this.getReduxData().ballsData?.inning2Balls,
      });

      const prevBallObject = isSuperOverStarted
        ? this.getReduxData().inningsNumber === 1 &&
          firstInningSuperOverBalls?.length == 0
          ? firstInningSuperOverBalls?.[firstInningSuperOverBalls?.length - 1]
          : this.getReduxData().inningsNumber === 2 &&
            secondInningSuperOverBalls?.length == 0
          ? secondInningSuperOverBalls?.[secondInningSuperOverBalls?.length - 1]
          : this.getReduxData().currentRunningOver[
              this.getReduxData().currentRunningOver?.length - 1
            ]
        : this.getReduxData().currentRunningOver[
            this.getReduxData().currentRunningOver?.length - 1
          ];

      let ballNumber: number = prevBallObject?.ball;
      let currentOverNumber;

      currentOverNumber = this.getReduxData().currentOverNumber.completeOvers;

      if (!_.isEmpty(prevBallObject)) {
        if (this.goodBallsArr.includes(prevBallObject?.ballType)) {
          const currentRunningOverGoodBalls =
            this.getReduxData().currentRunningOver?.filter((item) =>
              this.goodBallsArr.includes(item?.ballType)
            );

          if (
            // this.getReduxData().currentRunningOver?.length ===
            currentRunningOverGoodBalls?.length ===
              this.getReduxData().ballsPerOver &&
            !!this.getReduxData().currentInningsBalls[
              this.getReduxData().currentInningsBalls?.length - 1
            ]?.outMethod
          ) {
            /** If the player is out at the over last ball then this condition works */
            ballNumber = prevBallObject?.ball;
            overNumber = prevBallObject?.over;
          } else {
            ballNumber += 1;
          }
        } else {
          if (prevBallObject?.ballType !== "Good Ball") {
            if (
              this.getReduxData().matchData?.seriesType === "PairCricket" &&
              prevBallObject?.ball == 0
            ) {
              ballNumber = 1;
            } else {
              ballNumber = prevBallObject?.ball;
            }
          }
          // else {
          //   ballNumber = 0;
          // }
        }
      } else {
        // if (!prevBallObject) ballNumber = 0;
        // else
        ballNumber = 1;
      }

      ballObject = {
        ball: ballNumber,
        ballId: 0,
        ballRequestFrom: "fromCreateBall",
        ballType: "Bowler Run-up Stop",
        ballInstance: prevBallObject?.ballInstance,
        batsman: striker?.id,
        bowler: bowler?.id,
        clientId: getClientId({
          matchId: this.getReduxData().selectedFixtureDetails?.matchId,
        }),
        comment: "",
        inningsNumber: this.getReduxData().inningsNumber,
        isFour: false,
        isSaved: false,
        isSix: false,
        noBallCustomRuns: this.getReduxData().noballRuns,
        outMethod: "",
        outPerson: 0,
        over: currentOverNumber,
        runner: nonStriker?.id,
        runs: 0,
        seriesType: this.getReduxData().matchData?.seriesType,
        wicketTaker1: 0,
        wicketTaker2: 0,
        actionsBeforeBall: this.getActionLogWithClientId(
          Number(
            getClientId({
              matchId: this.getReduxData().selectedFixtureDetails?.matchId,
            })
          )
        ),
      };
    }

    if (playerRole === SELECT_BOWLER) {
      temp = { ...bowlerDetails };
      bowlerDetails.id = newPlayerId;
      bowlerDetails.name =
        this.getReduxData().bowlingTeamPlayers?.[newPlayerId];

      this.glDispatch(setBowler(bowlerDetails));
    } else {
      temp = { ...prevBowlerDetails };
      prevBowlerDetails.id = newPlayerId;
      prevBowlerDetails.name =
        this.getReduxData().bowlingTeamPlayers?.[newPlayerId];

      this.glDispatch(setPrevBowler(prevBowlerDetails));
    }

    for (let i = 0; i < currentInningBalls.length; i++) {
      const tempBall = { ...currentInningBalls[i], actionsBeforeBall };
      if (selectedOver === CURRENT_OVER) {
        if (
          tempBall?.bowler === temp?.id &&
          tempBall?.over ===
            this.getReduxData().currentOverNumber.completeOvers &&
          tempBall?.ballType !== "Auto Comment Ball"
        ) {
          tempBall.bowler = newPlayerId;
          tempBall.isSaved = false;
          tempBall.ballRequestFrom = "ChangeBowlerOverApp";
          if (tempBall?.wicketTaker1 === newPlayerId) {
            tempBall.wicketTaker1 = newPlayerId;
          }
          if (tempBall?.wicketTaker2 === newPlayerId) {
            tempBall.wicketTaker2 = newPlayerId;
          }
          updatedBallsArray.push(tempBall);
        }
      } else {
        if (
          tempBall?.bowler === temp?.id &&
          tempBall?.ballType !== "Auto Comment Ball"
        ) {
          tempBall.bowler = newPlayerId;
          tempBall.ballRequestFrom = "ChangeBowlerOverApp";
          if (tempBall?.wicketTaker1 === temp?.id)
            tempBall.wicketTaker1 = newPlayerId;
          if (tempBall?.wicketTaker2 === temp?.id)
            tempBall.wicketTaker2 = newPlayerId;
          tempBall.isSaved = false;

          updatedBallsArray.push(tempBall);
        }
      }
      if (tempBall?.ballType === "Auto Comment Ball") {
        const bowlerName = temp?.name + "</b>";
        if (tempBall.comment && tempBall.comment.includes(bowlerName.trim())) {
          tempBall.comment = `<b>${
            this.getReduxData().bowlingTeamPlayers?.[newPlayerId]
          }</b>, comes into the attack.`;
          tempBall.isSaved = false;
          tempBall.ballRequestFrom = "ChangeBatsmanBallApp";

          updatedBallsArray.push(tempBall);
        }
      }

      updatedCurrentInningBalls.push(tempBall);
    }

    ballObject && updatedCurrentInningBalls?.push(ballObject);

    this.glDispatch(setCurrentInningsBalls(updatedCurrentInningBalls));

    if (this.getReduxData().inningsNumber === 4) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning4Balls: updatedCurrentInningBalls,
        })
      );
    }
    if (this.getReduxData().inningsNumber === 3) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning3Balls: updatedCurrentInningBalls,
        })
      );
    }
    if (this.getReduxData().inningsNumber === 2) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning2Balls: updatedCurrentInningBalls,
        })
      );
    }
    if (this.getReduxData().inningsNumber === 1) {
      this.glDispatch(
        setBallsData({
          ...this.getReduxData().ballsData,
          inning1Balls: updatedCurrentInningBalls,
        })
      );
    }

    this.calculateStrikerNonStrikerAndBowlingData({
      data: this.getReduxData().currentInningsBalls,
    });

    /** Save balls API */

    if (updatedBallsArray?.length > 0) {
      await this.saveBallsInSever(
        ballObject
          ? [...(updatedBallsArray ?? []), ballObject]
          : updatedBallsArray
      );
    } else {
      ballObject && (await this.saveBallsInSever([ballObject]));
    }
    triggerForceUpdateForCreateBall();
  }

  checkIsSuperOver(): boolean {
    const reduxData = this.getReduxData();
    const { inningsNumber } = reduxData;

    if (inningsNumber === 2) {
      const { firstInningsData, secondInningsData } =
        reduxData.matchInningsData || {};

      const seriesType = reduxData?.matchData?.seriesType;

      const inningsKey =
        reduxData.inningsNumber == 1 ? "firstInningsData" : "secondInningsData";

      const isScoreTied = (): boolean =>
        Number(firstInningsData?.score) == Number(secondInningsData?.score) &&
        this.getReduxData().ballsData?.inning1Balls?.length > 0 &&
        this.getReduxData().ballsData?.inning2Balls?.length > 0;

      const areAllWicketsDown = (): boolean =>
        (Object.keys(reduxData?.battingTeamPlayers ?? {})?.length ?? 0) - 1 ==
        secondInningsData?.wickets;

      const isOverMatch = (overs: number): boolean =>
        (seriesType == "100b" ? Number(overs) * 5 : Number(overs)) ==
        Number(
          getOverNumber({
            actionsData: reduxData.actionsData,
            ballsData: reduxData.ballsData,
            goodBallsArr: this.goodBallsArr,
            inningsKey,
            seriesType,
            // isSuperOver: true,
            isSuperOver: reduxData.isSuperOverClicked,
          })
        );

      const isSuperOverTriggered = (): boolean => {
        const firstInningSuperOverBalls =
          reduxData?.ballsData?.inning1Balls?.filter(
            (item) => item?.isSuperOver === 1
          );

        const firstInningLastBallObject =
          firstInningSuperOverBalls?.[firstInningSuperOverBalls?.length - 1];

        const secondInningSuperOverLatestGoodBalls =
          reduxData?.ballsData?.inning2Balls?.filter(
            (item) =>
              item?.isSuperOver === 1 &&
              this.goodBallsArr?.includes(item?.ballType) &&
              firstInningLastBallObject?.over === item?.over
          );

        const ballsPerOver = seriesType == "100b" ? 5 : 6;

        return (
          isScoreTied() &&
          (areAllWicketsDown() ||
            secondInningSuperOverLatestGoodBalls?.length === ballsPerOver)
        );
      };

      const isRevisedTargetMatch = (): boolean =>
        Number(reduxData.matchData?.t2Target - 1) ==
          Number(secondInningsData?.score) || areAllWicketsDown();

      if (this.getReduxData().matchData?.seriesType == "Test") return false;

      if (reduxData.isSuperOverClicked) {
        return isSuperOverTriggered();
      } else if (
        !!reduxData.matchData?.t2RevisedOvers &&
        !!reduxData.matchData?.t2Target
      ) {
        return (
          isRevisedTargetMatch() &&
          isOverMatch(Number(reduxData.matchData.t2RevisedOvers))
        );
      } else {
        return (
          isScoreTied() &&
          (areAllWicketsDown() ||
            isOverMatch(Number(reduxData.matchData?.overs)))
        );
      }
    }

    return false;
  }

  async onClickStartNextInnings({
    inningsNumber = 2,
  }: {
    inningsNumber?: number;
  }) {
    this.glDispatch(setCurrentInningsNumber(inningsNumber));
    this.glDispatch(setCurrentInningsScore(0));
    this.glDispatch(
      setStriker({
        id: null,
        name: "",
        balls: 0,
        runs: 0,
        "4s": 0,
        "6s": 0,
        sr: 0.0,
      })
    );
    this.glDispatch(
      setNonStriker({
        id: null,
        name: "",
        balls: 0,
        runs: 0,
        "4s": 0,
        "6s": 0,
        sr: 0.0,
      })
    );
    this.glDispatch(
      setBowler({
        id: null,
        name: "",
        balls: 0,
        maiden: 0,
        runs: 0,
        wickets: 0,
        economy: "0.00",
      })
    );
    this.glDispatch(
      setPrevBowler({
        id: null,
        name: "",
        balls: 0,
        maiden: 0,
        runs: 0,
        wickets: 0,
        economy: "0.00",
      })
    );
    if (this.getReduxData().isSuperOverClicked) {
      this.glDispatch(
        setCurrentInningsBalls([...this.getReduxData().ballsData.inning2Balls])
      );
    } else {
      this.glDispatch(setCurrentInningsBalls([]));
    }
    this.glDispatch(setOutPlayersList([]));
    this.glDispatch(setCurrentRunningOver([]));
    this.glDispatch(
      setCurrentRunningOverNumber({
        completeOvers: 0,
        completedBallsInCurrentOver: 0,
      })
    );
    if (this.getReduxData().isSecondInningsClicked)
      this.glDispatch(setIsSecondInningsClicked(false));
    else if (this.getReduxData().isThirdInningsClicked)
      this.glDispatch(setIsThirdInningsClicked(false));
    else if (this.getReduxData().isFourthInningsClicked)
      this.glDispatch(setIsFourthInningsClicked(false));
    if (inningsNumber == 2) {
      if (this.getReduxData().isSuperOverClicked) {
        const firstInningSuperOverBalls = checkIsSuperOverBallsPresent({
          data: this.getReduxData().ballsData.inning1Balls,
        });

        const lastBallObject =
          firstInningSuperOverBalls?.[firstInningSuperOverBalls?.length - 1];

        if (
          isItemPresentInObject({
            obj: this.getReduxData().matchData?.players1,
            itemToCheck: lastBallObject?.bowler,
          })
        ) {
          this.glDispatch(
            setBattingTeamName(this.getReduxData().matchData?.teamOneName)
          );
          this.glDispatch(
            setBowlingTeamName(this.getReduxData().matchData?.teamTwoName)
          );
          this.glDispatch(
            setBattingTeamPlayers(this.getReduxData().matchData?.players1)
          );
          this.glDispatch(
            setBowlingTeamPlayers(this.getReduxData().matchData?.players2)
          );
          this.glDispatch(
            setPlayersBattingOrder(
              this.getReduxData().matchData?.players1BattingOrder
            )
          );
        } else {
          this.glDispatch(
            setBattingTeamName(this.getReduxData().matchData?.teamTwoName)
          );
          this.glDispatch(
            setBowlingTeamName(this.getReduxData().matchData?.teamOneName)
          );
          this.glDispatch(
            setBattingTeamPlayers(this.getReduxData().matchData?.players2)
          );
          this.glDispatch(
            setBowlingTeamPlayers(this.getReduxData().matchData?.players1)
          );
          this.glDispatch(
            setPlayersBattingOrder(
              this.getReduxData().matchData?.players2BattingOrder
            )
          );
        }
      } else {
        this.glDispatch(
          setBattingTeamName(this.getReduxData().matchData?.teamTwoName)
        );
        this.glDispatch(
          setBowlingTeamName(this.getReduxData().matchData?.teamOneName)
        );
        this.glDispatch(
          setBattingTeamPlayers(this.getReduxData().matchData?.players2)
        );
        this.glDispatch(
          setBowlingTeamPlayers(this.getReduxData().matchData?.players1)
        );
        this.glDispatch(
          setPlayersBattingOrder(
            this.getReduxData().matchData?.players2BattingOrder
          )
        );
      }
    }

    /** Call the dlTargetInnings API after 1st innings */

    if (
      this.getReduxData().matchData?.isDls &&
      !this.getReduxData().isSuperOverClicked
    ) {
      await Promise.all([
        await this.glDispatch(
          dlTargetInning1Thunk({
            clubId: Number(this.getReduxData().selectedFixtureDetails?.clubId),
            matchId: Number(
              this.getReduxData().selectedFixtureDetails?.matchId
            ),
            t1FinalScore: Number(
              this.getReduxData().matchInningsData?.firstInningsData?.score
            ),
          })
        ),
        await glDispatch(
          getLiveMatchInfoThunk({
            clubId: Number(this.getReduxData().selectedFixtureDetails?.clubId),
            matchId: Number(
              this.getReduxData().selectedFixtureDetails?.matchId
            ),
          })
        ),
      ]);
    }

    triggerForceUpdateForCreateBall();
  }

  /** 2X Innings */
   startSecondInningsIn2XSeries() {
   
    if (this.getReduxData().matchData?.seriesType === "2X") {
      const inning1GoodBalls =
      this.getReduxData().ballsData?.inning1Balls?.filter((item) =>
        this.goodBallsArr.includes(item?.ballType)
    );
   
    const noOfBalls =
    this.getReduxData().matchData?.overs * this.getReduxData().ballsPerOver;
   
    const halfBalls = Math.floor(noOfBalls / 2);
    const playersLength = Object.keys(this.getReduxData().battingTeamPlayers).length;
    console.log("playersLength",playersLength);
    console.log("this.getReduxData().inningsNumber ",this.getReduxData().inningsNumber,this.getReduxData().matchInningsData?.firstInningsData?.wickets ,playersLength - 1,this.getReduxData().ballsData?.inning2Balls?.length);
   
      if (
        (this.getReduxData().inningsNumber === 1 &&
          inning1GoodBalls?.length === halfBalls &&
          this.getReduxData().ballsData?.inning2Balls?.length === 0) ||
        (this.getReduxData().inningsNumber === 1 &&
          inning1GoodBalls?.length <= halfBalls && this.getReduxData().matchInningsData?.firstInningsData?.wickets ===
          playersLength - 1 &&
          this.getReduxData().ballsData?.inning2Balls?.length === 0)
      ) {
        return true;
      }
    }
 
    return false;
  }
 

  showContinueFirstInningsButton() {
    const halfBalls = getHalfBallsLength({
      overs: this.getReduxData().matchData.overs,
      ballsPerOver: this.getReduxData().ballsPerOver,
    });

    const inning2GoodBalls =
      this.getReduxData().ballsData?.inning2Balls?.filter((item) =>
        this.goodBallsArr.includes(item?.ballType)
      );

    if (
      (this.getReduxData().inningsNumber === 2 &&
        inning2GoodBalls?.length === halfBalls &&
        !this.getReduxData().isContinueSecondInnings &&
        this.getReduxData().matchInningsData?.firstInningsData?.wickets !==
          Object.keys(this.getReduxData().matchData?.players1).length - 1) ||
      (this.getReduxData().inningsNumber === 2 &&
        this.getReduxData().matchInningsData?.secondInningsData?.wickets ===
          Object.keys(this.getReduxData().matchData?.players2).length - 1)
    ) {
      return true;
    }

    return false;
  }

  showContinueSecondInningsButton() {
    const ballsPerOverUtils =
      this.getReduxData().matchData?.seriesType == "100b" ? 5 : 6;

    const lastBallObject =
      this.getReduxData().currentInningsBalls?.[
        this.getReduxData().currentInningsBalls?.length - 1
      ];

    const latestOver = this.getReduxData().currentInningsBalls?.filter(
      (item) =>
        this.goodBallsArr.includes(item?.ballType) &&
        item?.over == lastBallObject?.over
    );

    const currentOverNumber = lastBallObject?.over;

    const ballsInCurrentOver =
      latestOver?.length == 0
        ? 0
        : latestOver
            ?.slice()
            .reverse()
            .find((ball) => this.goodBallsArr.includes(ball.ballType))?.ball;

    if (
      (this.getReduxData().inningsNumber === 1 &&
        !this.getReduxData().isContinueSecondInnings &&
        this.getReduxData().matchInningsData?.firstInningsData?.wickets ===
          Object.keys(this.getReduxData().matchData?.players1 ?? {})?.length -
            1) ||
      (ballsInCurrentOver >=
        (this.getReduxData().ballsPerOver ?? ballsPerOverUtils) &&
        // !isContinueSecondInnings &&
        this.getReduxData().inningsNumber == 1 &&
        `${currentOverNumber + 1}.0` ==
          `${this.getReduxData().matchData?.overs}.0`)
    ) {
      return true;
    }

    return false;
  }

  onPressContinueFirstInnings() {
    this.glDispatch(setIsContinueFirstInnings(true));
    this.glDispatch(
      setBattingTeamPlayers(this.getReduxData().matchData?.players1)
    );
    this.glDispatch(
      setBattingTeamName(this.getReduxData().matchData?.teamOneName)
    );
    this.glDispatch(
      setBowlingTeamName(this.getReduxData().matchData?.teamTwoName)
    );
    this.glDispatch(
      setPlayersBattingOrder(this.getReduxData().matchData.players1BattingOrder)
    );
    this.glDispatch(
      setBowlingTeamPlayers(this.getReduxData().matchData?.players2)
    );
    this.glDispatch(setCurrentInningsNumber(1));
    this.glDispatch(
      setCurrentInningsBalls(this.getReduxData().ballsData?.inning1Balls)
    );
    this.calculateBalls({
      data: this.getReduxData().ballsData?.inning1Balls,
    });
    triggerForceUpdateForCreateBall();
  }

  onPressContinueSecondInnings() {
    this.glDispatch(setIsContinueSecondInnings(true));
    this.glDispatch(
      setBattingTeamPlayers(this.getReduxData().matchData?.players2)
    );
    this.glDispatch(
      setBattingTeamName(this.getReduxData().matchData?.teamTwoName)
    );
    this.glDispatch(
      setBowlingTeamName(this.getReduxData().matchData?.teamOneName)
    );
    this.glDispatch(
      setPlayersBattingOrder(
        this.getReduxData().matchData?.players2BattingOrder
      )
    );
    this.glDispatch(
      setBowlingTeamPlayers(this.getReduxData().matchData?.players1)
    );
    this.glDispatch(setCurrentInningsNumber(2));
    this.glDispatch(
      setCurrentInningsBalls(this.getReduxData()?.ballsData?.inning2Balls)
    );
    this.calculateBalls({
      data: this.getReduxData().ballsData?.inning2Balls,
    });
    triggerForceUpdateForCreateBall();
  }

  getTeamNameByPlayerId(playerId: number) {
    const data = this.getReduxData().matchData;
    // Check if player ID exists in team 1
    if (data?.players1?.hasOwnProperty(playerId)) {
      return data.teamOneName;
    }

    // Check if player ID exists in team 2
    if (data?.players2?.hasOwnProperty(playerId)) {
      return data.teamTwoName;
    }

    // Return null if the player ID doesn't exist in either team
    return null;
  }

  getClientIdFromBallsData() {
    const ballsData = this.getReduxData()?.ballsData;
    const { inning1Balls, inning2Balls, inning3Balls, inning4Balls } =
      ballsData;

    const clientIds = [
      ...inning1Balls,
      ...inning2Balls,
      ...inning3Balls,
      ...inning4Balls,
    ].map((ball) => {
      if (ball.isSaved) {
        return ball.clientId;
      }
    });

    this.glDispatch(setupdatedBallsInServerClientIds(clientIds as number[]));
  }

  getRunsWithWideOrNoBall(ballType: string) {
    const { noballRuns, wideBallRuns } = this.getReduxData().actionsData;
    let runs = 0;
    if (ballType == "Wide" || ballType == "Good Wide") {
      runs = runs + (Number(wideBallRuns ?? 1) - 1);
    } else if (
      [
        "No Ball",
        "No Ball of Bat",
        "Good No Ball",
        "No Ball Bye",
        "Good No Ball Bye",
        "No Ball Leg Bye",
        "Good No Ball Leg Bye",
        "Good No Ball of Bat",
      ].includes(ballType)
    ) {
      runs = runs + (Number(noballRuns ?? 1) - 1);
    }
    return runs ?? 0;
  }
}
