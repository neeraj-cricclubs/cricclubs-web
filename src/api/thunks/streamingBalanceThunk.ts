import { createAsyncThunk } from "@reduxjs/toolkit";
import { STREMING_BALANCE_THUNK } from "../../utils/strings";
import { getApi, postApi } from "../ApiClient";
import { VERSION_NO } from "../../utils/constants";

export const streamingBalanceThunk = createAsyncThunk<any, {}>(
  STREMING_BALANCE_THUNK,
  async ({}, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;

    const response = await getApi(
      `/user/getStreamingMatchBalanceForUser/?v=${VERSION_NO}&X-Auth-Token=${authToken}`
    );
    return response?.data;
  }
);

export const initiatePaymentForStreaming = createAsyncThunk<
  any,
  { amount: number; currency: string; paymentGateway: string; clubId?: number }
>(
  "initiate payment thunk",
  async ({ amount, currency, paymentGateway, clubId }, thunkAPI) => {
    const authToken = (thunkAPI.getState() as any).login.user;
    let response;

    if (!!clubId) {
      response = await getApi(
        `/payment/initiatePaymentForStreaming?v=${VERSION_NO}&X-Auth-Token=${authToken}&amount=${amount}&currencyCode=${currency}&paymentGateway=${paymentGateway}&clubId=${clubId}`
      );
    } else {
      response = await getApi(
        `/payment/initiatePaymentForStreaming?v=${VERSION_NO}&X-Auth-Token=${authToken}&amount=${amount}&currencyCode=${currency}&paymentGateway=${paymentGateway}`
      );
    }

    return response?.data;
  }
);

export const completePaymentForStreaming = createAsyncThunk<
  any,
  { paymentInfo: any }
>("complete payment thunk", async ({ paymentInfo }, thunkAPI) => {
  const authToken = (thunkAPI.getState() as any).login.user;

  const response = await postApi(
    `/payment/completePaymentForStreaming?v=${VERSION_NO}&X-Auth-Token=${authToken}`,
    paymentInfo
  );

  return response?.data;
});
