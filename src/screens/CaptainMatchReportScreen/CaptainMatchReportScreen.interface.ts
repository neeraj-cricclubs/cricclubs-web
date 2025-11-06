export interface CaptainMatchReportDataProps {
  // matchDateTime: string;
  // matchType: string;
  // seriesName: string;
  // divisionName: string;
  // matchLocation: string;
  // captain: {
  //   teamName: string;
  //   name: string;
  //   email: string;
  //   phoneNo: string;
  // };
  // umpireOne: {
  //   arrivalTime: string;
  //   name: string;
  //   feedBack: string;
  //   asses: string;
  //   assesFeedback?: string | null;
  //   assesOne: string;
  //   assesOneFeedback?: string | null;
  //   assesTwo: string;
  //   assesTwoFeedback?: string | null;
  //   assesThree: string;
  //   assesThreeFeedback?: string | null;
  //   assesFour: string;
  //   assesFourFeedback?: string | null;
  // };
  // umpireTwo: {
  //   arrivalTime: string;
  //   name: string;
  //   feedBack: string;
  //   asses: string;
  //   assesFeedback?: string | null;
  //   assesOne: string;
  //   assesOneFeedback?: string | null;
  //   assesTwo: string;
  //   assesTwoFeedback?: string | null;
  //   assesThree: string;
  //   assesThreeFeedback?: string | null;
  //   assesFour: string;
  //   assesFourFeedback?: string | null;
  // };
  // rating: string;
  // scorerFeedback: string;
  // venueFeedback: string;
  // otherFeedBack: string;
  // toss: string;
  // inningsOneDetails: {
  //   duration: string;
  //   startTime: string;
  //   endTime: string;
  // };
  // inningsBreakOne: {
  //   duration: string;
  //   startTime: string;
  //   endTime: string;
  // };
  // inningsTwoDetails: {
  //   duration: string;
  //   startTime: string;
  //   endTime: string;
  // };
  // inningsBreakTwo?: {};
  // inningsThreeDetails?: {};
  // inningsFourDetails?: {};
  // inningsBreakThree?: {};
  // teamOne: {
  //   name: string;
  //   runs: number;
  //   wickets: number;
  //   overs: string;
  // };
  // teamTwo: {
  //   name: string;
  //   runs: number;
  //   wickets: number;
  //   overs: string;
  // };
  // result: string;
  // docLinks: string[];
  matchId: number;
  matchDate: string;
  matchType: string;
  seriesName: string;
  matchLocation: string;
  cTeamName: string;
  cName: string;
  cEmail: string;
  cPhone: string;
  u1Name: string | null;
  u1FeedBack: string | null;
  u1Asses: string | null;
  u1Asses1: string | null;
  u1Asses2: string | null;
  u1Asses3: string | null;
  u2Name: string | null;
  u2FeedBack: string | null;
  u2Asses: string | null;
  u2Asses1: string | null;
  u2Asses2: string | null;
  u2Asses3: string | null;
  rating: number | null;
  scorerFeedBack: string | null;
  venueFeedBack: string | null;
  otherFeedBacks: string | null;
  toss: string;
  scheduledStartTime: string;
  firstInningsStartTime: string | null;
  secondInningsStartTime: string | null;
  firstInningsEndTime: string | null;
  secondInningsEndTime: string | null;
  breakTime: string | null;
  t1Total: number;
  t2Total: number;
  t1wickets: number;
  t2wickets: number;
  t1Overs: string;
  t2Overs: string;
  result: string;
  u1Asses4: string | null;
  u2Asses4: string | null;
  u1ArrivalTime: string | null;
  u2ArrivalTime: string | null;
  anyOtherComment: string;
  team1Name: string;
  team2Name: string;
  u1AssesFeedback: string | null;
  u1Asses1Feedback: string | null;
  u1Asses2Feedback: string | null;
  u1Asses3Feedback: string | null;
  u1Asses4Feedback: string | null;
  u2AssesFeedback: string | null;
  u2Asses1Feedback: string | null;
  u2Asses2Feedback: string | null;
  u2Asses3Feedback: string | null;
  u2Asses4Feedback: string | null;
  docLinks: string | null;
}

export interface MatchReportValues {
  umpireOneArrivalTime: string;
  umpireOneAsses: string;
  umpireOneAssesFeedback: string;
  umpireOneAsses1: string;
  umpireOneAsses1Feedback: string;
  umpireOneAsses2: string;
  umpireOneAsses2Feedback: string;
  umpireOneAsses3: string;
  umpireOneAsses3Feedback: string;
  umpireOneAsses4: string;
  umpireOneAsses4Feedback: string;
  umpireOneFeedBack: string;

  umpireTwoArrivalTime: string;
  umpireTwoAsses: string;
  umpireTwoAssesFeedback: string;
  umpireTwoAsses1: string;
  umpireTwoAsses1Feedback: string;
  umpireTwoAsses2: string;
  umpireTwoAsses2Feedback: string;
  umpireTwoAsses3: string;
  umpireTwoAsses3Feedback: string;
  umpireTwoAsses4: string;
  umpireTwoAsses4Feedback: string;
  umpireTwoFeedBack: string;

  venueFeedback: string;
  scorerFeedback: string;
  otherFeedbacks: string;
  rating: string;
  anyOtherComment: string;
  docLinks: string[];
}

export interface RenderMatchDetailsProps {
  title: string;
  value: string;
}
