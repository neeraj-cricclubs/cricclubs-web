import { createSlice } from "@reduxjs/toolkit";
import { set } from "lodash";
import {
  getConnectionsListThunk,
  getFollowersListThunk,
  getMyClubsThunk,
  getPlayerMatchesThunk,
  getStatsThunk,
  getUserDetailsThunk,
  getUserProfileDetailsThunk,
  getUserSocialDataThunk,
} from "../../api/thunks/userProfileThunk";
import {
  Connection,
  Followers,
  MyLeague,
  MyMatches,
  PlayerStats,
  UserDetails,
} from "../../interfaces/UserProfileInterface";

interface InitialValues {
  meta: { isLoading: boolean };
  selectedUserId?: number;
  selectedPlayerId?: number;
  userProfileDetails?: UserDetails;
  showShareActionSheetForUserProfile?: boolean;
  [key: number]: {
    data: {
      userDetails?: UserDetails;
      userSocialDetails?: UserDetails;
      playerStats?: PlayerStats;
      myLeagues?: MyLeague[];
      connectionsList?: Connection[];
      followersList?: Followers[];
      myMatches?: MyMatches;
      myMatchesLoader: boolean;
    };
  };
}

const getUserId = (state: InitialValues) => {
  return state.selectedUserId ?? state.selectedPlayerId;
};

const initialValues: InitialValues = {
  meta: { isLoading: false },
  selectedUserId: undefined,
  showShareActionSheetForUserProfile: false,
};

export const userProfileSlice = createSlice({
  name: "userProfileSlice",
  initialState: initialValues,

  reducers: {
    clearUserProfileData: (state, action) => {
      state = {};
    },
    setSelectedUserId: (state, action) => {
      state.selectedUserId = action.payload;
    },
    setSelectedPlayerId: (state, action) => {
      state.selectedPlayerId = action.payload;
    },
    clearMyMatchesData: (state, action) => {
      const userId = getUserId(state) ?? 0;
      if (!state[userId]) {
        state[userId] = { data: {} };
      }
      state[userId].data.myMatches = action.payload ?? [];
    },
    setMyMatchesLoader: (state, action) => {
      const userId = getUserId(state) ?? 0;
      if (!state[userId]) {
        state[userId] = { data: {} };
      }
      state[userId].data.myMatchesLoader = action.payload ?? [];
    },
    setUserDetails: (state, action) => {
      const userId = getUserId(state) ?? 0;
      if (!state[userId]) {
        state[userId] = { data: {} };
      }
      state[userId].data.userDetails = action.payload ?? [];
    },
    setShowShareActionSheetForUserProfile: (state, action) => {
      state.showShareActionSheetForUserProfile = action.payload;
    },
  },
  extraReducers(builder) {
    builder

      .addCase(getUserDetailsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getUserDetailsThunk.fulfilled, (state, action) => {
        const userId = getUserId(state) ?? 0;
        if (!state[userId]) {
          state[userId] = { data: {} };
        }
        state[userId].data.userDetails = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getUserDetailsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getUserProfileDetailsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getUserProfileDetailsThunk.fulfilled, (state, action) => {
        set(state, "userProfileDetails", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getUserProfileDetailsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getUserSocialDataThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getUserSocialDataThunk.fulfilled, (state, action) => {
        const userId = getUserId(state) ?? 0;
        if (!state[userId]) {
          state[userId] = { data: {} };
        }
        state[userId].data.userSocialDetails = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getUserSocialDataThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getStatsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getStatsThunk.fulfilled, (state, action) => {
        const userId = getUserId(state) ?? 0;
        if (!state[userId]) {
          state[userId] = { data: {} };
        }
        state[userId].data.playerStats = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getStatsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getMyClubsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getMyClubsThunk.fulfilled, (state, action) => {
        const userId = getUserId(state) ?? 0;
        if (!state[userId]) {
          state[userId] = { data: {} };
        }
        state[userId].data.myLeagues = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getMyClubsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getConnectionsListThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getConnectionsListThunk.fulfilled, (state, action) => {
        const userId = getUserId(state) ?? 0;
        if (!state[userId]) {
          state[userId] = { data: {} };
        }
        state[userId].data.connectionsList = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getConnectionsListThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getFollowersListThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getFollowersListThunk.fulfilled, (state, action) => {
        const userId = getUserId(state) ?? 0;
        if (!state[userId]) {
          state[userId] = { data: {} };
        }
        state[userId].data.followersList = action.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getFollowersListThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getPlayerMatchesThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
        set(state, "myMatchesLoader", true);
      })
      .addCase(getPlayerMatchesThunk.fulfilled, (state, action) => {
        const userId = getUserId(state) ?? 0;
        if (!state[userId]) {
          state[userId] = { data: {} };
        }
        state[userId].data.myMatches = {
          cricketMatches: [
            ...(state?.[userId]?.data?.myMatches?.cricketMatches || []),
            ...(action.payload?.data?.cricketMatches ?? []),
          ],
          footBalllMatches: [
            ...(state?.[userId]?.data?.myMatches?.footBalllMatches || []),
            ...(action.payload?.data?.footBalllMatches ?? []),
          ],
          volleyballMatches: [
            ...(state?.[userId]?.data?.myMatches?.volleyballMatches || []),
            ...(action.payload?.data?.volleyballMatches ?? []),
          ],
          kabaddiMatches: [
            ...(state?.[userId]?.data?.myMatches?.kabaddiMatches || []),
            ...(action.payload?.data?.kabaddiMatches ?? []),
          ],
          khoKhoMatches: [
            ...(state?.[userId]?.data?.myMatches?.khoKhoMatches || []),
            ...(action.payload?.data?.khoKhoMatches ?? []),
          ],
          badmintonMatches: [
            ...(state?.[userId]?.data?.myMatches?.badmintonMatches || []),
            ...(action.payload?.data?.badmintonMatches ?? []),
          ],
        };

        set(state, "myMatchesLoader", false);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getPlayerMatchesThunk.rejected, (state) => {
        set(state, "myMatchesLoader", false);
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {
  clearUserProfileData,
  setSelectedUserId,
  clearMyMatchesData,
  setUserDetails,
  setSelectedPlayerId,
  setShowShareActionSheetForUserProfile,
} = userProfileSlice.actions;

export default userProfileSlice.reducer;
