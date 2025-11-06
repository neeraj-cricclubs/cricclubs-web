import { createSlice } from "@reduxjs/toolkit";
import { set } from "lodash";
import {
  getProfileClaimsThunk,
  getUnApprovedPlayersThunk,
} from "../../api/thunks/leagueControlPanelThunk";
import {
  ApprovePlayers,
  ProfileClaims,
} from "../../interfaces/LeagueControlPanelInterface";

interface InitialValues {
  meta: { isLoading: boolean };
  profileClaims?: ProfileClaims[];
  unApprovedPlayers?: ApprovePlayers[];
}

const initialValues: InitialValues = {
  meta: { isLoading: false },
  profileClaims: undefined,
  unApprovedPlayers: undefined,
};

export const leagueControlPanelSlice = createSlice({
  name: "leagueControlPanelSlice",
  initialState: initialValues,

  reducers: {},
  extraReducers(builder) {
    builder

      .addCase(getUnApprovedPlayersThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getUnApprovedPlayersThunk.fulfilled, (state, action) => {
        set(state, "unApprovedPlayers", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getUnApprovedPlayersThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      })

      .addCase(getProfileClaimsThunk.pending, (state) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(getProfileClaimsThunk.fulfilled, (state, action) => {
        set(state, "profileClaims", action.payload?.data);
        set(state, "meta", { isLoading: false, status: "success" });
      })
      .addCase(getProfileClaimsThunk.rejected, (state) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {} = leagueControlPanelSlice.actions;

export default leagueControlPanelSlice.reducer;
