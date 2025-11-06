import axios from "axios";
import {
  setError,
  setErrorTitle,
  setIsErrorModalOpen,
} from "../store/slices/errorSlice";
import { setSessionExpired } from "../store/slices/LoginSlice";
import store from "../store/store";
import { getContentToken } from "../utils/common";
import { LOGIN_ERROR_MSGS, TEST_BASE_URL } from "../utils/constants";
import { OOPS, SOMETHING_WRONG } from "../utils/strings";

const axiosInstance = axios.create({
  baseURL: TEST_BASE_URL,
});

// Add a request interceptor to dynamically set headers
axiosInstance.interceptors.request.use(
  (config) => {
    // Dynamically update the X-Content-Token header for every request
    config.headers["X-Content-Token"] = getContentToken();

    // Set 'Content-Type' dynamically
    if (config.data instanceof FormData) {
      config.headers["Content-Type"] = "multipart/form-data";
    } else {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  async (response) => {
    if (
      response?.data?.errorCode === "RD404" ||
      response?.data?.errorCode === "RE001" ||
      LOGIN_ERROR_MSGS.includes(response?.data?.errorMessage)
    ) {
      store.dispatch(setSessionExpired(true));
    }
    return response;
  },
  async (error) => {
    if (error.response.status === 401) {
      console.log("Unauthorized, redirecting to login...");
    } else if (error.response.status === 500) {
      store.dispatch(setError(SOMETHING_WRONG));
      store.dispatch(setErrorTitle(OOPS));
      store.dispatch(setIsErrorModalOpen(true));
    }
    return Promise.reject(error);
  }
);

export const testGetApi = async (path, ...rest) => {
  try {
    const response = await axiosInstance.get(path, ...rest);
    return response;
  } catch (error) {
    if (error.response) {
      return error.response;
    }
    throw new Error(error);
  }
};

export const testPostApi = async (path, data, ...rest) => {
  try {
    const response = await axiosInstance.post(path, data, ...rest);
    return response;
  } catch (error) {
    if (error.response) {
      return error.response;
    }
    throw new Error(error);
  }
};

export const testPutApi = async (path, data, ...rest) => {
  try {
    const response = await axiosInstance.put(path, data, ...rest);
    return response;
  } catch (error) {
    if (error.response) {
      return error.response;
    }
    throw new Error(error);
  }
};

export const testDeleteApi = async (path, ...rest) => {
  try {
    const response = await axiosInstance.delete(path, ...rest);
    return response;
  } catch (error) {
    if (error.response) {
      return error.response;
    }
    throw new Error(error);
  }
};
