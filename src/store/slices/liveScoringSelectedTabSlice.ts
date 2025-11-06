import {createSlice} from '@reduxjs/toolkit';
import {ScoreTabParamList} from '../../routes/LiveMatchesTopTabs';
import {LIVE_SCORING_SELECTED_TAB} from '../../utils/strings';

interface InitialValues {
  selectedTab?: keyof ScoreTabParamList;
}

const initialValues: InitialValues = {selectedTab: undefined};

export const liveScoringSelectedTabSlice = createSlice({
  name: LIVE_SCORING_SELECTED_TAB,
  initialState: initialValues,
  reducers: {
    setliveScoringSelectedTab: (state, action) => {
      state.selectedTab = action.payload;
    },
  },
});

export const {setliveScoringSelectedTab} = liveScoringSelectedTabSlice.actions;

export default liveScoringSelectedTabSlice.reducer;
