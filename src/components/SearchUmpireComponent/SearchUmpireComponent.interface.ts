import { IdValue } from "../../interfaces/ScoringInterface";

export interface FormValues {
  umpires: {
    entityType: string;
    entityId: string;
    teamId: string;
    entityText: string;
    umpireOptions: IdValue[];
    teamPlayerOptions: IdValue[];
    teamPlayerId: string;
  }[];
}
