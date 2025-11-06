import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {set} from 'lodash';
import {StringOrNumber} from '../../interfaces/ScoringInterface';
import {ADD_REMOVE_PLAYER_SLICE, COMMENT} from '../../utils/strings';
import {AddNewPlayers} from '../../components/AddNewPlayersComponent';

interface InitialValues {
  selectedComment: string;
  addedTeamOnePlayers: StringOrNumber[];
  addedTeamTwoPlayers: StringOrNumber[];
  removedTeamOnePlayers: StringOrNumber[];
  removedTeamTwoPlayers: StringOrNumber[];
  teamOneNewPlayers: AddNewPlayers[];
  teamTwoNewPlayers: AddNewPlayers[];
}

const initialValues: InitialValues = {
  selectedComment: '',
  addedTeamOnePlayers: [],
  addedTeamTwoPlayers: [],
  removedTeamOnePlayers: [],
  removedTeamTwoPlayers: [],
  teamOneNewPlayers: [],
  teamTwoNewPlayers: [],
};

export const addRemovePlayersSlice = createSlice({
  name: ADD_REMOVE_PLAYER_SLICE,
  initialState: initialValues,

  reducers: {
    setAddedTeamOnePlayers: (
      state,
      action: PayloadAction<StringOrNumber[]>,
    ) => {
      set(state, 'addedTeamOnePlayers', action.payload);
    },
    setAddedTeamTwoPlayers: (
      state,
      action: PayloadAction<StringOrNumber[]>,
    ) => {
      set(state, 'addedTeamTwoPlayers', action.payload);
    },
    setRemovedTeamOnePlayers: (
      state,
      action: PayloadAction<StringOrNumber[]>,
    ) => {
      set(state, 'removedTeamOnePlayers', action.payload);
    },
    setRemovedTeamTwoPlayers: (
      state,
      action: PayloadAction<StringOrNumber[]>,
    ) => {
      set(state, 'removedTeamTwoPlayers', action.payload);
    },
    setTeamOneNewPlayers: (state, action: PayloadAction<AddNewPlayers[]>) => {
      set(state, 'teamOneNewPlayers', action.payload);
    },
    setTeamTwoNewPlayers: (state, action: PayloadAction<AddNewPlayers[]>) => {
      set(state, 'teamTwoNewPlayers', action.payload);
    },
  },
});

export const {
  setAddedTeamOnePlayers,
  setAddedTeamTwoPlayers,
  setTeamOneNewPlayers,
  setTeamTwoNewPlayers,
  setRemovedTeamOnePlayers,
  setRemovedTeamTwoPlayers,
} = addRemovePlayersSlice.actions;

export default addRemovePlayersSlice.reducer;
