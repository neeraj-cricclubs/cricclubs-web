import moment from "moment";
import { getMatchType } from "../../utils/common";
import {
  CaptainMatchReportDataProps,
  MatchReportValues,
} from "./CaptainMatchReportScreen.interface";

const dayjs = require("dayjs");

export const getMatcheDetails = (data: CaptainMatchReportDataProps) => {
  // Old API data

  return [
    { title: "Series", value: data?.seriesName },
    { title: "Match", value: getMatchType(data?.matchType) ?? "-" },
    {
      title: "Date",
      value: moment(data?.matchDate, "MM/DD/YYYY").format("DD/MM/YYYY"),
    },
    { title: "Played At (Ground Name)", value: data?.matchLocation ?? "-" },
    {
      title: "Reporting Team",
      value:
        // data?.captain?.teamName
        data?.cTeamName,
    },
    {
      title: "Captain's Name",
      value: data?.cName,
    },
    {
      title: "Captain's Email Id",
      value: data?.cEmail,
    },
    {
      title: "Captain's Mobile Number",
      value: data?.cPhone,
    },
    { title: "Toss", value: data?.toss },
    {
      title: "Scheduled Start Time",
      value: data?.scheduledStartTime,
    },
    {
      title: "1st Innings's Start Time",
      value: data?.firstInningsStartTime ? data?.firstInningsStartTime : "-",
    },
    {
      title: "Break Time",
      value: data?.breakTime ?? "-",
    },
    {
      title: "2nd Innings's Start Time",
      value: data?.secondInningsStartTime ? data?.secondInningsStartTime : "-",
    },
    {
      title: "2nd Innings's End Time",
      value: data?.secondInningsEndTime ? data?.secondInningsEndTime : "-",
    },
    { title: "Match Result", value: data?.result },
    {
      title: "Team 1 Score",
      value: data?.t1Total,
    },
    {
      title: "Team 2 Score",
      value: data?.t2Total,
    },
  ];

  // New API data

  // return [
  //   { title: "Series", value: data?.seriesName },
  //   { title: "Match", value: getMatchType(data?.matchType) ?? "-" },
  //   {
  //     title: "Date",
  //     value: moment(data?.matchDateTime, "MM/DD/YYYY").format("DD/MM/YYYY"),
  //   },
  //   { title: "Played At (Ground Name)", value: data?.matchLocation ?? "-" },
  //   { title: "Reporting Team", value: data?.captain?.teamName },
  //   {
  //     title: "Captain's Name",
  //     value: data?.captain?.name
  //   },
  //   {
  //     title: "Captain's Email Id",
  //     value: data?.captain?.email
  //   },
  //   {
  //     title: "Captain's Mobile Number",
  //      value: data?.captain?.phoneNo
  //   },
  //   { title: "Toss", value: data?.toss },
  //   {
  //     title: "Scheduled Start Time",
  //     value: "-"
  //   },
  //   {
  //     title: "1st Innings's Start Time",

  //     value: data?.inningsOneDetails?.startTime
  //       ? moment(data?.inningsOneDetails?.startTime).format("hh:mm A")
  //       : "-",
  //   },
  //   {
  //     title: "Break Time",
  //     value: data?.inningsBreakOne?.startTime
  //       ? moment(data?.inningsBreakOne?.startTime).format("hh:mm A")
  //       : "-",
  //   },
  //   {
  //     title: "2nd Innings's Start Time",

  //     value: data?.inningsTwoDetails?.startTime
  //       ? moment(data?.inningsTwoDetails?.startTime).format("hh:mm A")
  //       : "-",
  //   },
  //   {
  //     title: "2nd Innings's End Time",

  //     value: data?.inningsBreakOne?.endTime
  //       ? moment(data?.inningsBreakOne?.endTime).format("hh:mm A")
  //       : "-",
  //   },
  //   { title: "Match Result", value: data?.result },
  //   {
  //     title: "Team 1 Score",
  //      value: data?.teamOne?.runs
  //   },
  //   {
  //     title: "Team 2 Score",
  //     data?.teamTwo?.runs
  //   },
  // ];
};

export const relativeRatingData = [
  { id: "1", value: "Both Umpires Equal" },
  { id: "2", value: "Umpire 1 - Slightly Better" },
  { id: "3", value: "Umpire 1 - Much Better" },
  { id: "4", value: "Umpire 2 - Slightly Better" },
  { id: "5", value: "Umpire 2 - Much Better" },
];

const convertTime = (time: string) => moment(time).format("hh:mm a");

const formatTime = (time: string) =>
  time
    ? moment(time, ["h:mm A", "HH:mm", moment.ISO_8601]).local().format()
    : "";

export const convertToPayload = (data: MatchReportValues) => {
  // Old API data

  return {
    u1ArrivalTime:
      data?.umpireOneArrivalTime && data?.umpireOneArrivalTime !== ""
        ? convertTime(data?.umpireOneArrivalTime)
        : null,
    u1Asses: data?.umpireOneAsses,
    u1Asses1: data?.umpireOneAsses1,
    u1Asses1Feedback: data?.umpireOneAsses1Feedback,
    u1Asses2: data?.umpireOneAsses2,
    u1Asses2Feedback: data?.umpireOneAsses2Feedback,
    u1Asses3: data?.umpireOneAsses3,
    u1Asses3Feedback: data?.umpireOneAsses3Feedback,
    u1Asses4: data?.umpireOneAsses4,
    u1Asses4Feedback: data?.umpireOneAsses4Feedback,
    u1AssesFeedback: data?.umpireOneAssesFeedback,
    u1FeedBack: data?.umpireOneFeedBack,
    u1Name: "",
    u2ArrivalTime:
      data?.umpireTwoArrivalTime && data?.umpireTwoArrivalTime !== ""
        ? convertTime(data?.umpireTwoArrivalTime)
        : null,
    u2Asses: data?.umpireTwoAsses,
    u2Asses1: data?.umpireTwoAsses1,
    u2Asses1Feedback: data?.umpireTwoAsses1Feedback,
    u2Asses2: data?.umpireTwoAsses2,
    u2Asses2Feedback: data?.umpireTwoAsses2Feedback,
    u2Asses3: data?.umpireTwoAsses3,
    u2Asses3Feedback: data?.umpireTwoAsses3Feedback,
    u2Asses4: data?.umpireTwoAsses4,
    u2Asses4Feedback: data?.umpireTwoAsses4Feedback,
    u2AssesFeedback: data?.umpireTwoAssesFeedback,
    u2FeedBack: data?.umpireTwoFeedBack,
    u2Name: "",
    venueFeedBack: data?.venueFeedback,
    scorerFeedBack: data?.scorerFeedback,
    otherFeedBacks: data?.otherFeedbacks,
    rating: data?.rating.toString(),
    anyOtherComment: data?.anyOtherComment,
    docLinks: data?.docLinks,
  };

  // new API data

  // return {
  //   u1: {
  //     name: "",
  //     arrivalTime: data?.umpireOneArrivalTime,
  //     asses: data?.umpireOneAsses,
  //     assesFeedback: data?.umpireOneAssesFeedback,
  //     asses1: data?.umpireOneAsses1,
  //     asses1Feedback: data?.umpireOneAsses1Feedback,
  //     asses2: data?.umpireOneAsses2,
  //     asses2Feedback: data?.umpireOneAsses2Feedback,
  //     asses3: data?.umpireOneAsses3,
  //     asses3Feedback: data?.umpireOneAsses3Feedback,
  //     asses4: data?.umpireOneAsses4,
  //     asses4Feedback: data?.umpireOneAsses4Feedback,
  //     feedBack: data?.umpireOneFeedBack,
  //   },
  //   u2: {
  //     name: "",
  //     arrivalTime: data?.umpireTwoArrivalTime,
  //     asses: data?.umpireTwoAsses,
  //     assesFeedback: data?.umpireTwoAssesFeedback,
  //     asses1: data?.umpireTwoAsses1,
  //     asses1Feedback: data?.umpireTwoAsses1Feedback,
  //     asses2: data?.umpireTwoAsses2,
  //     asses2Feedback: data?.umpireTwoAsses2Feedback,
  //     asses3: data?.umpireTwoAsses3,
  //     asses3Feedback: data?.umpireTwoAsses3Feedback,
  //     asses4: data?.umpireTwoAsses4,
  //     asses4Feedback: data?.umpireTwoAsses4Feedback,
  //     feedBack: data?.umpireTwoFeedBack,
  //   },
  //   venueFeedback: data?.venueFeedback,
  //   scorerFeedback: data?.scorerFeedback,
  //   otherFeedbacks: data?.otherFeedbacks,
  //   rating: data?.rating.toString(),
  //   docLinks: data?.docLinks,
  // };
};

export const transformData = (data: CaptainMatchReportDataProps) => {
  // old API data

  return {
    umpireOneArrivalTime: formatTime(data?.u1ArrivalTime),
    umpireOneAsses: data?.u1Asses ?? "",
    umpireOneAssesFeedback: data?.u1AssesFeedback ?? "",
    umpireOneAsses1: data?.u1Asses1 ?? "",
    umpireOneAsses1Feedback: data?.u1Asses1Feedback ?? "",
    umpireOneAsses2: data?.u1Asses2 ?? "",
    umpireOneAsses2Feedback: data?.u1Asses2Feedback ?? "",
    umpireOneAsses3: data?.u1Asses3 ?? "",
    umpireOneAsses3Feedback: data?.u1Asses3Feedback ?? "",
    umpireOneAsses4: data?.u1Asses4 ?? "",
    umpireOneAsses4Feedback: data?.u1Asses4Feedback ?? "",
    umpireOneFeedBack: data?.u1FeedBack ?? "",

    umpireTwoArrivalTime: formatTime(data?.u2ArrivalTime),
    umpireTwoAsses: data?.u2Asses ?? "",
    umpireTwoAssesFeedback: data?.u2AssesFeedback ?? "",
    umpireTwoAsses1: data?.u2Asses1 ?? "",
    umpireTwoAsses1Feedback: data?.u2Asses1Feedback ?? "",
    umpireTwoAsses2: data?.u2Asses2 ?? "",
    umpireTwoAsses2Feedback: data?.u2Asses2Feedback ?? "",
    umpireTwoAsses3: data?.u2Asses3 ?? "",
    umpireTwoAsses3Feedback: data?.u2Asses3Feedback ?? "",
    umpireTwoAsses4: data?.u2Asses4 ?? "",
    umpireTwoAsses4Feedback: data?.u2Asses4Feedback ?? "",
    umpireTwoFeedBack: data?.u2FeedBack ?? "",

    venueFeedback: data?.venueFeedBack || "",
    scorerFeedback: data?.scorerFeedBack || "",
    otherFeedbacks: data?.otherFeedBacks || "",
    rating: data?.rating || "",
    anyOtherComment: data?.anyOtherComment ?? "",
    docLinks: data?.docLinks || [],
  };

  // new API data

  // const formatUmpire = (umpire: Record<string, any>, prefix: string) => {
  //   console.log({ [prefix]: umpire });

  //   return {
  //     [`${prefix}ArrivalTime`]: umpire?.arrivalTime || "",
  //     [`${prefix}Asses`]: umpire?.asses || "",
  //     [`${prefix}AssesFeedback`]: umpire?.assesFeedback || "",
  //     [`${prefix}Asses1`]: umpire?.assesOne || "",
  //     [`${prefix}Asses1Feedback`]: umpire?.assesOneFeedback || "",
  //     [`${prefix}Asses2`]: umpire?.assesTwo || "",
  //     [`${prefix}Asses2Feedback`]: umpire?.assesTwoFeedback || "",
  //     [`${prefix}Asses3`]: umpire?.assesThree || "",
  //     [`${prefix}Asses3Feedback`]: umpire?.assesThreeFeedback || "",
  //     [`${prefix}Asses4`]: umpire?.assesFour || "",
  //     [`${prefix}Asses4Feedback`]: umpire?.assesFourFeedback || "",
  //     [`${prefix}FeedBack`]: umpire?.feedBack || "",
  //   };
  // };

  // return {
  //   ...formatUmpire(data?.umpireOne, "umpireOne"),
  //   ...formatUmpire(data?.umpireTwo, "umpireTwo"),
  //   venueFeedback: data?.venueFeedback || "",
  //   scorerFeedback: data?.scorerFeedback || "",
  //   otherFeedbacks: data?.otherFeedBack || "",
  //   rating: data?.rating || "",
  //   docLinks: data?.docLinks || [],
  // };
};

export const formInitialValues = {
  umpireOneArrivalTime: "",
  umpireOneAsses: "",
  umpireOneAssesFeedback: "",
  umpireOneAsses1: "",
  umpireOneAsses1Feedback: "",
  umpireOneAsses2: "",
  umpireOneAsses2Feedback: "",
  umpireOneAsses3: "",
  umpireOneAsses3Feedback: "",
  umpireOneAsses4: "",
  umpireOneAsses4Feedback: "",
  umpireOneFeedBack: "",

  umpireTwoArrivalTime: "",
  umpireTwoAsses: "",
  umpireTwoAssesFeedback: "",
  umpireTwoAsses1: "",
  umpireTwoAsses1Feedback: "",
  umpireTwoAsses2: "",
  umpireTwoAsses2Feedback: "",
  umpireTwoAsses3: "",
  umpireTwoAsses3Feedback: "",
  umpireTwoAsses4: "",
  umpireTwoAsses4Feedback: "",
  umpireTwoFeedBack: "",

  venueFeedback: "",
  scorerFeedback: "",
  otherFeedbacks: "",
  rating: "",
  anyOtherComment: "",
  docLinks: [],
};
