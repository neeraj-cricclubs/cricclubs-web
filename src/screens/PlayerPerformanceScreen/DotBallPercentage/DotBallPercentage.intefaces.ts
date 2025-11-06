import { PlayerType } from "../../../interfaces/commonInterfaces";

export interface DotBallPercentageProps {
  playerId: number;
  playerType: PlayerType;
  getLoading?: (loading: boolean) => void;
}
