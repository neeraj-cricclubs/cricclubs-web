import { PlayerType } from "../../../interfaces/commonInterfaces";

export interface BallByBallProgressionProps {
  playerId: number;
  playerType: PlayerType;
  getLoading?: (loading: boolean) => void;
}
