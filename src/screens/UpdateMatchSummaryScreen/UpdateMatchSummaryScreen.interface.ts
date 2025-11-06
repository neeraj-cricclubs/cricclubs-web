import { RouteProp } from "@react-navigation/native";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { AppStackParamList } from "../../routes/AppStack";

export interface UpdateMatchSummaryRouteProps {
  matchId: string;
  fixtureId: string;
  type: string;
  onSuccess?: (isComplete: number) => void;
}

export interface UpdateMatchSummaryScreenProps<
  T extends keyof AppStackParamList
> extends StackParamsList<T> {
  route: RouteProp<{ params: UpdateMatchSummaryRouteProps }, "params">;
}

export interface SummaryDetaillsProps {
  matchId: number;
  fixtureId: number;
  t1Id: number;
  t2Id: number;
  t1Name: string;
  t2Name: string;
  tossWon: number;
  liveStreamingLink: string;
  isAbandoned: number;
  abandonedType: string;
  winner: number;
  comment: string;
  isCompleted: number;
  docLinks: string | null;
  association: string | null;
  seriesType: string;
  battingFirst: number;
  maxOvers: number;
  innings1Total: InningsTotal;
  innings2Total: InningsTotal;
  innings3Total: InningsTotal | null;
  innings4Total: InningsTotal | null;
}

interface InningsTotal {
  runs: number;
  wickets: number;
  overs: string;
}

export interface SummaryFormValues {
  tossWon: string;
  battingFirst: string;
  overs: string;
  live_streaming_link: string;
  t1_1balls: string;
  t1_1total: string;
  t1_1wickets: string;
  t1_2balls: string;
  t1_2total: string;
  t1_2wickets: string;
  t2_1balls: string;
  t2_1total: string;
  t2_1wickets: string;
  t2_2balls: string;
  t2_2total: string;
  t2_2wickets: string;
  isAbandoned: boolean;
  abandoneType: string;
  winner: string;
  isDls: boolean;
  t2RevisedTarget: string;
  t2RevisedBalls: string;
  summary: string;
  isComplete: boolean;
  matchDocLinks?: string[]; // Use a specific type if matchDocLinks structure is known
}

export interface InningsConfigProps {
  team: "1" | "2";
  innings: "1" | "2";
}

export interface BattingAndBowlingTeamsProps {
  battingTeam: string;
  bowlingTeam: string;
}
