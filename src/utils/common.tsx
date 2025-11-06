import { FlatList } from "@gluestack-ui/themed";
import Clipboard from "@react-native-clipboard/clipboard";
import { unwrapResult } from "@reduxjs/toolkit";
import { FlashList } from "@shopify/flash-list";
import axios from "axios";
import crypto from "crypto";
import CryptoJS from "crypto-js";
import { t } from "i18next";
import iconv from "iconv-lite";
import * as JsEncryptModule from "jsencrypt";
import _ from "lodash";
import moment from "moment";
import {
  Dimensions,
  Linking,
  PermissionsAndroid,
  Platform,
  Share,
} from "react-native";
import DeviceInfo from "react-native-device-info";
import { logOutThunk, updateUserStatusThunk } from "../api/thunks/loginThunk";
import { getUserDetailsThunk } from "../api/thunks/userProfileThunk";
import { ShowToast } from "../components/ShowToast";
import { SeriesList, TeamsList } from "../interfaces/LeaguesInterface";
import {
  IdValue,
  InningsDetails,
  KeyValue,
} from "../interfaces/ScoringInterface";
import { setActionsData } from "../store/slices/actionsSlice";
import {
  setBluetoothDevices,
  setShowDevicesModal,
} from "../store/slices/bluetoothSlice";
import { setBluetoothError } from "../store/slices/blutoothErrorSlice";
import {
  setLoginDetails,
  setSkipLoginInStore,
  setUserInStore,
} from "../store/slices/LoginSlice";
import {
  setSelectedPlayerId,
  setSelectedUserId,
} from "../store/slices/userProfileSlice";
import store, { dispatch } from "../store/store";
import { newDesignColors } from "../styles/colors";
import {
  DEFAULT_PROFILE,
  ENCRYPTION_SECRET,
  RESOURCE_URL,
  RyctonElkaPucPEskbR,
} from "./constants";
import { getStoredValueForKey, storeValueForKey } from "./LocalStorage";
import { glDispatch } from "./perf-improvement/gl-redux/gl-redux";
import {
  ASCENDING_BY_NAMES,
  ASCENDING_BY_NUMBERS,
  AUTH,
  DESCENDING_BY_NAMES,
  DESCENDING_BY_NUMBERS,
  ELIMINATOR,
  FINAL,
  FIRST_ROUND,
  LEAGUE,
  LOGIN_DETAILS,
  PRACTICE,
  QUALIFIER,
  QUARTER_FINAL,
  SECOND_ROUND,
  SEMI_FINAL,
  SUPER_LEAGUE,
  THIRD_POSITION,
  THIRD_ROUND,
} from "./strings";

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

const dayjs = require("dayjs");

export const goodBallsArray = ["Good Ball", "Leg Bye", "Bye"];

export const runsForWide = Number(
  store?.getState().actions?.actionsData?.wideBallRuns ?? 1
);
export const runsForNoBall = Number(
  store?.getState().actions?.actionsData?.noballRuns ?? 1
);

export enum SeriesType {
  Twenty20 = "Twenty20 (16-25 overs)",
  "One Day" = "One Day (26-50 overs)",
  Ten10 = "Ten10 (2-15 overs)",
  Test = "Test",
  Youth = "Youth",
  Women = "Women",
  "2X" = "2X Innings",
  "100b" = "100b",
  SINGLE_ELIMINATION = "Single Elimination",
  DOUBLE_ELIMINATION = "Double Elimination",
}

export const getMatchType = (
  keyword: string | undefined
): string | undefined => {
  let retVal: string;
  if (!keyword) return;
  else if (keyword == "f") retVal = FINAL;
  else if (keyword == "s") retVal = SEMI_FINAL;
  else if (keyword == "q") retVal = QUARTER_FINAL;
  else if (keyword == "e") retVal = ELIMINATOR;
  else if (keyword == "l") retVal = LEAGUE;
  else if (keyword == "p") retVal = PRACTICE;
  else if (keyword == "ql") retVal = QUALIFIER;
  else if (keyword == "sl") retVal = SUPER_LEAGUE;
  else if (keyword == "3p") retVal = THIRD_POSITION;
  else if (keyword == "FIRST_ROUND") retVal = FIRST_ROUND;
  else if (keyword == "SECOND_ROUND") retVal = SECOND_ROUND;
  else if (keyword == "THIRD_ROUND") retVal = THIRD_ROUND;
  else if (keyword == "QUARTER_FINAL") retVal = QUARTER_FINAL;
  else if (keyword == "THIRD_ROUND") retVal = THIRD_ROUND;
  else if (keyword == "SEMI_FINAL") retVal = SEMI_FINAL;
  else if (keyword == "FINAL") retVal = FINAL;
  else retVal = keyword;

  return retVal;
};

export const outTypes = [
  "b",
  "ct",
  "ctw",
  "lbw",
  "st",
  "ro",
  "ht",
  "hdb",
  "hbt",
  "to",
  "mk",
  "obf",
  "rto",
];

export const wicketTypes: { [key: string]: string } = {
  b: "Bowled",
  ct: "Catch Fielder",
  ctw: "Catch Wicket Keeper",
  lbw: "LBW",
  st: "Stumped",
  ro: "Run Out",
  ht: "Hit Wicket",
  hdb: "Handled Ball",
  hbt: "Hit Ball Twice",
  to: "Timed Out",
  mk: " Run Out (Mankad)",
  obf: "Obstructing The Field",
  rto: "Retired Out",
};

export const getWicketTypes = (keyword: string | undefined) => {
  return wicketTypes?.[keyword ?? ""] ?? "";
};

type FormattedData = { id: string | number; value: string | number }[];

export const convertObjectToArray = (data: KeyValue): FormattedData => {
  if (_.isEmpty(data)) return [];
  return _.sortBy(
    Object.entries(data).map(([id, value]) => ({ id, value })),
    "value"
  );
};

export const battingPositions = (
  maximumPlayers: number
): { [key: string]: number } => {
  let oversArray = {};

  for (let i = 1; i <= maximumPlayers; i++) {
    oversArray[i] = i;
  }
  return oversArray;
};

export const getOvers = () => {
  let oversArray = {};
  for (let i = 1; i < 101; i++) {
    oversArray[i] = i;
  }

  return oversArray;
};

export const sortByName = (
  arr: IdValue[],
  order: string,
  playersBattingPositions?: { [key: string]: number }[]
) => {
  if (order === ASCENDING_BY_NAMES) {
    return arr.sort((a, b) => {
      return typeof a.value === "string" && typeof b.value === "string"
        ? a.value.localeCompare(b.value)
        : 0;
    });
  } else if (order === DESCENDING_BY_NAMES) {
    return arr.sort((a, b) => {
      return typeof a.value === "string" && typeof b.value === "string"
        ? b.value.localeCompare(a.value)
        : 0;
    });
  } else if (order === ASCENDING_BY_NUMBERS) {
    return arr.sort((a, b) => {
      const posA = playersBattingPositions?.[a?.id] ?? Infinity;
      const posB = playersBattingPositions?.[b?.id] ?? Infinity;
      return posA - posB;
    });
  } else if (order === DESCENDING_BY_NUMBERS) {
    return arr.sort((a, b) => {
      const posA = playersBattingPositions?.[a?.id] ?? Infinity;
      const posB = playersBattingPositions?.[b?.id] ?? Infinity;
      return posB - posA;
    });
  }
};

export const getClientId = ({ matchId }: { matchId?: number }) => {
  if (!matchId) return new Date().getTime();
  return `${matchId}${new Date().getTime()}`;
};

export const getSelectedMatchActions = (matchId?: number) =>
  getStoredValueForKey(`${matchId}Actions`) ?? {};

export const rememberActionsHandler = ({
  matchId,
  key,
  value,
  leagueExtrasInfo,
}: {
  matchId: any;
  key: any;
  value: any;
  leagueExtrasInfo?: any;
}) => {
  if (!_.isEmpty(leagueExtrasInfo)) {
    storeValueForKey(
      `${matchId}Actions`,
      JSON.stringify({ ...leagueExtrasInfo })
    );

    glDispatch(setActionsData({ ...leagueExtrasInfo }));
  } else {
    const previousActions = getSelectedMatchActions(matchId);

    const obj = { [key]: value };
    storeValueForKey(
      `${matchId}Actions`,
      JSON.stringify({ ...previousActions, ...obj })
    );

    glDispatch(setActionsData({ ...previousActions, ...obj }));
  }
};

export const getInningsData = ({
  currentInningNumber,
  allInningsData,
}): InningsDetails => {
  if (currentInningNumber === 1) return allInningsData?.firstInningsData;
  else if (currentInningNumber === 2) return allInningsData?.secondInningsData;
  else if (currentInningNumber === 3) return allInningsData?.thirdInningsData;
  else if (currentInningNumber === 4) return allInningsData?.fourthInningsData;
};

export const isItemPresentInObject = ({ obj, itemToCheck }): boolean => {
  return obj.hasOwnProperty(itemToCheck);
};

export const getCurrencyToCurrencySymbol = (userCurrency: string): string => {
  if (userCurrency === "INR") {
    return "₹";
  } else if (userCurrency === "USD") {
    return "$";
  }
};

export const sortObject = (data: KeyValue) => {
  const playersArray: [string, string][] = Object.entries(data).map(
    ([key, value]) => [key, value.toString()] as [string, string]
  );

  // Sort the array by player names
  const sortedArray = playersArray.sort((a, b) => a[1].localeCompare(b[1]));

  return sortedArray;
};

export const formatDate = ({
  dateString,
  format = "MMM DD, YYYY",
}: {
  dateString: string;
  format?: string;
}) => {
  return moment(dateString, "MM/DD/YYYY").format(format);
};

export const formatDateMonth = (dateString: string) => {
  return moment(dateString, "MM/DD/YYYY", true).format("MMM D, YYYY");
};

export const formatUnixDate = (timestamp: string | number) => {
  return moment.unix(Number(timestamp)).format("MMM D, YYYY");
};

export const convertToTimeString = (
  dateString: string,
  offset: string = "+00:00"
): string => {
  return moment(dateString).utcOffset(offset).format("h:mm A");
};

export const formatTime = (time: string): string => {
  // Regular expression to check if the input time is already in the correct format (h:mm A)
  const timeFormatRegex = /^(1[0-2]|0?[1-9]):([0-5][0-9])\s?(AM|PM)$/i;

  // If the time matches the correct format, return it as is
  if (timeFormatRegex?.test(time)) {
    return time;
  } else {
    // Otherwise, convert it using convertToTimeString
    return convertToTimeString(time);
  }
};

export const generateNumbers = (upto: number): number[] => {
  if (upto < 1) {
    throw new Error("Input must be greater than or equal to 1.");
  }
  return Array.from({ length: upto }, (_, i) => i + 1);
};

export const filterNumbers = (inputArray: any[]): number[] => {
  return inputArray?.filter((item) => typeof item === "number") ?? [];
};

export const isNumber = (text: string): boolean => {
  if (text === ",") {
    return false;
  } else if (text === "-") {
    return false;
  } else if (text === ".") {
    return false;
  } else if (text === " ") {
    return false;
  } else {
    return true;
  }
};

export const getFileExtension = (fileName: string): string =>
  fileName?.split(".")?.[1];

export const handleShare = ({
  title,
  link,
}: {
  title: string;
  link: string;
}) => {
  Share.share({
    message: `${title}\n\n ${link}`,
  })
    .then((result) => console.log(result))
    .catch((error) => console.log(error));
};

export const getProfileImageUrl = (path: string) => {
  return path && path != "null" && path !== "" && path !== " "
    ? `${RESOURCE_URL}${path}`
    : DEFAULT_PROFILE;
};

export const width = Dimensions.get("window").width;
export const height = Dimensions.get("window").height;

export const convertFileSize = (sizeInKB: number): string => {
  if (sizeInKB < 1024) {
    return `${sizeInKB} KB`;
  } else if (sizeInKB < 1024 * 1024) {
    return `${(sizeInKB / 1024).toFixed(2)} MB`;
  } else {
    return `${(sizeInKB / (1024 * 1024)).toFixed(2)} GB`;
  }
};

export const chartColorsObj = [
  newDesignColors.primaryColor,
  newDesignColors.orange,
];

export const getUrlString = ({
  url,
  filter,
}: {
  url: string;
  filter?: string;
}) => (filter ? `${url}&${filter}` : url);

export const getNameLetters = (name: string) => {
  const words = name?.trim().split(" ");
  if (words?.length === 1) {
    // If it's a single word, return the first two letters
    return name?.slice(0, 2)?.toUpperCase();
  }
  // If it's multiple words, return the initials (limit to 2 letters)
  return words
    ?.map((word) => word[0])
    ?.join("")
    ?.slice(0, 2)
    ?.toUpperCase();
};

export const convertToISO = ({
  dateStr,
  format,
}: {
  dateStr: string;
  format: string;
}) => {
  // Convert the input date string in 'DD/MM/YYYY' format to ISO 8601 format
  const isoDate = dayjs(dateStr, format).toISOString();

  // Handle invalid date formats
  if (!isoDate) {
    throw new Error("Invalid date format. Expected format: DD/MM/YYYY");
  }

  return isoDate;
};

export const getContentToken = (retry = false, isUpload = false) => {
  // obtain the UTC time in milliseconds
  const utc = Date.now();

  let RSAEncrypt = new JsEncryptModule.JSEncrypt();
  RSAEncrypt.setPublicKey(RyctonElkaPucPEskbR);
  let xContentToken;

  if (retry) xContentToken = RSAEncrypt.encrypt("core-rt-" + utc);
  else if (isUpload) xContentToken = RSAEncrypt.encrypt("core-u1-" + utc);
  else xContentToken = RSAEncrypt.encrypt("core-" + utc);

  return xContentToken;
};

const AES = "aes-128-ecb"; // AES with ECB mode and 128-bit key
const ENCODING = "base64";

function toUrlSafeBase64(base64String: string) {
  return base64String
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromUrlSafeBase64(urlSafeBase64: string) {
  return urlSafeBase64
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(urlSafeBase64.length + ((4 - (urlSafeBase64.length % 4)) % 4), "=");
}

export const encrypt = (plainText: string): string => {
  if (!ENCRYPTION_SECRET || ENCRYPTION_SECRET.length !== 16) {
    throw new Error("Secret key must be 16 bytes long.");
  }

  try {
    if (Platform.OS === "web") {
      const key = CryptoJS.enc.Utf8.parse(ENCRYPTION_SECRET);
      const encrypted = CryptoJS.AES.encrypt(plainText, key, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7,
      });
      return toUrlSafeBase64(encrypted.toString());
    } else {
      const cipher = crypto.createCipheriv(
        "aes-128-ecb",
        Buffer.from(ENCRYPTION_SECRET, "utf8"),
        null
      );
      let encrypted = cipher.update(plainText, "utf8", ENCODING);
      encrypted += cipher.final(ENCODING);
      return toUrlSafeBase64(encrypted);
    }
  } catch (err) {
    console.error("Encryption error:", err);
    throw err;
  }
};

export const decrypt = (encryptedText: string): string => {
  if (!ENCRYPTION_SECRET || ENCRYPTION_SECRET.length !== 16) {
    throw new Error("Secret key must be 16 bytes long.");
  }

  try {
    const base64Text = fromUrlSafeBase64(encryptedText);

    if (Platform.OS === "web") {
      const key = CryptoJS.enc.Utf8.parse(ENCRYPTION_SECRET);
      const decrypted = CryptoJS.AES.decrypt(base64Text, key, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7,
      });
      return decrypted.toString(CryptoJS.enc.Utf8);
    } else {
      const decipher = crypto.createDecipheriv(
        "aes-128-ecb",
        Buffer.from(ENCRYPTION_SECRET, "utf8"),
        null
      );
      let decrypted = decipher.update(base64Text, ENCODING, "utf8");
      decrypted += decipher.final("utf8");
      return decrypted;
    }
  } catch (err) {
    console.error("Decryption error:", err);
    throw err;
  }
};

export const copyToClipboard = (string: string) => {
  Clipboard.setString(string);
};

export const getCurrentTimestamp = () => {
  return new Date().toISOString();
};

export const currentTimeStamp = () => {
  return moment().format("YYYY-MM-DDTHH:mm:ss[Z]");
};

export const getBuildVersion = () => {
  return DeviceInfo.getVersion();
};

export const platform = () => {
  return Platform.OS === "ios" ? "iOS" : "Android";
};

export const getCountry = async () => {
  try {
    const config = {
      method: "get",
      maxBodyLength: Infinity,
      url: "https://ipinfo.io/49.206.202.35?token=85d9251b3c748c",
      headers: {},
    };

    const response = await axios.request(config);
    return response.data?.country; // Return the response data

    // console.log(response?.data);
  } catch (error) {
    console.log(error);
    throw error; // Rethrow the error if you want to handle it outside the function
  }

  // try{}
  // catch(error){

  // }

  //   let config = {
  //     method: 'get',
  //     maxBodyLength: Infinity,
  //     url: 'ipinfo.io/49.206.202.35?token=85d9251b3c748c',
  //     headers: { }
  //   };

  //  const response =  axios.request(config)
  //   .then((response) => {
  //     console.log(JSON.stringify(response.data));
  //   })
  //   .catch((error) => {
  //     console.log(error);
  //   });
};

export const getFileSize = async (url: string): Promise<string> => {
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Range: "bytes=0-1024" },
    });
    const size = response.headers.get("Content-Length");

    if (size) {
      return convertFileSize(size);
    }

    return "Unknown size";
  } catch (error) {
    console.error("Error fetching file size:", error);
    return "Error";
  }
};

export const formatTimestampToTime = (timestamp: string) => {
  return moment(timestamp).format("hh:mm a");
};

export const getFilenameFromUri = (uri: string) => {
  if (!uri) return null;

  const parts = uri.split("/");
  return parts[parts.length - 1];
};

export const getIdFromYoutubeUrl = (url: string) => {
  const match = url?.match(/[?&]v=([^&]+)/);
  const videoId = match ? match[1] : null;
  return videoId;
};

export const handleSignOut = async () => {
  await dispatch(updateUserStatusThunk());
  dispatch(logOutThunk());
  dispatch(setLoginDetails(undefined));
  storeValueForKey(LOGIN_DETAILS);
  storeValueForKey(AUTH);
  storeValueForKey("clubId");
  storeValueForKey("skipLogin", "");
  dispatch(setUserInStore(""));
  dispatch(setSkipLoginInStore(false));

  // dispatch({ type: "RESET" });
};

export const userProfileNavigationHandler = async ({
  id,
  navigation,
  toast,
  includeUserId = true,
}: {
  id: string;
  navigation: any;
  toast?: any;
  includeUserId?: boolean;
}) => {
  if ((!id || id === "0") && toast) {
    ShowToast({ title: t("INVALID_USER_ID"), toast, variant: "Error" });
  } else {
    dispatch(setSelectedUserId(id));
    const response = await unwrapResult(
      await dispatch(
        getUserDetailsThunk({ userId: includeUserId ? Number(id) : undefined })
      )
    );
    if (response?.responseState) {
      dispatch(setSelectedPlayerId(response?.data?.playerID));
      navigation.navigate("UserProfileTabs", { makeUserDetailsApiCall: false });
    }
  }
};

export const customRound = (num: number) => {
  return num % 1 === 0.5 ? Math.floor(num) : Math.round(num);
};

export const decodeWindows1252 = (text: string): string => {
  if (!text) return "";

  const buffer = Buffer.from(text, "binary"); // Convert to buffer
  return iconv.decode(buffer, "win1252"); // Decode from Windows-1252
};

export const openYoutubeUrl = async (url: string) => {
  const supported = await Linking.canOpenURL(url);

  if (supported) {
    await Linking.openURL(url);
  } else {
    console.log("Error", "Cannot open this URL");
  }
};

export const getObjectKeys = (object) => {
  if (object) {
    return Object.keys(object);
  } else {
    return [];
  }
};

export const formatTimeTo12Hour = (time: string) => {
  if (!time || time === "TBD") return "";

  const [timePart, period] = time.split(" ");
  const [hours, minutes] = timePart.split(":").map(Number);

  let formattedHours = hours;
  let formattedMinutes = minutes ?? 0;

  // Convert 12-hour AM/PM format
  if (period === "PM" && hours < 12) {
    formattedHours = hours + 12;
  } else if (period === "AM" && hours === 12) {
    formattedHours = 0;
  }

  const date = new Date();
  date.setHours(formattedHours, formattedMinutes, 0, 0);

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const getParentSeriesIds = (seriesList: SeriesList[]): number[] => {
  const parentIds = new Set(seriesList.map((series) => series.parentSeriesId));
  const parentSeries: number[] = [];

  // Group series based on whether their ID is a parentSeriesId
  seriesList.forEach((series) => {
    if (parentIds.has(series.seriesID)) {
      parentSeries.push(series.seriesID);
    }
  });

  return parentSeries;
};

export const getTransformedTeamsList = (data: TeamsList[]) => {
  return data?.flatMap(
    (group) =>
      group.teams?.map((item) => ({
        id: item?.teamID,
        value: item?.teamName,
      })) ?? []
  );
};

export const redirectToCricclubsApp = async () => {
  const androidScheme = "cricclubs://"; // Not package name, must be a defined scheme
  const iosScheme = "cricclubs://";
  const androidStoreUrl =
    "https://play.google.com/store/apps/details?id=com.cricclubs";
  const iosStoreUrl = "https://apps.apple.com/app/id978682715";

  const scheme = Platform.OS === "android" ? androidScheme : iosScheme;
  const storeUrl = Platform.OS === "android" ? androidStoreUrl : iosStoreUrl;

  try {
    // const supported = await Linking.canOpenURL(scheme);
    // if (supported) {
    await Linking.openURL(scheme);
    // } else {
    //   await Linking.openURL(storeUrl);
    // }
  } catch (error) {
    console.warn("Error launching app:", error);
    await Linking.openURL(storeUrl);
  }
};

export const threadSleep = (delay: number) => {
  const start = new Date().getTime();
  while (new Date().getTime() < start + delay);
};

const requestBluetoothPermissions = async (): Promise<boolean> => {
  if (Platform.OS === "android" && Platform.Version >= 31) {
    const result = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
    ]);

    const allGranted = Object.values(result).every(
      (status) => status === PermissionsAndroid.RESULTS.GRANTED
    );

    return allGranted;
  }

  return true;
};

const requestAccessFineLocationPermission = async (): Promise<boolean> => {
  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    {
      title: "Access fine location required for discovery",
      message:
        "To discover Bluetooth devices, you need to allow fine location access.",
      buttonNeutral: "Ask Me Later",
      buttonNegative: "Cancel",
      buttonPositive: "OK",
    }
  );

  return granted === PermissionsAndroid.RESULTS.GRANTED;
};

export const storeBluetoothActions = (matchId: number, actions: any) => {
  const previousActions = getSelectedMatchActions(matchId);
  storeValueForKey(
    `${matchId}Actions`,
    JSON.stringify({ ...previousActions, ...actions })
  );
  glDispatch(setActionsData({ ...previousActions, ...actions }));
};

export const clearBluetoothData = (matchId: number) => {
  storeBluetoothActions(Number(matchId), {
    isDeviceConnected: false,
    blutoothAddress: "",
    blutoothDeviceName: "",
  });

  glDispatch(
    setActionsData({
      isDeviceConnected: false,
      blutoothAddress: "",
      blutoothDeviceName: "",
    })
  );

  rememberActionsHandler({
    key: "enableConnectToScoreboard",
    value: false,
    matchId: matchId,
  });
};

export const setBluetoothData = ({
  matchId,
  storedAddress,
  device,
}: {
  matchId: number;
  storedAddress: string;
  device: any;
}) => {
  storeValueForKey("connectToScoreboard", JSON.stringify(true));
  storeValueForKey("blutoothAddress", storedAddress);

  storeBluetoothActions(Number(matchId), {
    isDeviceConnected: true,
    blutoothAddress: storedAddress,
    blutoothDeviceName: device.name,
  });

  rememberActionsHandler({
    key: "enableConnectToScoreboard",
    value: true,
    matchId: matchId,
  });
};

/**
 * Verifies the actual Bluetooth connection status and syncs with state
 * @param matchId - The match ID
 * @returns Promise<boolean> - Returns true if actually connected, false otherwise
 */
export const verifyAndSyncBluetoothConnection = async (
  matchId: string | number
): Promise<boolean> => {
  try {
    if (Platform.OS !== "android" || !BluetoothClassic) {
      return false;
    }

    const storedAddress = getStoredValueForKey("blutoothAddress");
    if (!storedAddress) {
      // No stored address, clear the connection state
      storeBluetoothActions(Number(matchId), {
        isDeviceConnected: false,
        blutoothAddress: "",
        blutoothDeviceName: "",
      });
      return false;
    }

    // Check if device is actually connected
    const isConnected = await BluetoothClassic.isDeviceConnected(storedAddress);

    if (isConnected) {
      // Device is connected, sync the state
      const devices = await BluetoothClassic.getBondedDevices();
      const device = devices.find((d: any) => d.address === storedAddress);

      if (device) {
        storeBluetoothActions(Number(matchId), {
          isDeviceConnected: true,
          blutoothAddress: storedAddress,
          blutoothDeviceName: device.name,
        });
        return true;
      }
    } else {
      // Device is not connected, clear the state
      storeBluetoothActions(Number(matchId), {
        isDeviceConnected: false,
        blutoothAddress: "",
        blutoothDeviceName: "",
      });
    }

    return false;
  } catch (error) {
    console.error("Error verifying Bluetooth connection:", error);
    // On error, clear the connection state
    storeBluetoothActions(Number(matchId), {
      isDeviceConnected: false,
      blutoothAddress: "",
      blutoothDeviceName: "",
    });
    return false;
  }
};

export const connectAndSendToHC05 = async ({
  matchId,
  showDevicesModal = true,
  forceShowModal = false,
}: {
  matchId: string;
  showDevicesModal?: boolean;
  forceShowModal?: boolean;
}) => {
  try {
    const isEnabled = await BluetoothClassic.isBluetoothEnabled();
    if (!isEnabled) {
      clearBluetoothData(Number(matchId));

      try {
        // Wrap the Bluetooth enable request in try-catch
        const enableResult = await BluetoothClassic.requestBluetoothEnabled();

        // Check if Bluetooth was actually enabled after the request
        const isNowEnabled = await BluetoothClassic.isBluetoothEnabled();
        if (!isNowEnabled) {
          if (showDevicesModal) {
            dispatch(
              setBluetoothError({
                show: true,
                error:
                  "Bluetooth needs to be enabled to connect to the scoreboard.",
              })
            );
          }
          return;
        }
      } catch (bluetoothEnableError) {
        console.log("Failed to enable Bluetooth:", bluetoothEnableError);
        if (showDevicesModal) {
          dispatch(
            setBluetoothError({
              show: true,
              error: "Failed to enable Bluetooth. Please enable it manually",
            })
          );
        }
        return;
      }
    }

    const bluetoothGranted = await requestBluetoothPermissions();

    if (!bluetoothGranted && showDevicesModal) {
      clearBluetoothData(Number(matchId));
      dispatch(
        setBluetoothError({
          show: true,
          error:
            "Bluetooth permission is required to connect to the scoreboard.",
        })
      );
      return;
    }

    // If forceShowModal is true, always show the device selection modal
    if (forceShowModal && showDevicesModal) {
      console.log("Force showing device selection modal...");

      const locationGranted = await requestAccessFineLocationPermission();
      if (!locationGranted) {
        clearBluetoothData(Number(matchId));
        dispatch(
          setBluetoothError({
            show: true,
            error:
              "Location permission is required for discovering nearby devices.",
          })
        );
        return;
      }

      const devices = await BluetoothClassic.startDiscovery();
      dispatch(setBluetoothDevices({ devices }));
      dispatch(setShowDevicesModal(true));
      return;
    }

    // Step 1: Try bonded devices (only if not forcing modal)
    let devices = await BluetoothClassic.getBondedDevices();

    const storedAddress = getStoredValueForKey("blutoothAddress");

    let device = devices.find(
      (device) => device.address === storedAddress && device?.bonded
    );

    if (device) {
      try {
        const isConnected = await BluetoothClassic.isDeviceConnected(
          storedAddress
        );
        if (!isConnected) {
          await BluetoothClassic.connectToDevice(storedAddress);
        }
        setBluetoothData({ matchId: Number(matchId), storedAddress, device });
      } catch (error) {
        clearBluetoothData(Number(matchId));
        if (showDevicesModal) {
          dispatch(
            setBluetoothError({
              show: true,
              error: "Error connecting to device. Try reconnecting.",
            })
          );
          console.log("Error connecting to device:", error);
          return;
        }
      }
      return;
    }

    // Step 2: Fallback to discovery
    if (!device && showDevicesModal) {
      console.log("Device not found in bonded devices. Starting discovery...");

      const locationGranted = await requestAccessFineLocationPermission();
      if (!locationGranted) {
        clearBluetoothData(Number(matchId));
        dispatch(
          setBluetoothError({
            show: true,
            error:
              "Location permission is required for discovering nearby devices.",
          })
        );
        return;
      }

      devices = await BluetoothClassic.startDiscovery();
      if (showDevicesModal) {
        dispatch(setBluetoothDevices({ devices }));
        dispatch(setShowDevicesModal(true));
        return;
      }
    }
  } catch (error) {
    if (showDevicesModal) {
      console.log("Bluetooth operation failed:", error);

      dispatch(
        setBluetoothError({
          show: true,
          error: "Bluetooth error occurred. Try reconnecting to scoreboard.",
        })
      );
      clearBluetoothData(Number(matchId));
    }
  }
};
/**
 * Checks if the stored Bluetooth device is connected and attempts to reconnect if not
 * @param matchId - The match ID
 * @returns Promise<boolean> - Returns true if connected, false otherwise
 */
export const checkAndReconnectBluetooth = async (
  matchId: string | number
): Promise<boolean> => {
  try {
    if (Platform.OS !== "android" || !BluetoothClassic) {
      return false;
    }

    const storedAddress = getStoredValueForKey("blutoothAddress");
    if (!storedAddress) {
      return false;
    }

    const isConnected = await BluetoothClassic.isDeviceConnected(storedAddress);

    if (isConnected) {
      return true;
    }

    // Try to reconnect
    console.log("Bluetooth device not connected, attempting to reconnect...");
    await BluetoothClassic.connectToDevice(storedAddress);

    const isNowConnected = await BluetoothClassic.isDeviceConnected(
      storedAddress
    );

    if (isNowConnected) {
      // Get device details and update state
      const devices = await BluetoothClassic.getBondedDevices();
      const device = devices.find((d: any) => d.address === storedAddress);

      if (device) {
        setBluetoothData({
          matchId: Number(matchId),
          storedAddress,
          device,
        });
      }

      console.log("Successfully reconnected to Bluetooth device");
      return true;
    }

    return false;
  } catch (error) {
    console.error("Error checking/reconnecting Bluetooth:", error);
    return false;
  }
};

export const safeToNumber = (value: any): number => {
  if (value === null || value === undefined || value === "") {
    return 0;
  }
  const num = Number(value);
  return isNaN(num) ? 0 : num;
};

export const roundUpToNextQuarter = (time: Date): string => {
  const rounded = new Date(time);
  const minutes = rounded.getMinutes();
  const roundedMinutes = Math.ceil(minutes / 15) * 15;

  if (roundedMinutes === 60) {
    rounded.setHours(rounded.getHours() + 1);
    rounded.setMinutes(0, 0, 0);
  } else {
    rounded.setMinutes(roundedMinutes, 0, 0);
  }

  const isoString = rounded.toISOString();

  return isoString;
};

export const ListWrapper = Platform.OS === "web" ? FlatList : FlashList;
