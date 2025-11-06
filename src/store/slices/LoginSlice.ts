import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import * as JsEncryptModule from "jsencrypt";
import { set } from "lodash";
import { postApi } from "../../api/ApiClient";
import { RyctonElkaPucPEskbR, VERSION_NO } from "../../utils/constants";
import { getStoredValueForKey } from "../../utils/LocalStorage";
import { setGlReduxUser } from "../../utils/perf-improvement/gl-redux/gl-redux";
import { LOGIN_SLICE, LOGIN_WITH_MOBILE_NUMBER } from "../../utils/strings";

const loginWithUserNameThunk = createAsyncThunk<
  any,
  { userName: string; password: string }
>(LOGIN_WITH_MOBILE_NUMBER, async ({ userName, password }, thunkAPI) => {
  let RSAEncrypt = new JsEncryptModule.JSEncrypt();
  RSAEncrypt.setPublicKey(RyctonElkaPucPEskbR);
  let encryptedChecksum1 = RSAEncrypt.encrypt(userName + "");
  let encryptedChecksum2 = RSAEncrypt.encrypt(password + "");

  const oneSignalId = await getStoredValueForKey("oneSignalId");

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

export interface LoginDetails {
  academyClubId: number;
  authToken: string;
  countryCode: string;
  currentPlayer: any;
  email: string;
  fName: string;
  isGlobalUser: number;
  isStreamingAllowed: number;
  lName: string;
  mergePlayers: any;
  phone: string;
  playerId: number;
  profileImage: string;
  userId: number;
  userName: string;
  userTypeMap: any;
}
interface LoginState {
  meta: {
    isLoading: boolean;
  };
  user: string;
  skipLogin: boolean;
  backgroundMillis: number;
  foregroundMillis: number;
  isSessionExpired: boolean;
  loginDetails?: LoginDetails;
  appState: boolean;
  isLanguageModalOpen: boolean;
}

const initialState: LoginState = {
  meta: {
    isLoading: false,
  },
  user: "",
  skipLogin: false,
  backgroundMillis: 0,
  foregroundMillis: 0,
  isSessionExpired: false,
  loginDetails: undefined,
  appState: false,
  isLanguageModalOpen: false,
};

const loginSlice = createSlice({
  name: LOGIN_SLICE,
  initialState,

  reducers: {
    setUserInStore: (state, action: PayloadAction<string>) => {
      set(state, "user", action.payload);
      setGlReduxUser(action.payload);
    },
    setSkipLoginInStore: (state, action: PayloadAction<boolean>) => {
      set(state, "skipLogin", action.payload);
    },
    setSessionExpired: (state, action: PayloadAction<boolean>) => {
      set(state, "isSessionExpired", action.payload);
    },
    setLoginDetails: (
      state,
      action: PayloadAction<LoginDetails | undefined>
    ) => {
      set(state, "loginDetails", action.payload);
    },
    setAppEnteringBackgroundMillis: (state, action) => {
      set(state, "backgroundMillis", action.payload);
    },
    setAppEnteringForegroundMillis: (state, action) => {
      set(state, "foregroundMillis", action.payload);
    },
    setAppState: (state, action) => {
      set(state, "appState", action.payload);
    },
    setIsLanguageModalOpen: (state, action) => {
      set(state, "isLanguageModalOpen", action.payload);
    },
    setProfileImage: (state, action) => {
      // set(state, "appState", action.payload);
      if (state.loginDetails) state.loginDetails.profileImage = action.payload;
    },
  },

  extraReducers(builder) {
    builder

      .addCase(loginWithUserNameThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        loginWithUserNameThunk.fulfilled,
        (state, action: PayloadAction<{ data: LoginDetails }>) => {
          set(state, "meta", { isLoading: false, status: "success" });
        }
      )
      .addCase(loginWithUserNameThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {
  setAppState,
  setUserInStore,
  setLoginDetails,
  setProfileImage,
  setSessionExpired,
  setSkipLoginInStore,
  setIsLanguageModalOpen,
  setAppEnteringBackgroundMillis,
  setAppEnteringForegroundMillis,
} = loginSlice.actions;

export default loginSlice.reducer;
