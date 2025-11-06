import { Platform } from "react-native";

const glReduxPrefix = "glRedux:: ";
export const glRLog = (...args) => {
  const [method, ...rest] = args;
  // console.log(glReduxPrefix, JSON.stringify(args));
  global._glRedux.logging.useGlRLog &&
    console.log(glReduxPrefix, method, ...rest);
};
const useRedux = false;
// Metadata to control execution
global._glRedux = {
  useRedux: useRedux,
  logging: {
    // useGlRLog: !useRedux,
    useGlRLog: false,
    useRenderCounterEnabled: false,
    renderCounterEnabledComponents: {
      PlayerSelectionTeamOneScreen: true,
    },
  },
};

export const isRenderCounterLoggingEnabled = (componentName) => {
  return (
    global?._glRedux?.logging?.useRenderCounterEnabled &&
    global?._glRedux?.logging?.renderCounterEnabledComponents[componentName]
  );
};

export const shouldUseReduxForScoring = () => global?._glRedux?.useRedux;

// End: Metadata to control execution

export const BASE_URL = "https://core-prod-origin.cricclubs.com/core";

export const TEST_BASE_URL = "https://core-prod-origin.cricclubs.com/core";

export const SOCIAL_BASE_URL =
  "https://social-api-prod-origin.cricclubs.com/CCAPI";

// export const BASE_URL = "https://core-prod-origin.cricclubs.com/core";

export const CHAT_BASE_URL = "https://chat-api.cricclubs.com/chat-v1/chat";

export const SOCKET_URL = "ws://socket-prod-origin.cricclubs.com:8080";

export const RESOURCE_URL = "https://cricclubs.com";

export const CRICCLUBS_LOGO_URL =
  "https://cricclubs.com/documentsRep/img-media/cclogo1.jpg";

export const RyctonElkaPucPEskbR =
  "MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCNokj65NYc9LdYZshBi6I1BUVu8NdhcafSkzSugFVwUydw7t2DPaZcewxkko3G2R/0OS8s7ceSV/p4zljtgCNtls5A6TT2Ehsoxhqh6PHRRuK4gvhPn8gYtBXjQHkj0VWkr9VoPdEt3NQIr0MkBmwAgt5YkTCV1EZPOAnsLSnQrwIDAQAB";

export const GLASSFY_API_KEY = "0ba06c478ca7496f8671f1175eb5f879";

export const ADAPTY_KEY = "public_live_n9KEEMsW.7UJVaK1hYfiow3ARYIhj";

export const ONE_SIGNAL_APP_ID = "db40832b-194e-424a-80ea-686bb8e7d077";

export const NINJA_CASTER_CONTACT_US_URL_SIDE_MENU =
  "https://www.ninjacaster.com/contact?utm_source=mobileapp&utm_medium=side_menu&utm_campaign=awareness&utm_id=awareness";

export const NINJA_CASTER_CONTACT_US_URL_BOTTOM_MENU =
  "https://www.ninjacaster.com/contact?utm_source=mobileapp&utm_medium=bottom_menu&utm_campaign=awareness&utm_id=awareness";

export const SECRET_KEY = "CricClubs$2021";

export const CLUB_IDS = [
  38349, 50, 40912, 40957, 40958, 40959, 40965, 1094144, 1007772, 1007769,
  1007777,
];

export const INTERNATIONAL_CLUB_ID = 11707;

export const DEFAULT_PROFILE =
  "https://app.cricclubs.com/assets/images/default/teams-cc.png";

export const DEFAULT_LEAGUE_IMAGE =
  "https://media.cricclubs.com/documentsRep/ccapi/media/rn_bg.png";

export const PRIMARY_FONT_REGULAR = "Montserrat-Regular";
export const PRIMARY_FONT_THIN = "Montserrat-Thin";
export const PRIMARY_FONT_SEMI_BOLD = "Montserrat-SemiBold";
export const PRIMARY_FONT_MEDIUM = "Montserrat-Medium";
export const PRIMARY_FONT_LIGHT = "Montserrat-Light";
export const PRIMARY_FONT_BOLD = "Montserrat-Bold";
export const SECONDARY_FONT_THIN = "Inter-Thin";
export const SECONDARY_FONT_LIGHT = "Inter-Light";
export const SECONDARY_FONT_REGULAR = "Inter-Regular";
export const SECONDARY_FONT_MEDIUM = "Inter-Medium";
export const SECONDARY_FONT_SEMI_BOLD = "Inter-SemiBold";
export const SECONDARY_FONT_BOLD = "Inter-Bold";

export const inningsKeyObj: { [key: number]: string } = {
  1: "inning1Balls",
  2: "inning2Balls",
  3: "inning3Balls",
  4: "inning4Balls",
};

export const inningsKeys = [
  "inning1Balls",
  "inning2Balls",
  "inning3Balls",
  "inning4Balls",
];

export const STRIPE = {
  DEPOSITE_URL: "https://cricclubs.com/stripePGCheckOutStreaming.do?",
  DEPOSITE_SUCCESS_URL: "/stripeAPIPaymentSuccessURL.do",
  DEPOSITE_FAILURE_URL: "/stripeAPIPaymentFailureURL.do",
};

export const LOGIN_ERROR_MSGS = [
  "Please login or select your club to view schedules.",
];

export const ARTICLE_BASE_URL = "https://cricclubs.com/viewArticle.do?";

export const TERMS_AND_CONDITIONS = "https://cricclubs.com/terms.do";

export const PRIVACY_POLICY_URL = "https://cricclubs.com/privacy.do";

export const END_USER_LICENSE_AGGREMENT_URL = "https://cricclubs.com/EULA.do";

export const ENCRYPTION_SECRET = "tHi$Key$ecr*t73@";

export const VERSION_NO = "5.0.30";

export const APP_UPDATE_VERSION = "5.0.30";

export const MAX_VIDEO_SIZE = 80 * 1000000;

export const CCSupportUser: any = {
  connectCount: 0,
  isConnected: 0,
  status: "active",
  userId: 2376426,
  isActiveStatus: "",
  groupName: "",
  isCricClubsSupport: true,
  otherUserName: "CricClubs Support",
  otherUserImagePath: null,
  otherUserId: 2376426,
  receiver: 2376426,
};

export const SHARED_PREFS_FETCH_FLAG = "hasFetchedFromSharedPrefs";

const sizes = ["300x50", "320x50"];

export const homeAdUnitIds = [
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/2666180454"
        : "ca-app-pub-5607778480081128/6518150771",
    sizes: ["250x250", "300x250", "300x300", "336x280"],
  },
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/1301127894"
        : "ca-app-pub-5607778480081128/8041995758",
    sizes: ["250x250", "300x250", "300x300", "336x280"],
  },
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/8780362357"
        : "ca-app-pub-5607778480081128/7199487687",
    sizes: ["250x250", "300x250", "300x300", "336x280"],
  },
];

export const internationalAdUnitIds = [
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/6154199013"
        : "ca-app-pub-5607778480081128/9219146369",
    sizes: ["250x250", "300x250", "300x300", "336x280"],
  },
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/8988046223"
        : "ca-app-pub-5607778480081128/4673396692",
    sizes: ["250x250", "300x250", "300x300", "336x280"],
  },
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/5088329663"
        : "ca-app-pub-5607778480081128/9911279496",
    sizes: ["250x250", "300x250", "300x300", "336x280"],
  },
];

export const playerStatsAdUnitIds = [
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/1649646099"
        : "ca-app-pub-5607778480081128/3049323832",
    sizes,
  },
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/3775247993"
        : "ca-app-pub-5607778480081128/1597675204",
    sizes,
  },
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/9124811435"
        : "ca-app-pub-5607778480081128/9734151682",
    sizes,
  },
];

export const scorecardAdUnitIds = [
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/5409061155"
        : "ca-app-pub-5607778480081128/1947161003",
    sizes,
  },
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/4095979482"
        : "ca-app-pub-5607778480081128/2805781253",
    sizes,
  },
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/9336564424"
        : "ca-app-pub-5607778480081128/5972034481",
    sizes,
  },
];

// React Native Adunit Id

// export const stickyFooterAdUnitId = [
//   {
//     id:
//       Platform.OS === "android"
//         ? "ca-app-pub-5607778480081128/7918507134"
//         : "ca-app-pub-5607778480081128/2084081744",
//     sizes: [BannerAdSize.ANCHORED_ADAPTIVE_BANNER],
//   },
// ];

// Ionic Adunit Id

export const stickyFooterAdUnitId = [
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/7347810098"
        : "ca-app-pub-5607778480081128/8775747692",
    sizes: ["320x50"],
    // sizes: [BannerAdSize.BANNER],
  },
];

export const articleAdUnitId = [
  {
    id:
      Platform.OS === "android"
        ? "ca-app-pub-5607778480081128/6901972776"
        : "ca-app-pub-5607778480081128/8273251428",
    sizes: ["250x250", "300x250", "300x300", "336x280"],
  },
];
