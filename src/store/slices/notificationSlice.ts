import { createSlice } from "@reduxjs/toolkit";
import { set } from "lodash";
import {
  getNotificationListThunk,
  getNotificationPauseTimeThunk,
  getNotificationPreferencesThunk,
  getNotificationsCountThunk,
} from "../../api/thunks/notificationThunk";
import {
  NotificationPauseTime,
  NotificationPreferences,
  NotificationsList,
} from "../../interfaces/NotificationInterface";

interface notificationInitialStateProps {
  showModal: boolean;
  notificationCount?: number;
  meta: { isLoading: boolean };
  notificationsList?: NotificationsList;
  notificationPauseTime?: NotificationPauseTime;
  notificationPreferences?: NotificationPreferences[];
}

const initialState: notificationInitialStateProps = {
  meta: {
    isLoading: false,
  },
  showModal: false,
};

const notificationSlice = createSlice({
  name: "notificationSlice",
  initialState,

  reducers: {
    updateNotification: (state, action) => {
      set(state, "notificationsList", action.payload);
    },
    setShowModal: (state, action) => {
      set(state, "showModal", action.payload);
    },
    setNotificationPreference: (state, action) => {
      set(state, "notificationPreferences", action.payload);
    },
  },

  extraReducers(builder) {
    builder
      .addCase(getNotificationsCountThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getNotificationsCountThunk.fulfilled, (state, action) => {
        set(state, "notificationCount", action?.payload?.data);
        set(state, "meta", { isLoading: false });
      })
      .addCase(getNotificationsCountThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getNotificationListThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getNotificationListThunk.fulfilled, (state, action) => {
        set(state, "notificationsList", action?.payload?.data);
        set(state, "meta", { isLoading: false });
      })
      .addCase(getNotificationListThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getNotificationPauseTimeThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getNotificationPauseTimeThunk.fulfilled, (state, action) => {
        set(state, "notificationPauseTime", action?.payload?.data);
        set(state, "meta", { isLoading: false });
      })
      .addCase(getNotificationPauseTimeThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getNotificationPreferencesThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getNotificationPreferencesThunk.fulfilled, (state, action) => {
        set(state, "notificationPreferences", action?.payload?.data);
        set(state, "meta", { isLoading: false });
      })
      .addCase(getNotificationPreferencesThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const { setShowModal, updateNotification, setNotificationPreference } =
  notificationSlice.actions;

export default notificationSlice.reducer;
