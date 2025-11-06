import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {NO_INTERNET} from '../../utils/strings';

export interface NoInternetInitialValues {
  show?: boolean;
  title?: string;
  message?: string;
}

export const noInternetInitialValues: NoInternetInitialValues = {
  show: false,
  title: 'No Internet',
  message: 'Please try again',
};

export const noInternetSlice = createSlice({
  name: NO_INTERNET,
  initialState: noInternetInitialValues,
  reducers: {
    setNoInternetInfo: (
      state,
      action: PayloadAction<Partial<NoInternetInitialValues>>,
    ) => {
      state.show = action.payload.show;
      state.title = action.payload.title;
      state.message = action.payload.message;
    },
  },
});

export const {setNoInternetInfo} = noInternetSlice.actions;

export default noInternetSlice.reducer;
