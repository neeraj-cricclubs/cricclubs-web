import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import { liveStreamingPriceInfoThunk } from "../../api/thunks/liveStreamingThunk";
import { StreamingPriceInfo } from "../../interfaces/StreamingInterface";

interface streamingState {
  meta: {
    isLoading: boolean;
  };
  streamingPriceInfo?: StreamingPriceInfo[];
}

const initialState: streamingState = {
  meta: {
    isLoading: false,
  },
};

const streamingSlice = createSlice({
  name: "streaming slice",
  initialState,

  reducers: {},

  extraReducers(builder) {
    builder

      .addCase(liveStreamingPriceInfoThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        liveStreamingPriceInfoThunk.fulfilled,
        (state, action: PayloadAction<{ data: StreamingPriceInfo }>) => {
          set(state, "streamingPriceInfo", action.payload?.data);
          set(state, "meta", { isLoading: false, status: "success" });
        }
      )
      .addCase(liveStreamingPriceInfoThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {} = streamingSlice.actions;

export default streamingSlice.reducer;
