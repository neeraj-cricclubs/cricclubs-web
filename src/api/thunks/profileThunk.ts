import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import * as JsEncryptModule from "jsencrypt";
import { getContentToken } from "../../utils/common";
import {
  BASE_URL,
  RyctonElkaPucPEskbR,
  VERSION_NO,
} from "../../utils/constants";
import { getApi, postApi } from "../ApiClient";

export const updateUserProfileThunk = createAsyncThunk<
  any,
  {
    data: {
      firstName: string;
      lastName: string;
      dateOfBirth: string | null;
      gender: string | null;
      playingRole: string | null;
      battingStyle: string | null;
      bowlingStyle: string | null;
    };
  }
>("updateUserProfileThunk", async ({ data }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  let url = `/user/updateUserProfile?v=${VERSION_NO}&X-Auth-Token=${authToken}`;

  const response = await postApi(url, data);

  return response?.data;
});

export const getAllCountriesThunk = createAsyncThunk(
  "getAllCountriesThunk",
  async (data, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/country/getAllCountries?v=${VERSION_NO}&X-Auth-Token=${authToken}`
    );
    return response?.data;
  }
);

export const sendOtpForNewMobileV1Thunk = createAsyncThunk<
  any,
  { countryCode: string; mobileNumber: string }
>(
  "sendOtpForNewMobileV1Thunk",
  async ({ countryCode, mobileNumber }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    let RSAEncrypt = new JsEncryptModule.JSEncrypt();
    RSAEncrypt.setPublicKey(RyctonElkaPucPEskbR);

    let encryptedChecksum = RSAEncrypt.encrypt(mobileNumber + "");

    let config = {
      method: "post",
      maxBodyLength: Infinity,
      url: `${BASE_URL}/user/sendOtpForNewMobileV1?v=${VERSION_NO}&X-Auth-Token=${authToken}&newMobile=${mobileNumber}&countryCode=${countryCode}`,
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

export const sendOtpForNewEmailThunk = createAsyncThunk<any, { email: string }>(
  "sendOtpForNewEmailThunk",
  async ({ email }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/user/sendOtpForNewEmail?v=${VERSION_NO}&X-Auth-Token=${authToken}&newEmail=${email}`
    );
    return response?.data;
  }
);

export const updateEmailThunk = createAsyncThunk<
  any,
  { email: string; otp: string }
>("updateEmailThunk", async ({ otp, email }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/user/updateEmail?v=${VERSION_NO}&X-Auth-Token=${authToken}&newEmail=${email}&otp=${otp}`
  );
  return response?.data;
});

export const updateMobileThunk = createAsyncThunk<
  any,
  { mobileNumber: string; otp: string; countryCode: string }
>("updateMobileThunk", async ({ otp, mobileNumber, countryCode }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await getApi(
    `/user/updateMobile?v=${VERSION_NO}&X-Auth-Token=${authToken}&newMobile=${mobileNumber}&otp=${otp}&countryCode=${countryCode}`
  );
  return response?.data;
});
