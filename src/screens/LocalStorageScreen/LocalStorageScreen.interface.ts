import { BallObject } from "../../interfaces/ScoringInterface";

export interface MatchData {
  comments: any;
  inning1Balls: BallObject[];
  inning2Balls: BallObject[];
  inning3Balls: BallObject[];
  inning4Balls: BallObject[];
  matchId: number;
  clubId: number;
  isComplete: number;
  matchDate: string;
  teamOneId: number;
  teamOneName: string;
  teamTwoId: number;
  teamTwoName: string;
}
