import { Platform } from "react-native";
import {
  setError,
  setErrorTitle,
  setIsErrorModalOpen,
} from "../store/slices/errorSlice";
import { setSessionExpired } from "../store/slices/LoginSlice";
import store from "../store/store";
import { getContentToken } from "../utils/common";
import { BASE_URL, LOGIN_ERROR_MSGS } from "../utils/constants";
import { OOPS, SOMETHING_WRONG } from "../utils/strings";

const fetchWrapper = async (
  method: string,
  path: string,
  data = null,
  options = {}
) => {
  const isFullUrl = /^https?:\/\//.test(path);
  const url = isFullUrl ? path : `${BASE_URL}${path}`;

  const isWeb = Platform.OS === "web";

  // Domains where X-Content-Token should be excluded for web

  const shouldExcludeToken =
    isWeb && (url.includes("social") || url.includes("chat"));

  const headers = {
    Connection: "keep-alive",
    "Content-Type":
      data instanceof FormData ? "multipart/form-data" : "application/json",
    ...(options?.headers ?? {}),
    ...(shouldExcludeToken ? {} : { "X-Content-Token": getContentToken() }),
  };

  delete options?.headers;

  const config = {
    method,
    headers,
    body: data
      ? data instanceof FormData
        ? data
        : JSON.stringify(data)
      : null,
    ...(options ?? {}),
  };

  const totalState = store?.getState();

  const isSessionExpired = totalState?.login?.isSessionExpired;
  const isConnected = totalState?.netInfo?.isConnected;

  if (!isSessionExpired) {
    try {
      const response = await fetch(url, config);
      const responseData = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          console.log("Unauthorized, redirecting to login...");
        } else if (response.status === 500) {
          store?.dispatch(setError(SOMETHING_WRONG));
          store?.dispatch(setErrorTitle(OOPS));
          store?.dispatch(setIsErrorModalOpen(true));
          return;
        }
        return { data: responseData };
      }

      if (
        responseData?.errorCode === "RD404" ||
        responseData?.errorCode === "RE001" ||
        LOGIN_ERROR_MSGS.includes(responseData?.errorMessage)
      ) {
        store?.dispatch(setSessionExpired(true));
        return;
      } else if (
        responseData?.errorCode === "SEC001" ||
        responseData?.data?.error === 406
      ) {
        store?.dispatch(setError(responseData?.errorMessage));
        store?.dispatch(setErrorTitle(OOPS));
        store?.dispatch(setIsErrorModalOpen(true));
        return;
      }

      // if ("responseState" in responseData && !responseData?.responseState) {
      //   store.dispatch(
      //     setError(responseData?.errorMessage ?? "Something went wrong")
      //   );
      //   store.dispatch(setErrorTitle(OOPS));
      //   store.dispatch(setIsErrorModalOpen(true));
      //   return;
      // }

      return { data: responseData };
    } catch (error) {
      if ((!error || Object.keys(error).length === 0) && isConnected) {
        store?.dispatch(setError(SOMETHING_WRONG));
        store?.dispatch(setErrorTitle(OOPS));
        store?.dispatch(setIsErrorModalOpen(true));
        return;
      } else {
        return error;
      }
    }
  }
};

export const getApi = async (path, options = {}) => {
  try {
    return await fetchWrapper("GET", path, null, options);
  } catch (error) {
    return error;
  }
};

export const postApi = async (path, data, options = {}) => {
  try {
    return await fetchWrapper("POST", path, data, options);
  } catch (error) {
    return error;
  }
};

export const putApi = async (path, data, options = {}) => {
  try {
    return await fetchWrapper("PUT", path, data, options);
  } catch (error) {
    return error;
  }
};

export const deleteApi = async (path, options = {}) => {
  try {
    return await fetchWrapper("DELETE", path, null, options);
  } catch (error) {
    return error;
  }
};
