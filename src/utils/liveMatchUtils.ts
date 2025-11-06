import { Alert, Linking, Platform } from "react-native";
import RNFS from "react-native-fs";
import Orientation from "react-native-orientation-locker";
import { check, PERMISSIONS, request, RESULTS } from "react-native-permissions";
import { ScoreCardController } from "../controllers/ScoreCardController";
import { StreamingController } from "../controllers/StreamingController";
import { MatchData } from "../interfaces/ScoringInterface";
import NativeModuleIntegration from "../NativeModule/NativeModuleIntegration";
import { setSelectedFixtureInStore } from "../store/slices/continueScoringSlice";
import { setSelectedLeague } from "../store/slices/leaguesSlice";
import { MyMatch } from "../store/slices/liveScoringSlice";
import { setSelectedMatch } from "../store/slices/myMatchesSlice";
import { clearScorecardData } from "../store/slices/scoreCardSlice";
import { dispatch } from "../store/store";
import { customEvent } from "./analytics/analytics";
import {
  mobileEventCreateSuccessful,
  mobileEventCreateUnsuccessful,
  mobileLinkedEventCreateSuccessful,
  mobileLinkedEventCreateUnsuccessful,
  resumeMobileStreaming,
  startMobileStreaming,
} from "./analytics/analyticsEvents";
import { removeRTMPPrefix } from "./commentUtils";
import { glDispatch } from "./perf-improvement/gl-redux/gl-redux";
import {
  LIVE_GAMES,
  MY_MATCHES_SCREEN,
  MY_STREAMS_SCREEN,
  OTHER_GAMES_SCREEN,
  OTHER_STREAM_SCREEN,
  OVERLAY_CONTROLS,
  PICK_FROM_WHERE_YOU_LEFT,
  READY_TO_START_SCREEN,
  READY_TO_STREAM_SCREEN,
  SCORE_CARD_SCREEN,
  SCORING_SCREEN_V1,
  UPCOMING_GAMES,
} from "./strings";

export const streamingController = new StreamingController();

export type ViewType = "scoring" | "streaming";

export interface StreamOptionProps {
  started?: boolean;
  onClose?: () => void;
  selectedFixture: MyMatch;
  navigation?: any;
  type?: ViewType;
  mutate?: () => Promise<void>;
  callback?: (props: StreamOptionProps) => void;
  path?: string;
  onClickNinjaCasterCallback?: (props: StreamOptionProps) => void;
  streamBalance?: number;
  isContinue?: boolean;
  matchType?: string;
  matchData?: MatchData;
  changeTossState?: boolean;
  setLoading?: (loading: boolean) => void;
  isLiveGame?: boolean;
  streamError?: (data: any) => void;
  youtubePublicUrl?: string;
}

export const requestPermissions = async ({
  onClose,
  selectedFixture,
  started,
  mutate,
  path,
  setLoading,
  streamError,
  youtubePublicUrl,
}: StreamOptionProps) => {
  onClose?.();

  setTimeout(async () => {
    const checkAndRequestPermission = async (permission) => {
      const result = await check(permission);

      if (result === RESULTS.GRANTED) {
        return true;
      } else if (result === RESULTS.DENIED) {
        const requestResult = await request(permission);
        return requestResult === RESULTS.GRANTED;
      } else if (result === RESULTS.BLOCKED) {
        Alert.alert(
          "Permission Required",
          "Some permissions are blocked. Please enable them in Settings.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ]
        );
        return false;
      }
      return false;
    };

    const cameraPermission =
      Platform.OS === "ios"
        ? PERMISSIONS.IOS.CAMERA
        : PERMISSIONS.ANDROID.CAMERA;

    const storagePermission =
      Platform.OS === "ios"
        ? PERMISSIONS.IOS.PHOTO_LIBRARY
        : PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE;

    const microphonePermission =
      Platform.OS === "ios"
        ? PERMISSIONS.IOS.MICROPHONE
        : PERMISSIONS.ANDROID.RECORD_AUDIO;

    const hasCamera = await checkAndRequestPermission(cameraPermission);
    const hasStorage =
      Platform.OS === "android" && Platform.Version >= 30
        ? true
        : await checkAndRequestPermission(storagePermission);
    const hasMicrophone = await checkAndRequestPermission(microphonePermission);

    if (hasCamera && hasStorage && hasMicrophone) {
      setLoading?.(true);
      let apiData: MyMatch = {};

      if (started) {
        customEvent({
          event: "resume_mobile_streaming",
          payload: { ...resumeMobileStreaming },
        });
        const res = await streamingController.continueLiveStreamDetails(
          selectedFixture
        );

        if (res?.responseState) {
          customEvent({
            event: "mobile_event_create_successful",
            payload: { ...mobileEventCreateSuccessful },
          });
        } else {
          streamError?.(res);
          customEvent({
            event: "mobile_event_create_unsuccessful",
            payload: { ...mobileEventCreateUnsuccessful },
          });
        }

        apiData = res?.data;
      } else {
        customEvent({
          event: "mobile_stream",
          payload: { ...startMobileStreaming },
        });
        const res = await streamingController.getLiveStreamDetails(
          selectedFixture
        );

        if (res?.responseState) {
          customEvent({
            event: "mobile_linked_event_create_successful",
            payload: { ...mobileLinkedEventCreateSuccessful },
          });
        } else {
          streamError?.(res);
          customEvent({
            event: "mobile_linked_event_create_unsuccessful",
            payload: { ...mobileLinkedEventCreateUnsuccessful },
          });
        }

        apiData = res?.data;
      }

      if (apiData) {
        const overlayURL =
          Platform.OS === "ios"
            ? `https://cricclubs.com/CricClubsLive.do?fixtureId=${apiData?.fixtureId}&clubId=${apiData?.clubId}`
            : `http://overlayscores.cricclubs.com:3000/overlay?fixtureId=${apiData?.fixtureId}&clubId=${apiData?.clubId}`;

        Platform.OS === "ios" && Orientation.lockToLandscape();

        setTimeout(
          () => {
            NativeModuleIntegration.startStreaming(
              apiData?.streamKey,
              removeRTMPPrefix(apiData?.feedUrl ?? apiData?.server ?? ""),
              "com.cricclubs",
              overlayURL,
              "1280 * 720",
              apiData?.youtubePublicUrl ?? youtubePublicUrl,
              path ?? ""
            );
          },
          Platform.OS === "ios" ? 300 : 0
        );

        setTimeout(() => {
          setLoading?.(false);
          mutate?.();
          Platform.OS === "ios" && Orientation.unlockAllOrientations();
        }, 500);
      } else {
        setLoading?.(false);
      }
    } else {
      console.log("Permissions not granted");
    }
  }, 400);
};

const commonStreamOptions = (props: StreamOptionProps) => {
  const { started, onClose, callback, onClickNinjaCasterCallback, isLiveGame } =
    props;

  return [
    {
      title: isLiveGame
        ? "Stream from Phone"
        : started
        ? "Continue Stream"
        : "Stream from Phone",
      action: () => callback?.(props),
      // imageSource: require('../../assets/icons/camera_icon.png'),
    },
    {
      title: isLiveGame
        ? "Stream using Ninja caster"
        : started
        ? "Continue Stream using Ninja caster"
        : "Stream using Ninja caster",
      action: () => onClickNinjaCasterCallback?.(props),
      // imageSource: require('../../assets/icons/ninjacaster-grey_icon.png'),
    },
    {
      title: "About Ninja caster",
      action: () => {
        onClose?.();
        setTimeout(() => {
          Linking.openURL("https://www.ninjacaster.com");
        }, 300);
      },
      // imageSource: require('../../assets/icons/ninjacaster-grey_icon.png'),
    },
  ];
};

const streamOptions = (props: StreamOptionProps) => {
  const { onClose, selectedFixture, navigation, mutate } = props;
  return [
    ...commonStreamOptions(props),
    {
      title: "Play Video",
      action: () => {
        const youtubeUrl = selectedFixture?.youtubePublicUrl;
        Linking.openURL(youtubeUrl);
      },
      // imageSource: require('../../assets/icons/youtube_gray_icon.png'),
    },
    {
      title: "Delete Video",
      action: async () => {
        onClose?.();
        await streamingController.deleteVideo(selectedFixture);
        mutate?.();
      },
      // imageSource: require('../../assets/icons/delete_gray_icon.png'),
    },
    {
      title: "Overlay Controls",
      action: () => {
        dispatch(setSelectedMatch(selectedFixture));
        navigation.navigate(OVERLAY_CONTROLS);
      },
      // imageSource: require('../../assets/icons/gaming_console_gray_icon.png'),
    },
    {
      title: "Cancel",
      action: onClose,
      // imageSource: require('../../assets/icons/cancel_icon.png'),
    },
  ];
};

export const getActionSheetItems = (props: StreamOptionProps) => {
  const { type, navigation, selectedFixture, onClose, matchType } = props;
  const scoreCardController = new ScoreCardController();

  return type === "scoring"
    ? {
        [PICK_FROM_WHERE_YOU_LEFT]: [
          {
            title: "Continue Scoring",
            action: () => {
              glDispatch(setSelectedFixtureInStore(selectedFixture));
              navigation.navigate(SCORING_SCREEN_V1);
            },
          },
          {
            title: "Change Scorer",
            action: () => {
              navigation.navigate("ChangeScorerScreen", {
                selectedFixture,
              });
            },
          },
          {
            title: "Update Match Summary",
            action: () => {
              dispatch(setSelectedMatch(selectedFixture));
              dispatch(
                setSelectedLeague({ clubId: selectedFixture?.clubId } as any)
              );
              navigation.navigate("UpdateMatchSummaryScreen", {
                matchId: selectedFixture?.matchId,
                fixtureId: selectedFixture?.fixtureId,
                type: type,
              });
            },
          },
          {
            title: "Score Card",
            action: () => {
              dispatch(clearScorecardData({}));
              dispatch(setSelectedMatch({ ...selectedFixture, isComplete: 0 }));
              navigation.navigate(SCORE_CARD_SCREEN, {
                enableShare: true,
                showReload: true,
                onPressRefresh: () => {
                  scoreCardController.refreshScorecard();
                },
              });
            },
          },
          {
            title: "Overlay Controls",
            action: () => {
              dispatch(setSelectedMatch(selectedFixture));
              navigation.navigate(OVERLAY_CONTROLS);
            },
          },
          { title: "Cancel", action: onClose },
        ],
        [UPCOMING_GAMES]: [
          {
            title: "Start Live Scoring",
            action: () => {
              navigation.navigate("matchPreviewScreen", {
                selectedFixtureDetails: selectedFixture,
                matchType,
              });
            },
          },
          {
            title: "Update Match Summary",
            action: () => {
              dispatch(setSelectedMatch(selectedFixture));
              dispatch(
                setSelectedLeague({ clubId: selectedFixture?.clubId } as any)
              );
              navigation.navigate("UpdateMatchSummaryScreen", {
                matchId: selectedFixture?.matchId,
                fixtureId: selectedFixture?.fixtureId,
                type: type,
              });
            },
          },
          { title: "Cancel", action: onClose },
        ],
        [LIVE_GAMES]: [
          {
            title: "Continue Scoring",
            action: () => {
              glDispatch(setSelectedFixtureInStore(selectedFixture));
              navigation.navigate(SCORING_SCREEN_V1);
            },
          },
          {
            title: "Change Scorer",
            action: () => {
              navigation.navigate("ChangeScorerScreen", {
                selectedFixture,
              });
            },
          },
          {
            title: "Update Match Summary",
            action: () => {
              dispatch(setSelectedMatch(selectedFixture));
              dispatch(
                setSelectedLeague({ clubId: selectedFixture?.clubId } as any)
              );
              navigation.navigate("UpdateMatchSummaryScreen", {
                matchId: selectedFixture?.matchId,
                fixtureId: selectedFixture?.fixtureId,
                type: type,
              });
            },
          },
          {
            title: "Score Card",
            action: () => {
              dispatch(clearScorecardData({}));
              dispatch(setSelectedMatch({ ...selectedFixture, isComplete: 0 }));
              navigation.navigate(SCORE_CARD_SCREEN, {
                enableShare: true,
                showReload: true,
                onPressRefresh: () => {
                  scoreCardController.refreshScorecard();
                },
              });
            },
          },
          {
            title: "Overlay Controls",
            action: () => {
              dispatch(setSelectedMatch(selectedFixture));
              navigation.navigate(OVERLAY_CONTROLS);
            },
          },
          { title: "Cancel", action: onClose },
        ],
      }
    : {
        [PICK_FROM_WHERE_YOU_LEFT]: [
          ...streamOptions({
            ...props,
            started: true,
            isContinue: true,
          }),
        ],
        [UPCOMING_GAMES]: [
          ...commonStreamOptions({
            ...props,
            started: false,
            isContinue: false,
          }),
          {
            title: "Cancel",
            action: onClose,
            // imageSource: require('../../assets/icons/cancel_icon.png'),
          },
        ],
        [LIVE_GAMES]: [
          ...streamOptions({
            ...props,
            started: true,
            isContinue: true,
            isLiveGame: true,
          }),
        ],
      };
};

export const getMyScreenName = (type: ViewType) =>
  type === "scoring" ? MY_MATCHES_SCREEN : MY_STREAMS_SCREEN;

export const getReadyScreenName = (type: ViewType) =>
  type === "scoring" ? READY_TO_START_SCREEN : READY_TO_STREAM_SCREEN;

export const getOthersScreenName = (type: ViewType) =>
  type === "scoring" ? OTHER_GAMES_SCREEN : OTHER_STREAM_SCREEN;

export const getMediaPath = () => {
  let mediaPath;

  if (Platform.OS === "android") {
    // Android: Access external storage directory for media files
    mediaPath = RNFS.ExternalStorageDirectoryPath + "/Media";
  } else if (Platform.OS === "ios") {
    // iOS: Use the Documents directory or the Library/Caches directory for media files
    mediaPath = RNFS.DocumentDirectoryPath + "/Media";
  }

  return mediaPath;
};
