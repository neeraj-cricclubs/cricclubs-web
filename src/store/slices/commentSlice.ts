import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {COMMENT} from '../../utils/strings';
import {set} from 'lodash';
import { createGlSlice } from '../../utils/perf-improvement/gl-redux/gl-redux';

interface InitialValues {
  selectedComment: string;
}

const initialValues: InitialValues = {
  selectedComment: '',
};

export const commentSlice = createGlSlice({
  name: COMMENT,
  initialState: initialValues,

  reducers: {
    setSelectedComment: (state, action: PayloadAction<string>) => {
      set(state, 'selectedComment', action.payload);
    },
  },
});

export const {setSelectedComment} = commentSlice.actions;

export default commentSlice.reducer;
