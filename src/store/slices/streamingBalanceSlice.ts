import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import { streamingBalanceThunk } from "../../api/thunks/streamingBalanceThunk";

export interface BallData {
  oversBowled: string;
  oversRemaining: string;
  data: string[];
}

interface StreamBalanceDataInitialStateProps {
  meta: { isLoading: boolean };
  data?: number;
  showModal: boolean;
  modalData: { modalTitle: string; modalBody: string };
  showLoader: boolean;
}

const initialState: StreamBalanceDataInitialStateProps = {
  meta: {
    isLoading: false,
  },
  data: undefined,
  showModal: false,
  modalData: { modalTitle: "", modalBody: "" },
  showLoader: false,
};

const streamingBalanceSlice = createSlice({
  name: "streamBalance",
  initialState,
  reducers: {
    setStreamBalanceInStore: (state, action: PayloadAction<string>) => {
      set(state, "data", action.payload);
    },
    setShowModal: (state, action: PayloadAction<boolean>) => {
      set(state, "showModal", action.payload);
    },
    setModalMessage: (
      state,
      action: PayloadAction<{ modalTitle: string; modalBody: string }>
    ) => {
      set(state, "modalData", action.payload);
    },
    setShowLoader: (state, action: PayloadAction<boolean>) => {
      set(state, "showLoader", action.payload);
    },
  },

  extraReducers(builder) {
    builder

      .addCase(streamingBalanceThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        streamingBalanceThunk.fulfilled,
        (state, action: PayloadAction<{ data: number }>) => {
          set(state, "data", action.payload?.data);
          set(state, "meta", { isLoading: false, status: "success" });
        }
      )
      .addCase(streamingBalanceThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {
  setStreamBalanceInStore,
  setShowModal,
  setModalMessage,
  setShowLoader,
} = streamingBalanceSlice.actions;

export default streamingBalanceSlice.reducer;
