import { RouteProp } from "@react-navigation/native";
import { FixtureList } from "../../interfaces/LeaguesInterface";
import { StackParamsList } from "../../interfaces/NavigationInterface";
import { IdValue } from "../../interfaces/ScoringInterface";
import { AppStackParamList } from "../../routes/AppStack";

export interface ManageFixtureRouteProps {
  mode: "Add" | "Edit";
  seriesId?: string;
  fixtureId?: string;
  fixtureData?: FixtureList;
}

export interface ManageFixtureScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<{ params: ManageFixtureRouteProps }, "params">;
}

export interface UmpiresDataProps {
  entityType?: string;
  entityId?: string;
}

export interface MatchDetails {
  series?: number | string; // Assuming seriesData?.[0]?.id could be a number or string
  teamOneId: string;
  teamTwoId: string;
  matchType: string;
  startDate: string;
  startTime: string; // Assuming startTime is a string in HH:MM format
  groundId: string;
  officiater: string;
  umpires: {
    entityType: string;
    entityId: string;
    teamId: string;
    entityText: string;
    umpireOptions: IdValue[];
    teamPlayerOptions: IdValue[];
    teamPlayerId: string;
  }[];
  scorers: string[];
  matchManager: string;
  publicNotes: string;
  privateNotes: string;
  sendNotifications: number;
}
