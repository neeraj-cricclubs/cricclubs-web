import { createSlice } from "@reduxjs/toolkit";
import { set } from "lodash";
import { getSeriesDetailsThunk } from "../../api/thunks/leagueSeriesThunk";
import { SeriesDetails } from "../../interfaces/LeagueTeamsInterface";

interface InitialValues {
  meta: { isLoading: boolean };
  selectedSeriesId?: number;
  [key: number]: { seriesDetails?: SeriesDetails };
  showShareActionSheetForSeries?: boolean;
}

const initialValues: InitialValues = {
  meta: { isLoading: false },
  selectedSeriesId: undefined,
  showShareActionSheetForSeries: false,
};

export const leagueSeriesSlice = createSlice({
  name: "leagueSeriesSlice",
  initialState: initialValues,

  reducers: {
    setSelectedSeriesId: (state, action) => {
      state.selectedSeriesId = action.payload;
    },
    setShowShareActionSheetForSeries: (state, action) => {
      state.showShareActionSheetForSeries = action.payload;
    },
  },
  extraReducers(builder) {
    builder

      .addCase(getSeriesDetailsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getSeriesDetailsThunk.fulfilled, (state, action) => {
        const id = state?.selectedSeriesId ?? 0;
        if (!state[id]) {
          state[id] = { seriesDetails: undefined };
        }
        state[id].seriesDetails = action?.payload?.data;
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getSeriesDetailsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const { setSelectedSeriesId, setShowShareActionSheetForSeries } = leagueSeriesSlice.actions;

export default leagueSeriesSlice.reducer;
