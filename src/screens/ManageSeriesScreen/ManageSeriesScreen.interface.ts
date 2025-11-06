import { RouteProp } from "@react-navigation/native";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { IdValue } from "../../interfaces/ScoringInterface";
import { AppStackParamList } from "../../routes/AppStack";

export interface ManageSeriesScreenRouteProps {
  mode?: "Add" | "Edit";
  type?: "standard" | "advanced" | "division";
  seriesId?: string;
  divisionId?: string;
}

interface PowerPlaySection {
  from: string;
  to: string;
  id?: string;
}

export interface ManageSeriesScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<{ params: ManageSeriesScreenRouteProps }, "params">;
}

export interface SeriesDetails {
  name: string;
  startDate?: string; // Allows `undefined` as a valid value
  groups: string;
  ballType: string;
  maximumPlayers: string;
  teamLimit: string;
  seriesType: string;
  maxOvers: string;
  powerPlay: boolean;
  powerPlaySections: PowerPlaySection[];
  winPoints: string;
  lostPoints: string;
  abandonedPoints: string;
  tiePoints: string;
  bonusPoints: string;
  rankingOrder: IdValue[];
  description: string;
  tags: string[];
  sqaudSize: string;
  pairOvers: string;
  startScore: string;
  teamRunsLost: string;
  teamRunsGain: string;
  strikeChange: boolean;
}

interface TeamLimit {
  hasLimit: boolean;
  count?: number;
}

export interface SeriesPayload {
  seriesName: string;
  startDate: string; // ISO 8601 string
  groups: number;
  ballType: string;
  maximumPlayers: number;
  teamLimit: TeamLimit;
  seriesType: string;
  startScore: number;
  teamRunsLost: number;
  teamRunsGain: number;
  strikeChange: number;
  maxOvers: number;
  winPoints: number;
  lostPoints: number;
  tiePoints: number;
  abandonedPoints: number;
  bonusPoints: number;
  description: string;
  tags: string[];
  rankingOrder: string; // Comma-separated ranking criteria
  powerPlay: PowerPlaySection[];
  logo: string; // URL or base64 string
  leagueId: string;
  lang: string;
}

export interface ConvertedPayload {
  seriesName: string;
  startDate: string;
  groups: number;
  ballType: string;
  maximumPlayers: number;
  teamLimit: { hasLimit: boolean; count?: number };
  seriesType: string;
  startScore: number;
  teamRunsLost: number;
  teamRunsGain: number;
  strikeChange: number;
  maxOvers: number;
  winPoints: number;
  lostPoints: number;
  tiePoints: number;
  abandonedPoints: number;
  bonusPoints: number;
  description: string;
  tags: string[];
  rankingOrder: string;
  powerPlay: { from: number; to: number }[];
  logo: string;
  lang: string;
  overs: number;
}

export interface SeriesDetailsApiResponse {
  ballType: string;
  description: string;
  format: string;
  groups: number;
  id: string;
  isJointWinner: number;
  isVisible: number;
  logo: string | null;
  maxOvers: number;
  maxPlayers: number;
  name: string;
  pairCricket: {
    overs: number;
    startScore: number;
    teamRunsLost: number;
    teamRunsGain: number;
    strikeChange: number;
  };
  points: {
    abandoned: number;
    bonus: number;
    lost: number;
    tie: number;
    win: number;
  };
  powerPlay: Array<{ from: string; to: string; id?: string }>; // Adjust if the structure of powerPlay is different
  rankingOrder: string;
  runner: string;
  squadSize: number;
  startDate: string; // ISO date string
  status: string;
  tags: string[];
  winner: string;
}
