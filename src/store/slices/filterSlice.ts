import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface FilterState {
  selectedYear: string;
  selectedSeriesId: string | number;
  selectedSeriesName: string;
   hasInitialized: boolean;
   selectedTab:string
}

const initialState: FilterState = {
  selectedYear: "All Years",
  selectedSeriesId: "",
  selectedSeriesName: "",
   hasInitialized: false,
   selectedTab:"Results"
};

const filterSlice = createSlice({
  name: "filter",
  initialState,
  reducers: {
    setSelectedYear(state, action: PayloadAction<string>) {
      state.selectedYear = action.payload;
    },
    setSelectedSeries(
      state,
      action: PayloadAction<{ id: string | number; seriesName: string }>
    ) {
      state.selectedSeriesId = action.payload.id;
      state.selectedSeriesName = action.payload.seriesName;
    },
    setHasInitialized(state, action: PayloadAction<boolean>) {
      state.hasInitialized = action.payload;
    },
      setSelectedTab(state, action: PayloadAction<string>) {
      state.selectedTab = action.payload;
    },
    resetFilters(state) {
      state.selectedYear = "All Years";
      state.selectedSeriesId = "";
      state.selectedSeriesName = "";
      state.hasInitialized = false;
      state.selectedTab="Results"
    },
  },
});

export const { setSelectedYear, setSelectedSeries, resetFilters, setHasInitialized,setSelectedTab } = filterSlice.actions;
export default filterSlice.reducer;
