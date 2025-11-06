export interface ClubPlayerListProps {
  getSelectedPlayers?: (players: { [key: number]: boolean }) => void;
  team?: "1" | "2";
}
