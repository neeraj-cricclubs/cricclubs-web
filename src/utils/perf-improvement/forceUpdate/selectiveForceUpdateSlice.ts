import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type ForceUpdateState = {
    [componentName: string]: number;
  };
  
  const initialState: ForceUpdateState = {};

export const selectiveForceUpdateSlice = createSlice({
    name: 'forceUpdate',
    initialState,
    reducers: {
      registerComponent: (state, action: PayloadAction<string>) => {
        const name = action.payload;
        if (!(name in state)) {
          state[name] = 0;
        }
      },
      unregisterComponent: (state, action: PayloadAction<string>) => {
        delete state[action.payload];
      },
      bumpComponentVersion: (state, action: PayloadAction<string[]>) => {
        for (const name of action.payload) {
          if (name in state) {
            state[name]++;
          }
        }
      },
    },
  });
  
  export const {
    registerComponent,
    unregisterComponent,
    bumpComponentVersion,
  } = selectiveForceUpdateSlice.actions;

  export default selectiveForceUpdateSlice.reducer;