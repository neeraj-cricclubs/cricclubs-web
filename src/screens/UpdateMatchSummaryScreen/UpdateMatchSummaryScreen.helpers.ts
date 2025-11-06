import { IdValue } from "../../interfaces/ScoringInterface";
import { encrypt } from "../../utils/common";
import {
  SummaryDetaillsProps,
  SummaryFormValues,
} from "./UpdateMatchSummaryScreen.interface";

export const abandonedTypesData = [
  { id: "abandoned", value: "Abandoned" },
  { id: "forefeit", value: "Forefeit" },
  { id: "superover", value: "Super Over" },
  { id: "other", value: "Other" },
];

export const getWinnersData = (team1Data: IdValue, team2Data: IdValue) => [
  { id: 0, value: "Split Points" },
  team1Data,
  team2Data,
  { id: -2, value: "Match Will be rescheduled" },
  { id: -1, value: "0 Points to both Teams" },
];

export const transformMatchData = (data: SummaryDetaillsProps) => {
  return {
    tossWon: data?.tossWon || "",
    battingFirst: data?.battingFirst || "",
    overs: data?.maxOvers?.toString() || "",
    live_streaming_link: data?.liveStreamingLink || "",
    t1_1balls: data?.innings1Total?.overs || "",
    t1_1total: data?.innings1Total?.runs?.toString() || "",
    t1_1wickets: data?.innings1Total?.wickets?.toString() || "",
    t2_1balls: data?.innings2Total?.overs || "",
    t2_1total: data?.innings2Total?.runs?.toString() || "",
    t2_1wickets: data?.innings2Total?.wickets?.toString() || "",
    t1_2balls: data?.innings3Total?.overs || "",
    t1_2total: data?.innings3Total?.runs?.toString() || "",
    t1_2wickets: data?.innings3Total?.wickets?.toString() || "",
    t2_2balls: data?.innings4Total?.overs || "",
    t2_2total: data?.innings4Total?.runs?.toString() || "",
    t2_2wickets: data?.innings4Total?.wickets?.toString() || "",
    isAbandoned: !!data?.isAbandoned,
    abandoneType: data?.abandonedType ? data?.abandonedType?.toLowerCase() : "",
    winner:
      data?.winner !== null && data?.abandonedType && data?.abandonedType !== ""
        ? data?.winner
        : "",
    summary: data?.comment || "",
    isComplete: !!data?.isCompleted,
    matchDocLinks: data?.docLinks || [],
  };
};

export const convertOversToBalls = (overs: string): number => {
  if (!overs) return 0;
  const [wholeOvers, balls] = overs.split(".").map(Number);
  return wholeOvers * 6 + (balls || 0);
};

export const converToPayload = (data: SummaryFormValues) => {
  return {
    abandoneType: data.abandoneType,
    battingFirst:
      data.battingFirst && data.battingFirst !== ""
        ? encrypt(String(data.battingFirst))
        : undefined,
    comment: "Match comment here",
    isAbandoned: data.isAbandoned ? 1 : 0,
    isComplete: data.isComplete ? 1 : 0,
    isMatchSummary: 1,
    live_streaming_link: data?.live_streaming_link,
    matchDocLinks: data?.matchDocLinks,
    overs: data.overs ? Number(data.overs) : 0,
    t1_1balls: data.t1_1balls ? convertOversToBalls(String(data.t1_1balls)) : 0,
    t1_1total: data.t1_1total ? Number(data.t1_1total) : 0,
    t1_1wickets: data.t1_1wickets ? Number(data.t1_1wickets) : 0,
    t1_2balls: data.t1_2balls ? convertOversToBalls(String(data.t1_2balls)) : 0,
    t1_2total: data.t1_2total ? Number(data.t1_2total) : 0,
    t1_2wickets: data.t1_2wickets ? Number(data.t1_2wickets) : 0,
    t2_1balls: data.t2_1balls ? convertOversToBalls(String(data.t2_1balls)) : 0,
    t2_1total: data.t2_1total ? Number(data.t2_1total) : 0,
    t2_1wickets: data.t2_1wickets ? Number(data.t2_1wickets) : 0,
    t2_2balls: data.t2_2balls ? convertOversToBalls(String(data.t2_2balls)) : 0,
    t2_2total: data.t2_2total ? Number(data.t2_2total) : 0,
    t2_2wickets: data.t2_2wickets ? Number(data.t2_2wickets) : 0,
    tossWon:
      data.tossWon && data.tossWon !== ""
        ? encrypt(String(data.tossWon))
        : undefined,
    winner:
      data.winner && data.winner !== ""
        ? encrypt(String(data.winner))
        : undefined,
    DL: {
      isDls: data.isDls ? 1 : 0,
      t2RevisedTarget: data.isDls ? Number(data.t2RevisedTarget) : 0,
      t2RevisedBalls: data.isDls ? Number(data.t2RevisedBalls) : 0,
    },
  };
};
