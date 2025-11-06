export interface MvpPlayersComponentProps {
  numberOfPlayersToShow?: number;
  hasViewMoreOption?: boolean;
  getSelectedPlayer?: (playerId: number) => void;
  clubId?: number;
  matchId?: number;
  maxmimumPlayersTobeRender?: number;
  disablePlayerSelection?: boolean;
  onPlayerPress?: (playerId: number) => void;
}
