import { IdValue } from "../../interfaces/ScoringInterface";
import { ALL } from "../../utils/strings";

export enum BallLengthTypes {
  All = "All",
  Yorker = "Yorker",
  Full = "Full",
  Good = "Good",
  Short = "Short",
  VeryShort = "Very Short",
}

export const OFF_SIDE = "Offside";
export const LEG_SIDE = "Legside";
export const STUMPS = "Stumps";
export const TWO_M = "2M";
export const SIX_M = "6M";
export const EIGHT_M = "8M";
export const HALF_WAY = "Half Way";
export const YORKER = "Yorker";
export const FULL = "Full";
export const GOOD = "Good";
export const SHORT = "Short";
export const VERY_SHORT = "Very Short";

interface PlayerDetails {
  playerID: number;
  playerName: string;
  profilepic_file_path: string;
  role: string;
  capOrViceCapOrWk: string;
}

export const getBattingPlayersList = ({
  matchInfo,
  selectedTeam,
}: {
  matchInfo: any;
  selectedTeam: IdValue;
}) => {
  if (selectedTeam?.id === "both") return [];
  if (matchInfo?.teamOneName === selectedTeam?.value) {
    const data = matchInfo?.team1Players?.map((item) => ({
      id: item?.playerID,
      value: item?.playerName,
    }));
    return [{ id: ALL, value: ALL }, ...(data ?? [])];
  } else {
    const data = matchInfo?.team2Players?.map((item) => ({
      id: item?.playerID,
      value: item?.playerName,
    }));

    return [{ id: ALL, value: ALL }, ...(data ?? [])];
  }
};

export const getBowlingPlayersList = ({
  matchInfo,
  selectedTeam,
}: {
  matchInfo: any;
  selectedTeam: IdValue;
}) => {
  if (selectedTeam?.id === "both") return [];
  if (matchInfo?.teamOneName === selectedTeam?.value) {
    const data = matchInfo?.team2Players?.map((item) => ({
      id: item?.playerID,
      value: item?.playerName,
    }));
    return [{ id: ALL, value: ALL }, ...(data ?? [])];
  } else {
    const data = matchInfo?.team1Players?.map((item) => ({
      id: item?.playerID,
      value: item?.playerName,
    }));

    return [{ id: ALL, value: ALL }, ...(data ?? [])];
  }
};
