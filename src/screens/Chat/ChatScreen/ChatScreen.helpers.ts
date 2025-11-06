import moment from "moment";
import { SECRET_KEY } from "../../../utils/constants";

var CryptoJS = require("crypto-js");

export const decryptText = (textToDecrypt: string) => {
  try {
    if (!textToDecrypt.includes("/documentsRep")) {
      return CryptoJS.AES.decrypt(textToDecrypt, SECRET_KEY.trim()).toString(
        CryptoJS.enc.Utf8
      );
    }
  } catch (error) {
    // console.log(error)
  }
};

export const encryptText = (textToDecrypt: string) => {
  try {
    return CryptoJS.AES.encrypt(textToDecrypt, SECRET_KEY.trim()).toString();
  } catch (error) {
    // console.log(error)
  }
};

export const checkifBaseURLIsAlreadyInString = (baseURL: any, str: any) => {
  return str.indexOf(baseURL) > -1 ? baseURL : baseURL + str;
};

export const formatTimestampWithMoment = (timestamp: string): string => {
  const now = moment();
  const date = moment(timestamp);

  if (now.isSame(date, "day")) {
    return date.format("h:mm A");
  } else if (now.subtract(1, "day").isSame(date, "day")) {
    return "yesterday";
  } else {
    return date.format("MM/DD/YYYY");
  }
};

export const muteNotificationsData = [
  { id: 1, label: "8hours", value: "8hours" },
  { id: 2, label: "1week", value: "1week" },
  { id: 3, label: "Always", value: "Always" },
];

export const isValidURL = ({ str }: { str: string }) => {
  try {
    // const url = new URL(str);
    // return url.protocol === "http:" || url.protocol === "https:";

    const urlRegex =
      /^(https?:\/\/)?([\w\-]+\.)+[\w\-]+(\/[\w\-._~:/?#[\]@!$&'()*+,;=]*)?$/;
    return urlRegex.test(str);
  } catch {
    return false;
  }
};
