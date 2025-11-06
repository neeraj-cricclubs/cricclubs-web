import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {set} from 'lodash';
import {
  getGroundsThunk,
  getScorersThunk,
} from '../../api/thunks/ManageFixtureThunk';
import {Ground} from '../../interfaces/ManageFixtureInterface';

interface InitialValues {
  meta: {isLoading: boolean};
  grounds?: Ground[];
  scorers?: {[key: string]: number};
}

const initialValues: InitialValues = {
  meta: {isLoading: false},
  grounds: undefined,
  scorers: undefined,
};

export const manageFixtureSlice = createSlice({
  name: 'manageFixture',
  initialState: initialValues,
  reducers: {},
  extraReducers(builder) {
    builder

      .addCase(getGroundsThunk.pending, (state, action) => {
        set(state, 'meta', {isLoading: true});
      })
      .addCase(
        getGroundsThunk.fulfilled,
        (state, action: PayloadAction<{data: Ground[]}>) => {
          set(state, 'grounds', action.payload?.data);
          set(state, 'meta', {isLoading: false});
        },
      )
      .addCase(getGroundsThunk.rejected, (state, action) => {
        set(state, 'meta', {isLoading: false});
      })
      .addCase(getScorersThunk.pending, (state, action) => {
        set(state, 'meta', {isLoading: true});
      })
      .addCase(
        getScorersThunk.fulfilled,
        (state, action: PayloadAction<{data: Ground[]}>) => {
          set(state, 'scorers', action.payload?.data);
          set(state, 'meta', {isLoading: false});
        },
      )
      .addCase(getScorersThunk.rejected, (state, action) => {
        set(state, 'meta', {isLoading: false});
      });
  },
});

export const {} = manageFixtureSlice.actions;

export default manageFixtureSlice.reducer;
