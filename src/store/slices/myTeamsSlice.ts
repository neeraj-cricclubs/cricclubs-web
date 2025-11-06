import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { set } from "lodash";
import { getMyTeamsThunk } from "../../api/thunks/teamsThunk";

export interface Team {
  teamID: number;
  teamName: string;
  teamCode: string;
  captainName: string;
  captain: number;
  viceCaptainName: string;
  viceCaptain: number;
  logo_file_path: string;
  groupName: any;
  group: number;
  canUpdate: number;
  canDelete: number;
  clubId: number;
  clubName: string;
  seriesId: number;
  seriesName: string;
  dateCreated: string;
  sport: string;
}

export interface MyTeams {
  "Current Teams": Team[] | [];
  "Past Teams": Team[] | [];
}

interface myTeamsDataInitialStateProps {
  meta: { isLoading: boolean };
  data?: MyTeams[];
  selectedMatch?: MyTeams;
  pagination?: { teamPage: number };
}

const initialState: myTeamsDataInitialStateProps = {
  meta: {
    isLoading: false,
  },
  data: [],
  pagination: { teamPage: 0 },
};

const myTeamsSlice = createSlice({
  name: "myTeamsSlice",
  initialState,

  reducers: {},

  extraReducers(builder) {
    builder
      .addCase(getMyTeamsThunk.pending, (state, action) => {
        set(state, "meta", { isLoading: true });
      })
      .addCase(
        getMyTeamsThunk.fulfilled,
        (state, action: PayloadAction<{ data: MyTeams[] }>) => {
          set(state, "data", action?.payload?.data);

          set(state, "meta", { isLoading: false });
        }
      )
      .addCase(getMyTeamsThunk.rejected, (state, action) => {
        set(state, "meta", { isLoading: false });
      });
  },
});

export const {} = myTeamsSlice.actions;

export default myTeamsSlice.reducer;
