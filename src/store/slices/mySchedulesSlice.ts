import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {set} from 'lodash';
import {
  getAvailabilityStatusThunk,
  mySchedulesThunk,
} from '../../api/thunks/mySchedulesThunk';
import {MY_SCHEDULES_SLICE} from '../../utils/strings';

export interface MySchedulesDataProps {
  fixtureId: number;
  clubId: number;
  teamOne: number;
  teamTwo: number;
  internalClubOne: number;
  internalClubTwo: number;
  teamOneName: string;
  teamOneCode: string | null;
  teamTwoName: string;
  teamTwoCode: string | null;
  date: string; // Format: MM/DD/YYYY
  time: string; // Format: hh:mm AM/PM
  formatedDate: string; // Format: MMM-DD-YYYY
  day: string;
  t1_logo_file_path: string;
  t2_logo_file_path: string;
  matchId: number;
  matchType: string; // Assuming "l" represents some predefined type
  location: string;
  googleMapsLink: string;
  seriesId: number;
  seriesName: string;
  statusDesc: string;
  countOfPlayerStatus: {
    clubId: number;
    fixtureId: number;
    teamId: number;
    countOfAvailablePlayers: number;
    countOfNotAvailablePlayers: number;
    countOfNotSurePlayers: number;
    countOfSelectedPlayers: number;
    isTeamFinalized: boolean;
  };
  playerRole: string; // Example: "PLAYER"
}

export interface FixturePlayer {
  playerId: number;
  fName: string;
  lName: string;
  statusCode: string; // Example: "NS", "" (empty string)
  statusDesc: string; // Example: "Not Sure", "Decision Pending"
  playingXI: boolean; // Whether the player is in the playing XI
}

interface AvailabilityStatusDataProps {
  fixtureId: number;
  fixturePlayerStatus: FixturePlayer[];
  isCaptian: boolean; // Typo corrected to "isCaptain"
  maximumPlayers: number; // Maximum allowed players
}

interface mySchedulesDataInitialStateProps {
  meta: {isLoading: boolean; availabilityStatusDataLoading: boolean};
  mySchedules?: MySchedulesDataProps[];
  selectedSchedule?: MySchedulesDataProps;
  availabilityStatusData?: AvailabilityStatusDataProps;
}

const initialState: mySchedulesDataInitialStateProps = {
  meta: {
    isLoading: false,
    availabilityStatusDataLoading: false, //
  },
  mySchedules: [],
  selectedSchedule: undefined,
  availabilityStatusData: undefined,
};

const mySchedulesSlice = createSlice({
  name: MY_SCHEDULES_SLICE,
  initialState,

  reducers: {
    setSelectedSchedule(state, action) {
      set(state, 'selectedSchedule', action.payload);
    },
  },

  extraReducers(builder) {
    builder

      .addCase(mySchedulesThunk.pending, (state, action) => {
        set(state, 'meta', {isLoading: true});
      })
      .addCase(
        mySchedulesThunk.fulfilled,
        (state, action: PayloadAction<{data: MySchedulesDataProps[]}>) => {
          set(state, 'mySchedules', action.payload?.data);
          set(state, 'meta', {isLoading: false});
        },
      )
      .addCase(mySchedulesThunk.rejected, (state, action) => {
        set(state, 'meta', {isLoading: false});
      })
      .addCase(getAvailabilityStatusThunk.pending, (state, action) => {
        set(state, 'meta', {availabilityStatusDataLoading: true});
      })
      .addCase(
        getAvailabilityStatusThunk.fulfilled,
        (state, action: PayloadAction<{data: MySchedulesDataProps[]}>) => {
          set(state, 'availabilityStatusData', action.payload?.data);
          set(state, 'meta', {availabilityStatusDataLoading: false});
        },
      )
      .addCase(getAvailabilityStatusThunk.rejected, (state, action) => {
        set(state, 'meta', {availabilityStatusDataLoading: false});
      });
  },
});

export const {setSelectedSchedule} = mySchedulesSlice.actions;

export default mySchedulesSlice.reducer;
