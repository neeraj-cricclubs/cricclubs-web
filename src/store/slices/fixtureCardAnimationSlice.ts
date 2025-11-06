import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {set} from 'lodash';
import {ERROR} from '../../utils/strings';

interface InitialValues {
  beginAnimation: boolean;
}

const initialValues: InitialValues = {beginAnimation: false};

export const fixtureCardAnimationSlice = createSlice({
  name: ERROR,
  initialState: initialValues,

  reducers: {
    setBeginAnimation: (state, action: PayloadAction<boolean>) => {
      set(state, 'beginAnimation', action.payload);
    },
  },
});

export const {setBeginAnimation} = fixtureCardAnimationSlice.actions;

export default fixtureCardAnimationSlice.reducer;
