import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import * as JsEncryptModule from "jsencrypt";
import { getContentToken } from "../../utils/common";
import {
  BASE_URL,
  RyctonElkaPucPEskbR,
  SOCIAL_BASE_URL,
  VERSION_NO,
} from "../../utils/constants";
import { getStoredValueForKey } from "../../utils/LocalStorage";
import { LOGIN_DETAILS, LOGIN_WITH_MOBILE_NUMBER } from "../../utils/strings";
import { getApi, postApi } from "../ApiClient";

export const loginWithUserNameThunk = createAsyncThunk<
  any,
  { userName: string; password: string }
>(LOGIN_WITH_MOBILE_NUMBER, async ({ userName, password }) => {
  let RSAEncrypt = new JsEncryptModule.JSEncrypt();
  RSAEncrypt.setPublicKey(RyctonElkaPucPEskbR);
  let encryptedChecksum1 = RSAEncrypt.encrypt(userName + "");
  let encryptedChecksum2 = RSAEncrypt.encrypt(password + "");

  const oneSignalId = await getStoredValueForKey("pushToken");

  const data = {
    checkSum1: encryptedChecksum1,
    checkSum2: encryptedChecksum2,
    authToken: null,
    mobileNotificationToken: oneSignalId,
  };

  const response = await postApi(
    `/user/validateLogin?v=${VERSION_NO}&X-Auth-Token=null`,
    data
  );

  return response?.data;
});

export const resetPasswordThunk = createAsyncThunk<
  any,
  { newPassword: string; oldPassword: string }
>("resetPasswordThunk", async ({ newPassword, oldPassword }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/user/resetPassword?v=${VERSION_NO}&X-Auth-Token=${authToken}&newPassword=${newPassword}&oldPassword=${oldPassword}`
  );

  return response?.data;
});

export const sendOtpThunk = createAsyncThunk<
  any,
  { email?: string; mobileNumber?: string }
>("sendOtpThunk", async ({ email, mobileNumber }) => {
  let RSAEncrypt = new JsEncryptModule.JSEncrypt();
  RSAEncrypt.setPublicKey(RyctonElkaPucPEskbR);

  let encryptedChecksum = RSAEncrypt.encrypt(mobileNumber + "");

  let url = `/user/forgotPassword/sendOtpV1?v=${VERSION_NO}&X-Auth-Token=null`;

  if (email) url += `&email=${email}`;
  else if (mobileNumber) url += `&mobile=${mobileNumber}`;

  let config = {
    method: "post",
    maxBodyLength: Infinity,
    url: `${BASE_URL}${url}`,
    headers: {
      accept: "application/json, text/plain, */*",
      "x-content-token": getContentToken(),
      "content-type": "text/plain",
    },
    data: encryptedChecksum,
  };

  try {
    const response = await axios.request(config);
    return response.data;
  } catch (error) {
    console.error("Error sending OTP:", error);
    throw error;
  }

  // const response = await postApi(url, encryptedChecksum);

  // return response?.data;
});

export const changePasswordThunk = createAsyncThunk<
  any,
  { otp: string; newPassword: string; emailOrMobile: string }
>("changePasswordThunk", async ({ newPassword, otp, emailOrMobile }) => {
  const response = await getApi(
    `/user/forgotPassword/reset?v=${VERSION_NO}&X-Auth-Token=null&emailOrMobile=${emailOrMobile}&otp=${otp}&newPassword=${newPassword}`
  );

  return response?.data;
});

export const logOutThunk = createAsyncThunk(
  "logOutThunk",
  async (_data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/user/logOut?v=${VERSION_NO}&X-Auth-Token=${authToken}`
    );

    return response?.data;
  }
);

export const updateUserStatusThunk = createAsyncThunk(
  "updateUserStatusThunk",
  async (_data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `${SOCIAL_BASE_URL}/user/updateUserStatus?v=${VERSION_NO}&X-Auth-Token=${authToken}&status=inActive`
    );

    return response?.data;
  }
);

export const deleteUserAccountThunk = createAsyncThunk(
  "updateUserStatusThunk",
  async (_data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const loginDetails = await getStoredValueForKey(LOGIN_DETAILS);

    const response = await getApi(
      `/user/deleteUser?v=${VERSION_NO}&X-Auth-Token=${authToken}&userIdToDelete=${loginDetails?.userId}`
    );

    return response?.data;
  }
);

export const registerUserWithPhoneV1Thunk = createAsyncThunk<
  any,
  { phoneNumber: string; countryCode: string }
>("registerUserWithPhoneV1Thunk", async ({ phoneNumber, countryCode }) => {
  let RSAEncrypt = new JsEncryptModule.JSEncrypt();
  RSAEncrypt.setPublicKey(RyctonElkaPucPEskbR);
  let encryptedChecksum = RSAEncrypt.encrypt(phoneNumber + "");

  let config = {
    method: "post",
    maxBodyLength: Infinity,
    url: `${BASE_URL}/user/registerUserWithPhoneV1?v=${VERSION_NO}&X-Auth-Token=null&phoneNumber=${phoneNumber}&countryCode=${countryCode}`,
    headers: {
      accept: "application/json, text/plain, */*",
      "x-content-token": getContentToken(),
      "content-type": "text/plain",
    },
    data: encryptedChecksum,
  };

  try {
    const response = await axios.request(config);
    return response.data;
  } catch (error) {
    console.error("Error sending OTP:", error);
    throw error;
  }
});

export const updateRegisteredUserThunk = createAsyncThunk<
  any,
  {
    firstName: string;
    lastName: string;
    email?: string;
    password: string;
    authToken: string;
  }
>(
  "updateRegisteredUserThunk",
  async ({ firstName, lastName, email, password, authToken }) => {
    let RSAEncrypt = new JsEncryptModule.JSEncrypt();
    RSAEncrypt.setPublicKey(RyctonElkaPucPEskbR);
    let encryptedChecksum = RSAEncrypt.encrypt(password + "");

    let config = {
      method: "post",
      maxBodyLength: Infinity,
      url: `${BASE_URL}/user/v1/updateRegisteredUser?v=${VERSION_NO}&X-Auth-Token=${authToken}&firstName=${firstName}&lastName=${lastName}&email=${email}`,
      headers: {
        accept: "application/json, text/plain, */*",
        "x-content-token": getContentToken(),
        "content-type": "text/plain",
      },
      data: encryptedChecksum,
    };

    try {
      const response = await axios.request(config);
      return response.data;
    } catch (error) {
      console.error("Error sending OTP:", error);
      throw error;
    }
  }
);

export const submitRegistrationOTPV1Thunk = createAsyncThunk<
  any,
  { userId: string; otp: string }
>("submitRegistrationOTPV1Thunk", async ({ otp, userId }) => {
  const response = await getApi(
    `/user/submitRegistrationOTPV1?v=${VERSION_NO}&X-Auth-Token=null&userId=${userId}&otp=${otp}`
  );

  return response?.data;
});

export const registerUserWithEmailThunk = createAsyncThunk<
  any,
  { email: string }
>("registerUserWithEmailThunk", async ({ email }) => {
  const response = await getApi(
    `/user/registerUserWithEmail?v=${VERSION_NO}&X-Auth-Token=null&email=${email}`
  );

  return response?.data;
});

export const getAppVersionThunk = createAsyncThunk<any, { clubId?: number }>(
  "getAppVersionThunk",
  async ({ clubId = 0 }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user ?? null;

    let url = `/conf/app/getVersionsV2?v=${VERSION_NO}&X-Auth-Token=${authToken}`;

    if (clubId) {
      url += `&clubId=${clubId}`;
    }

    const response = await getApi(url);

    return response?.data;
  }
);
