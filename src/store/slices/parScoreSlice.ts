import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import { parScoreThunk } from "../../api/thunks/parscoreThunk";
import { PARSCORE_SLICE } from "../../utils/strings";

export interface BallData {
  oversBowled: string;
  oversRemaining: string;
  data: string[];
}

export interface ParScoreDataProps {
  balls: BallData[];
  team1Name: string | null;
  team2Name: string | null;
}

interface ParScoreDataInitialStateProps {
  meta: { isLoading: boolean };
  data?: ParScoreDataProps;
}

const initialState: ParScoreDataInitialStateProps = {
  meta: {
    isLoading: false,
  },
  data: undefined,
};

const parScoreSlice = createSlice({
  name: PARSCORE_SLICE,
  initialState,

  reducers: {
    setParScoreInStore: (state, action: PayloadAction<string>) => {
      set(state, "data", action.payload);
    },
  },

  extraReducers(builder) {
    builder

      .addCase(parScoreThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        parScoreThunk.fulfilled,
        (state, action: PayloadAction<{ data: ParScoreDataProps }>) => {
          set(state, "data", action.payload?.data);
          set(state, "meta", { isLoading: false, status: "success" });
        }
      )
      .addCase(parScoreThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const { setParScoreInStore } = parScoreSlice.actions;

export default parScoreSlice.reducer;
