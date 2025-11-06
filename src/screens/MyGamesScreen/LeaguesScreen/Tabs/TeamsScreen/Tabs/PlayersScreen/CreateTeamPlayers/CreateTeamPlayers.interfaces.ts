export interface PlayerDetails {
  playerID: number;
  firstName: string;
  lastName: string;
}

export interface NewPlayerDetails {
  tempId: number;
  fName: string;
  lName: string;
  email: string;
}

export interface AddNewPlayers {
  firstName: string;
  lastName: string;
  email: string;
  customPlayerId?: string;
}

export interface ShowError {
  firstName: boolean;
  lastName: boolean;
  dcbId: boolean;
}
