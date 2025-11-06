import { createSlice } from '@reduxjs/toolkit';
import { NET_INFO } from '../../utils/strings';

interface InitialValues {
  isConnected: boolean;
}

const initialValues: InitialValues = { isConnected: false };

export const netInfoSlice = createSlice({
  name: NET_INFO,
  initialState: initialValues,
  reducers: {
    setNetInfo: (state, action) => {
      // Store in global as well for referencing without Redux (to avoid require cycles)
      global.otherMeta = { isConnected: action.payload };
      state.isConnected = action.payload;
    },
  },
});

export const { setNetInfo } = netInfoSlice.actions;

export default netInfoSlice.reducer;
