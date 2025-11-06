import { PlayerType } from "../../../interfaces/commonInterfaces";

export interface BoundaryBallPercentageProps {
  playerId: number;
  playerType: PlayerType;
  getLoading?: (loading: boolean) => void;
}
