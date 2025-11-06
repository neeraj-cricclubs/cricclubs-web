export interface TimeValues {
  values1: string;
  values2: string;
}

export interface UmpireMatchReportData {
  // umpireOne: {
  //   name: string;
  //   email: string;
  // };
  // umpireTwo: {
  //   name: string;
  //   email: string;
  // };
  // scorerName: string;
  // scorerEmail: string;
  // series: {
  //   name: string;
  //   id: string;
  //   maxOvers: number;
  // };
  // division: {
  //   name: string;
  //   id: string;
  //   maxOvers: number;
  // };
  // venue: string;
  // teamOne: TeamDetails;
  // teamTwo: TeamDetails;
  // DL: {
  //   isDls: number;
  //   t2RevisedTarget: number;
  //   t2RevisedOvers: string;
  // };
  // result: string;
  // inningsOne: TimePeriod;
  // inningsTwo: TimePeriod;
  // intervalOne: TimePeriod[];
  // intervalTwo: TimePeriod[];
  // interruptOne: TimePeriod[];
  // interruptTwo: TimePeriod[];
  // incidents: Incident[];
  // matchDate: string;
  // matchId: string;
  // fixtureId: string;
  // matchType: string;
  // tossWon: string;
  // teamAssessment: TeamAssessment;
  // groundAssessment: GroundAssessment;
  // otherMatters: string;
  // groundCondition: string;
  // docLinks: DocumentLink[];
  // allowancesOne: string[];
  // allowancesTwo: string[];

  umpire1Name: string;
  umpire2Name: string;
  scorerName: string;
  scheduleTime: string;
  division: string;
  umpire1Email: string;
  umpire2Email: string;
  scorerEmail: string;
  venue: string;
  teamOneName: string;
  teamTwoName: string;
  teamOneCaptain: string;
  teamTwoCaptain: string;
  teamOneTotal: number;
  teamTwoTotal: number;
  teamOneOvers: string;
  teamOneWickets: number;
  teamTwoOvers: string;
  teamTwoWickets: number;
  dlsUsed: string;
  oversReduced: number;
  result: string;
  revisedTarget: string;
  innings1: string | null;
  innings2: string | null;
  interval1: string | null;
  interval2: string | null;
  interrupt1: string | null;
  interrupt2: string | null;
  incidents: string | null;
  matchDate: string;
  matchId: number;
  fixtureId: number;
  team1Name: string;
  team2Name: string;
  t1CaptainName: string | null;
  t2CaptainName: string | null;
  matchType: string;
  tossWon: string;
  asses: string | null;
  asses1: string | null;
  asses2: string | null;
  asses3: string | null;
  asses4: string | null;
  asses5: string | null;
  asses6: string | null;
  asses7: string | null;
  otherMatters: string | null;
  groundCondition: string | null;
  teamOnePoints: string;
  teamTwoPoints: string;
  asses8: string | null;
  asses9: string | null;
  asses10: string | null;
  asses11: string | null;
  asses12: string | null;
  asses13: string | null;
  offence: string | null;
  otherOffence: string | null;
  startTime1: string | null;
  endTime1: string | null;
  startTime2: string | null;
  endTime2: string | null;
  innings1Asses1: string | null;
  innings1Asses2: string | null;
  innings1Asses3: string | null;
  innings1Asses4: string | null;
  innings1Asses5: string | null;
  innings1Asses6: string | null;
  innings1Asses7: string | null;
  innings2Asses1: string | null;
  innings2Asses2: string | null;
  innings2Asses3: string | null;
  innings2Asses4: string | null;
  innings2Asses5: string | null;
  innings2Asses6: string | null;
  innings2Asses7: string | null;
  docLinks: string[] | null;
  anyOtherComments: string | null;
  allowances1: string | null;
  allowances2: string | null;
}

interface TeamDetails {
  noOfPlayers: number;
  id: string;
  name: string;
  captain: {
    id: string;
    name: string;
  };
  firstInnings: InningsDetails;
  secondInnings: InningsDetails;
  points: string;
}

interface InningsDetails {
  total: number;
  overs: string;
  wickets: number;
}

interface TimePeriod {
  startTime: string;
  endTime: string;
}

interface Incident {
  report: string;
  teamId: string;
  description: string;
  incidentType: string;
  playerId: string;
  offence: string;
  over: string;
  time: string;
  ball: string;
}

interface TeamAssessment {
  homeTeam: string;
  homeTeamCaptain: string;
  awayTeam: string;
  awayTeamCaptain: string;
}

interface GroundAssessment {
  pitchCreaseMarking: string;
  outerCircleMarking: string;
  boundaryMarking: string;
  sightScreenSatisfaction: string;
}

interface DocumentLink {
  docId: string;
  docName: string;
  docFilePath: string;
}

export interface UmpireMatchReportValues {
  innings1StartTime: string;
  innings1EndTime: string;
  innings1Interval1StartTime: string;
  innings1Interval1EndTime: string;
  innings1Interval2StartTime: string;
  innings1Interval2EndTime: string;
  innings1Interval3StartTime: string;
  innings1Interval3EndTime: string;
  innings1Interruptions: Array<{ startTime: string; endTime: string }>;
  innings1Allowances: string[];
  innings2Interruptions: Array<{ startTime: string; endTime: string }>;
  innings2Allowances: string[];
  innings2StartTime: string;
  innings2EndTime: string;
  innings2Interval1StartTime: string;
  innings2Interval1EndTime: string;
  innings2Interval2StartTime: string;
  innings2Interval2EndTime: string;
  innings2Interval3StartTime: string;
  innings2Interval3EndTime: string;
  incidents: Array<{
    teamId: string;
    description: string;
    incidentType: string;
    playerId: string;
    offence: string;
    over: string;
    time: string;
    ball: string;
  }>;
  team1AssessmentTeam: string;
  team1AssessmentCaptain: string;
  team2AssessmentTeam: string;
  team2AssessmentCaptain: string;
  pitchCreaseMarking: string;
  outerCircleMarking: string;
  boundaryMarking: string;
  sightScreenSatisfaction: string;
  groundCondition: string;
  otherMatters: string;
  docLinks: DocumentLink[];

  startTime1?: string;
  startTime2?: string;
  endTime1?: string;
  endTime2?: string;

  innings1Asses1: string;
  innings1Asses2: string;
  innings1Asses3: string;
  innings1Asses4: string;
  innings1Asses5: string;
  innings1Asses6: string;
  innings1Asses7: string;
  innings2Asses1: string;
  innings2Asses2: string;
  innings2Asses3: string;
  innings2Asses4: string;
  innings2Asses5: string;
  innings2Asses6: string;
  innings2Asses7: string;
}
