import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {LOADER} from '../../utils/strings';

export const loaderSlice = createSlice({
  name: LOADER,
  initialState: {
    loading: false,
  },

  reducers: {
    setLoader: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const {setLoader} = loaderSlice.actions;

export default loaderSlice.reducer;
